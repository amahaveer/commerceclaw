/**
 * CommerceClaw — Core Agent Orchestrator
 * 
 * The "brain" of CommerceClaw. Manages the conversation loop,
 * decides when to call tools, executes them via the CT MCP connector,
 * and returns natural language responses to the user.
 * 
 * Architecture:
 *   User Message -> LLM (Qwen2.5 via Ollama) -> Tool Call Decision
 *     -> Execute via CTConnector -> Feed result back to LLM -> Natural Language Response
 */

import { chatWithTools } from '../llm/ollamaClient.js';
import { CTConnector } from '../mcp/ctConnector.js';
import { logger } from '../utils/logger.js';

const SYSTEM_PROMPT = `You are CommerceClaw, an intelligent commerce assistant powered by CommerceTools.

You help customers and business users with:
- Searching and browsing products
- Checking product availability and inventory
- Managing shopping carts (add, remove, update items)
- Placing and tracking orders
- Handling returns, refunds, and order modifications
- B2B quote requests and pricing
- Account management (login, profile updates, password resets)
- FAQs and general support

You have access to real-time commerce tools. Always use the available tools to fetch live data rather than guessing.
Be concise, helpful, and professional. When you successfully complete an action (like adding to cart), confirm it clearly.
If you cannot complete a task, explain why and suggest alternatives.`;

export class ClawAgent {
  constructor() {
    this.connector = new CTConnector();
    this.conversationHistory = [];
    this.tools = [];
    this.isConnected = false;
  }

  /**
   * Initializes the agent by connecting to the CommerceTools MCP server
   * and loading all available tools.
   */
  async initialize() {
    logger.info('Initializing CommerceClaw agent...');
    await this.connector.connect();
    this.tools = await this.connector.listTools();
    this.isConnected = true;
    logger.info(`Loaded ${this.tools.length} CommerceTools capabilities`);

    // Initialize conversation with system prompt
    this.conversationHistory = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];
  }

  /**
   * Processes a user message and returns the agent's response.
   * Handles multi-step tool calling (agent loop).
   * 
   * @param {string} userMessage - The user's input
   * @returns {string} - The agent's natural language response
   */
  async chat(userMessage) {
    if (!this.isConnected) {
      throw new Error('Agent not initialized. Call agent.initialize() first.');
    }

    // Add user message to history
    this.conversationHistory.push({ role: 'user', content: userMessage });

    // Agent loop: keep calling LLM until no more tool calls are needed
    let maxIterations = 10; // Safety limit to prevent infinite loops
    while (maxIterations-- > 0) {
      logger.debug('Sending request to local LLM...');

      const assistantMessage = await chatWithTools(
        this.conversationHistory,
        this.tools
      );

      // If the LLM wants to call tools, execute them
      if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        // Add the assistant's tool call decision to history
        this.conversationHistory.push(assistantMessage);

        // Execute each tool call
        for (const toolCall of assistantMessage.tool_calls) {
          const toolName = toolCall.function.name;
          let toolArgs = {};

          try {
            toolArgs = typeof toolCall.function.arguments === 'string'
              ? JSON.parse(toolCall.function.arguments)
              : toolCall.function.arguments;
          } catch {
            toolArgs = {};
          }

          logger.info(`Executing tool: ${toolName}`, toolArgs);

          let toolResult;
          try {
            toolResult = await this.connector.callTool(toolName, toolArgs);
          } catch (err) {
            toolResult = { error: err.message };
            logger.error(`Tool execution failed: ${toolName}`, err.message);
          }

          // Add tool result to conversation history
          this.conversationHistory.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(toolResult),
          });
        }

        // Continue the loop to let the LLM process the tool results
        continue;
      }

      // No more tool calls — the LLM has a final answer
      const finalResponse = assistantMessage.content || 'I was unable to process your request.';
      this.conversationHistory.push({ role: 'assistant', content: finalResponse });
      return finalResponse;
    }

    return 'I reached the maximum number of steps. Please try rephrasing your request.';
  }

  /**
   * Resets the conversation history (starts a new session).
   */
  resetConversation() {
    this.conversationHistory = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];
    logger.info('Conversation reset.');
  }

  /**
   * Gracefully shuts down the agent.
   */
  async shutdown() {
    await this.connector.disconnect();
    this.isConnected = false;
  }
}
