import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { prdTools, handlePrdTool } from './tools/prd.js';
import { schemaTools, handleSchemaTool } from './tools/schema.js';
import { codegenTools, handleCodegenTool } from './tools/codegen.js';
import { debugTools, handleDebugTool } from './tools/debug.js';
import { envResources, handleEnvResource } from './resources/env-config.js';
import { templateResources, handleTemplateResource } from './resources/templates.js';
import { workflowPrompts, handleWorkflowPrompt } from './prompts/workflow.js';

export function createServer(): Server {
  const server = new Server(
    {
      name: 'mcp-workflow-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
    }
  );

  // List all tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        ...prdTools,
        ...schemaTools,
        ...codegenTools,
        ...debugTools,
      ],
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    // PRD tools
    if (name === 'create_prd' || name === 'validate_prd') {
      return handlePrdTool(name, args);
    }

    // Schema tools
    if (name === 'create_db_schema' || name === 'create_api_spec') {
      return handleSchemaTool(name, args);
    }

    // Codegen tools
    if (name === 'get_codegen_guide' || name === 'get_project_context' ||
        name === 'read_env_config' || name === 'update_env_config') {
      return handleCodegenTool(name, args);
    }

    // Debug tools
    if (name === 'analyze_error' || name === 'suggest_fix') {
      return handleDebugTool(name, args);
    }

    throw new Error(`Unknown tool: ${name}`);
  });

  // List all resources
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
      resources: [
        ...envResources,
        ...templateResources,
      ],
    };
  });

  // Read resource
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;

    if (uri.startsWith('env://') || uri.startsWith('workflow://')) {
      return handleEnvResource(uri);
    }

    if (uri.startsWith('template://')) {
      return handleTemplateResource(uri);
    }

    throw new Error(`Unknown resource: ${uri}`);
  });

  // List prompts
  server.setRequestHandler(ListPromptsRequestSchema, async () => {
    return {
      prompts: workflowPrompts,
    };
  });

  // Get prompt
  server.setRequestHandler(GetPromptRequestSchema, async (request) => {
    return handleWorkflowPrompt(request.params.name, request.params.arguments);
  });

  return server;
}

export async function startServer(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Workflow Server started');
}
