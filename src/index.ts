#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import axios, { AxiosInstance } from "axios";

// Outline API configuration
const OUTLINE_URL = process.env.OUTLINE_URL || "https://outline.sashi.online";
const OUTLINE_API_KEY = process.env.OUTLINE_API_KEY;

if (!OUTLINE_API_KEY) {
  console.error("Error: OUTLINE_API_KEY environment variable is required");
  process.exit(1);
}

// Create axios instance for Outline API
const outlineApi: AxiosInstance = axios.create({
  baseURL: `${OUTLINE_URL}/api`,
  headers: {
    Authorization: `Bearer ${OUTLINE_API_KEY}`,
    "Content-Type": "application/json",
  },
});

// Define available tools
const TOOLS: Tool[] = [
  {
    name: "outline_list_documents",
    description:
      "List documents from Outline. Can filter by collection, user, or parent document.",
    inputSchema: {
      type: "object",
      properties: {
        collectionId: {
          type: "string",
          description: "Filter documents by collection ID (optional)",
        },
        limit: {
          type: "number",
          description: "Maximum number of documents to return (default: 25)",
        },
        offset: {
          type: "number",
          description: "Offset for pagination (default: 0)",
        },
      },
    },
  },
  {
    name: "outline_search_documents",
    description:
      "Search for documents in Outline using natural language or keywords.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query",
        },
        collectionId: {
          type: "string",
          description: "Limit search to a specific collection (optional)",
        },
        limit: {
          type: "number",
          description: "Maximum number of results (default: 25)",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "outline_get_document",
    description: "Get a specific document by ID or URL ID.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Document UUID or URL ID",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "outline_create_document",
    description:
      "Create a new document in Outline. Documents are stored in Markdown format.",
    inputSchema: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Document title",
        },
        text: {
          type: "string",
          description: "Document content in Markdown format",
        },
        collectionId: {
          type: "string",
          description: "Collection ID where the document will be created",
        },
        parentDocumentId: {
          type: "string",
          description: "Parent document ID for nested documents (optional)",
        },
        publish: {
          type: "boolean",
          description: "Whether to publish the document immediately (default: false)",
        },
      },
      required: ["title", "collectionId"],
    },
  },
  {
    name: "outline_update_document",
    description: "Update an existing document in Outline.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Document UUID",
        },
        title: {
          type: "string",
          description: "New document title (optional)",
        },
        text: {
          type: "string",
          description: "New document content in Markdown format (optional)",
        },
        append: {
          type: "boolean",
          description: "Whether to append text instead of replacing (default: false)",
        },
        publish: {
          type: "boolean",
          description: "Whether to publish the document (optional)",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "outline_delete_document",
    description: "Delete (archive) a document in Outline.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Document UUID",
        },
        permanent: {
          type: "boolean",
          description: "Whether to permanently delete (default: false, just archives)",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "outline_list_collections",
    description: "List all available collections in Outline.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of collections to return (default: 25)",
        },
      },
    },
  },
];

// Create MCP server instance
const server = new Server(
  {
    name: "outline-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool list requests
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: TOOLS,
  };
});

// Handle tool execution requests
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "outline_list_documents": {
        const response = await outlineApi.post("/documents.list", {
          collectionId: args.collectionId,
          limit: args.limit || 25,
          offset: args.offset || 0,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "outline_search_documents": {
        const response = await outlineApi.post("/documents.search", {
          query: args.query,
          collectionId: args.collectionId,
          limit: args.limit || 25,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "outline_get_document": {
        const response = await outlineApi.post("/documents.info", {
          id: args.id,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "outline_create_document": {
        const response = await outlineApi.post("/documents.create", {
          title: args.title,
          text: args.text || "",
          collectionId: args.collectionId,
          parentDocumentId: args.parentDocumentId,
          publish: args.publish || false,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "outline_update_document": {
        const response = await outlineApi.post("/documents.update", {
          id: args.id,
          title: args.title,
          text: args.text,
          append: args.append || false,
          publish: args.publish,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "outline_delete_document": {
        const endpoint = args.permanent
          ? "/documents.delete"
          : "/documents.archive";
        const response = await outlineApi.post(endpoint, {
          id: args.id,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "outline_list_collections": {
        const response = await outlineApi.post("/collections.list", {
          limit: args.limit || 25,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.message || error.message;
      return {
        content: [
          {
            type: "text",
            text: `Error calling Outline API: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
    throw error;
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Outline MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
