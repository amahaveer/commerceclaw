/**
 * CommerceClaw — CommerceTools MCP Connector
 * 
 * Spawns and manages the official @commercetools/commerce-mcp server as a child process.
 * Connects to it using the MCP SDK's StdioClientTransport.
 * Exposes all available tools to the CommerceClaw agent.
 * 
 * Usage:
 *   const connector = new CTConnector();
 *   await connector.connect();
 *   const tools = await connector.listTools();
 *   const result = await connector.callTool('product-search.read', { text: 'red shoes' });
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export class CTConnector {
  constructor() {
    this.client = null;
    this.transport = null;
    this._toolsCache = null;
  }

  /**
   * Starts the CommerceTools MCP server and connects to it.
   */
  async connect() {
    const {
      CT_PROJECT_KEY,
      CT_CLIENT_ID,
      CT_CLIENT_SECRET,
      CT_AUTH_URL,
      CT_API_URL,
      CT_MCP_TOOLS = 'all',
    } = process.env;

    if (!CT_PROJECT_KEY || !CT_CLIENT_ID || !CT_CLIENT_SECRET) {
      throw new Error(
        'Missing CommerceTools credentials. Please set CT_PROJECT_KEY, CT_CLIENT_ID, and CT_CLIENT_SECRET in your .env file.'
      );
    }

    this.transport = new StdioClientTransport({
      command: 'npx',
      args: [
        '-y',
        '@commercetools/commerce-mcp@latest',
        `--tools=${CT_MCP_TOOLS}`,
        `--clientId=${CT_CLIENT_ID}`,
        `--clientSecret=${CT_CLIENT_SECRET}`,
        `--projectKey=${CT_PROJECT_KEY}`,
        `--authUrl=${CT_AUTH_URL}`,
        `--apiUrl=${CT_API_URL}`,
        '--dynamicToolLoadingThreshold=30',
      ],
    });

    this.client = new Client(
      { name: 'commerceclaw-agent', version: '0.1.0' },
      { capabilities: {} }
    );

    await this.client.connect(this.transport);
    console.log('✅ Connected to CommerceTools MCP server');
  }

  /**
   * Lists all available tools from the CommerceTools MCP server.
   * Returns tools in OpenAI function-calling format for the LLM.
   */
  async listTools() {
    if (this._toolsCache) return this._toolsCache;

    const { tools } = await this.client.listTools();

    // Convert MCP tool format to OpenAI tool format
    this._toolsCache = tools.map((tool) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema || { type: 'object', properties: {} },
      },
    }));

    return this._toolsCache;
  }

  /**
   * Executes a specific tool on the CommerceTools MCP server.
   * @param {string} toolName - The tool name (e.g., 'product-search.read')
   * @param {Object} args - The tool arguments
   * @returns {Object} - The tool execution result
   */
  async callTool(toolName, args = {}) {
    const result = await this.client.callTool({
      name: toolName,
      arguments: args,
    });

    // Extract text content from MCP response
    if (result.content && result.content.length > 0) {
      const textContent = result.content.find((c) => c.type === 'text');
      if (textContent) {
        try {
          return JSON.parse(textContent.text);
        } catch {
          return textContent.text;
        }
      }
    }

    return result;
  }

  /**
   * Gracefully disconnects from the MCP server.
   */
  async disconnect() {
    if (this.client) {
      await this.client.close();
    }
  }
}
