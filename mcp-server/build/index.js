#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const axios_1 = __importDefault(require("axios"));
// Environment setup
const BUTTRBASE_API_URL = process.env.BUTTRBASE_API_URL || "https://api.buttrbase.com";
const BUTTRBASE_SVC_TOKEN = process.env.BUTTRBASE_SVC_TOKEN;
const BUTTRBASE_ORG_UUID = process.env.BUTTRBASE_ORG_UUID;
if (!BUTTRBASE_SVC_TOKEN) {
    console.error("Missing BUTTRBASE_SVC_TOKEN environment variable.");
    console.error("Please provide a valid Service Account token to start the MCP server.");
    process.exit(1);
}
// Setup Axios Client
const apiClient = axios_1.default.create({
    baseURL: BUTTRBASE_API_URL,
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${BUTTRBASE_SVC_TOKEN}`,
        "x-buttrbase-sdk-version": "2.0.0-mcp"
    }
});
const server = new index_js_1.Server({
    name: "buttrbase-mcp-server",
    version: "1.1.0",
}, {
    capabilities: {
        tools: {},
        resources: {},
        prompts: {},
    },
});
// Provide SDK instructions as constants to avoid file-system issues when installed globally
const SDK_INSTRUCTIONS = `
# ButtrBase SDKs

ButtrBase provides official SDKs for JavaScript/TypeScript, Python, and Go.
Always prefer using these SDKs when writing code interacting with ButtrBase. All SDKs and the MCP server are published under the **buttrbase** GitHub organization.

## JavaScript/TypeScript (@buttrbase/js-sdk)
\`\`\`javascript
import { ButtrBaseClient } from '@buttrbase/js-sdk';
const client = new ButtrBaseClient('https://api.buttrbase.com');
// For experimental binary transport:
client.setVersion('2.0.0-binary');
client.setToken('your_token');

// Example: List organizations
const orgs = await client.organizations.list();
// Example: Record usage
await client.billing.recordUsage({ org_uuid: "123", meter_name: "tokens", quantity: 100, action: "increment" });
\`\`\`

## Python (buttrbase_sdk)
\`\`\`python
from buttrbase_sdk.client import ButtrBaseClient
client = ButtrBaseClient('https://api.buttrbase.com', version='2.0.0-binary')
client.auth._set_auth_header('your_token')

# Example: List users
users = client.organizations.list_users('org_uuid')
\`\`\`

## Go (github.com/buttrbase/go-sdk)
\`\`\`go
import "github.com/buttrbase/go-sdk"
client := buttrbasesdk.NewClient("https://api.buttrbase.com")
client.SetVersion("2.0.0-binary")
client.Token = "your_token"

orgs, err := client.ListOrganizations()
\`\`\`
`;
// Define available Tools
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "buttrbase_api_request",
                description: "Make an arbitrary authenticated REST API request to the ButtrBase platform. Use this for ANY endpoints not explicitly covered by other tools. Provides FULL API expression. Read the documentation to understand valid paths (e.g. /api/v2/organizations).",
                inputSchema: {
                    type: "object",
                    properties: {
                        method: { type: "string", enum: ["GET", "POST", "PUT", "DELETE", "PATCH"], description: "HTTP Method" },
                        endpoint: { type: "string", description: "The API endpoint path (e.g., /api/v2/organizations, /api/users, /api/auth/status)" },
                        body: { type: "object", description: "JSON payload for POST/PUT requests" },
                        params: { type: "object", description: "Query parameters" }
                    },
                    required: ["method", "endpoint"],
                },
            },
            {
                name: "list_organizations",
                description: "List all organizations the service account has access to.",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_users",
                description: "Get a list of users for a specific organization.",
                inputSchema: {
                    type: "object",
                    properties: {
                        org_uuid: { type: "string", description: "The UUID of the organization" },
                        email: { type: "string", description: "Filter by email" }
                    },
                    required: ["org_uuid"],
                },
            },
            {
                name: "record_usage",
                description: "Record billing usage metrics (like LLM tokens) for a tenant.",
                inputSchema: {
                    type: "object",
                    properties: {
                        org_uuid: { type: "string", description: "The UUID of the organization to bill" },
                        meter_name: { type: "string", description: "The name of the metric (e.g. claude_3_tokens)" },
                        quantity: { type: "number", description: "The amount to increment" }
                    },
                    required: ["org_uuid", "meter_name", "quantity"],
                },
            }
        ],
    };
});
// Implement Tool execution logic
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    try {
        switch (request.params.name) {
            case "buttrbase_api_request": {
                const { method, endpoint, body, params } = request.params.arguments;
                const response = await apiClient.request({
                    method,
                    url: endpoint,
                    data: body,
                    params: params
                });
                return { content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }] };
            }
            case "list_organizations": {
                const response = await apiClient.get('/api/v2/organizations');
                return { content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }] };
            }
            case "get_users": {
                const { org_uuid, email } = request.params.arguments;
                const response = await apiClient.get(`/api/v2/organizations/${org_uuid}/users`, { params: { email } });
                return { content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }] };
            }
            case "record_usage": {
                const { org_uuid, meter_name, quantity } = request.params.arguments;
                const payload = {
                    org_uuid,
                    meter_name,
                    quantity,
                    action: "increment",
                    idempotency_key: `mcp-${Date.now()}-${Math.random().toString(36).substring(7)}`
                };
                const response = await apiClient.post('/api/billing/metering/record', payload);
                return { content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }] };
            }
            default:
                throw new Error(`Unknown tool: ${request.params.name}`);
        }
    }
    catch (error) {
        return {
            content: [{ type: "text", text: `Error executing tool: ${error.response?.data?.error?.message || error.message}` }],
            isError: true,
        };
    }
});
// Expose Resources
server.setRequestHandler(types_js_1.ListResourcesRequestSchema, async () => {
    const resources = [
        {
            uri: "buttrbase://docs/sdks",
            name: "ButtrBase SDK Guidelines",
            mimeType: "text/markdown",
            description: "Documentation on how to use the ButtrBase official SDKs.",
        }
    ];
    if (BUTTRBASE_ORG_UUID) {
        resources.push({
            uri: `buttrbase://organizations/${BUTTRBASE_ORG_UUID}/audit-logs/recent`,
            name: "Recent Organization Audit Logs",
            mimeType: "application/json",
            description: "The 50 most recent security and administrative audit events for the organization.",
        });
    }
    return { resources };
});
server.setRequestHandler(types_js_1.ReadResourceRequestSchema, async (request) => {
    if (request.params.uri === "buttrbase://docs/sdks") {
        return { contents: [{ uri: request.params.uri, mimeType: "text/markdown", text: SDK_INSTRUCTIONS }] };
    }
    if (request.params.uri.endsWith('/audit-logs/recent')) {
        const orgUuidMatch = request.params.uri.match(/organizations\/([^/]+)/);
        const orgUuid = orgUuidMatch ? orgUuidMatch[1] : BUTTRBASE_ORG_UUID;
        try {
            const response = await apiClient.get(`/api/organizations/${orgUuid}/audit-events?limit=50`);
            return { contents: [{ uri: request.params.uri, mimeType: "application/json", text: JSON.stringify(response.data, null, 2) }] };
        }
        catch (error) {
            throw new Error(`Failed to read resource: ${error.message}`);
        }
    }
    throw new Error(`Unknown resource URI: ${request.params.uri}`);
});
// Expose Prompts
server.setRequestHandler(types_js_1.ListPromptsRequestSchema, async () => {
    return {
        prompts: [
            {
                name: "code_with_buttrbase",
                description: "Get instructions and examples for coding with ButtrBase SDKs",
                arguments: [
                    { name: "language", description: "The programming language (javascript, python, go)", required: false }
                ]
            },
            {
                name: "audit_marketing_site",
                description: "AI Code Audit: Analyze a provided HTML or React snippet for media optimization issues and rewrite it using ButtrBase CDN components.",
                arguments: [
                    { name: "code_snippet", description: "The HTML/React code to audit", required: true }
                ]
            }
        ]
    };
});
server.setRequestHandler(types_js_1.GetPromptRequestSchema, async (request) => {
    if (request.params.name === "code_with_buttrbase") {
        return {
            messages: [
                {
                    role: "user",
                    content: {
                        type: "text",
                        text: "I am writing code to integrate with the ButtrBase platform. Please use the official SDKs according to these guidelines:\n\n" + SDK_INSTRUCTIONS
                    }
                }
            ]
        };
    }
    if (request.params.name === "audit_marketing_site") {
        const code = request.params.arguments?.code_snippet || "";
        return {
            messages: [
                {
                    role: "user",
                    content: {
                        type: "text",
                        text: `You are an expert Performance and Edge CDN AI Auditor. Review the following code snippet from a marketing site.

Your mission is to find:
1. Standard <img src="...png/jpg"> tags loading large unoptimized assets.
2. Standard <video src="...mp4"> tags loading massive background or hero videos.
3. Missing or static <meta property="og:image"> tags.

Rewrite the code using the official ButtrBase Media Edge network to guarantee sub-millisecond load times.
- Replace images with the ButtrBaseImage React component (or HTML <picture> with avif/webp sources pointing to cdn.buttrbase.com).
- Replace videos with the ButtrBaseVideo React component (or HTML <video> pointing to cdn.buttrbase.com/video/... with webm streams).
- Add the ButtrBaseOGMeta component for dynamic social cards.

Here is the code to audit:
${code}`
                    }
                }
            ]
        };
    }
    throw new Error(`Unknown prompt: ${request.params.name}`);
});
// Start the server
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("ButtrBase MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
