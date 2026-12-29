import { PACKAGE_VERSION } from "./api.js";
import { executeMcpTool, getMcpPromptMessages, MCP_PROMPTS, MCP_TOOLS } from "./tools.js";
import type { JsonRpcRequest, JsonRpcResponse } from "./types.js";

const SUPPORTED_PROTOCOL_VERSIONS = new Set([
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
  "2024-10-07",
]);
const DEFAULT_PROTOCOL_VERSION = "2025-03-26";

function writeMessage(msg: JsonRpcResponse): void {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function makeError(id: string | number | null, code: number, message: string): JsonRpcResponse {
  return {
    jsonrpc: "2.0",
    id,
    error: { code, message },
  };
}

export async function handleJsonRpcMessage(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  const isNotification = req.id === undefined;
  const id = req.id ?? null;

  if (req.jsonrpc !== "2.0" || typeof req.method !== "string") {
    return isNotification ? null : makeError(id, -32600, "Invalid JSON-RPC 2.0 request.");
  }

  switch (req.method) {
    case "initialize": {
      const requestedVersion =
        typeof req.params?.protocolVersion === "string" ? req.params.protocolVersion : "";
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.has(requestedVersion)
        ? requestedVersion
        : DEFAULT_PROTOCOL_VERSION;

      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: {
            name: "@traqt/mcp",
            title: "Traqt App Marketing",
            version: PACKAGE_VERSION,
          },
        },
      };
    }

    case "notifications/initialized":
    case "notifications/cancelled":
      return null;

    case "ping":
      return isNotification ? null : { jsonrpc: "2.0", id, result: {} };

    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: { tools: MCP_TOOLS },
      };

    case "tools/call": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      const args =
        req.params?.arguments && typeof req.params.arguments === "object"
          ? (req.params.arguments as Record<string, unknown>)
          : undefined;

      if (!name) {
        return makeError(id, -32602, "Missing required parameter: name");
      }

      const result = await executeMcpTool(name, args);
      return { jsonrpc: "2.0", id, result };
    }

    case "prompts/list":
      return {
        jsonrpc: "2.0",
        id,
        result: { prompts: MCP_PROMPTS },
      };

    case "prompts/get": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      const args =
        req.params?.arguments && typeof req.params.arguments === "object"
          ? (req.params.arguments as Record<string, unknown>)
          : undefined;
      const messages = getMcpPromptMessages(name, args);
      if (!messages) {
        return makeError(id, -32602, `Unknown prompt: ${name}`);
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          description: MCP_PROMPTS.find((p) => p.name === name)?.description ?? "",
          messages,
        },
      };
    }

    case "resources/list":
      return { jsonrpc: "2.0", id, result: { resources: [] } };

    case "resources/templates/list":
      return { jsonrpc: "2.0", id, result: { resourceTemplates: [] } };

    default:
      return isNotification ? null : makeError(id, -32601, `Method not found: ${req.method}`);
  }
}

export function startStdioMcpServer(): void {
  let buffer = "";
  process.stdin.setEncoding("utf8");

  const processLine = async (rawLine: string) => {
    const line = rawLine.trim();
    if (!line) return;

    let parsed: JsonRpcRequest;
    try {
      parsed = JSON.parse(line) as JsonRpcRequest;
    } catch {
      writeMessage(makeError(null, -32700, "Parse error: invalid JSON."));
      return;
    }

    try {
      const response = await handleJsonRpcMessage(parsed);
      if (response) writeMessage(response);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (parsed.id !== undefined) {
        writeMessage(makeError(parsed.id ?? null, -32603, `Internal error: ${msg}`));
      }
    }
  };

  process.stdin.on("data", (chunk: string) => {
    buffer += chunk;
    let newlineIdx = buffer.indexOf("\n");
    while (newlineIdx !== -1) {
      const line = buffer.slice(0, newlineIdx);
      buffer = buffer.slice(newlineIdx + 1);
      void processLine(line);
      newlineIdx = buffer.indexOf("\n");
    }
  });

  process.stdin.on("end", () => {
    if (buffer.trim()) {
      void processLine(buffer);
      buffer = "";
    }
  });

  process.on("SIGINT", () => process.exit(0));
  process.on("SIGTERM", () => process.exit(0));
}
