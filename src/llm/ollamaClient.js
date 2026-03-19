/**
 * CommerceClaw — Ollama LLM Client
 * 
 * Provides a zero-cost, local LLM interface via Ollama.
 * Supports OpenAI-compatible API format for easy provider switching.
 * 
 * Recommended model: qwen2.5:14b (best tool-calling on Apple Silicon)
 * Install: brew install ollama && ollama pull qwen2.5:14b
 */

import fetch from 'node-fetch';

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:14b';

/**
 * Checks if the Ollama server is running and the model is available.
 */
export async function checkOllamaHealth() {
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    const data = await res.json();
    const models = data.models?.map(m => m.name) || [];
    const modelAvailable = models.some(m => m.startsWith(OLLAMA_MODEL.split(':')[0]));
    return { running: true, modelAvailable, availableModels: models };
  } catch {
    return { running: false, modelAvailable: false, availableModels: [] };
  }
}

/**
 * Sends a chat completion request to Ollama using the OpenAI-compatible endpoint.
 * Supports tool/function calling via the tools parameter.
 * 
 * @param {Array} messages - Chat history array [{role, content}]
 * @param {Array} tools - MCP tools in OpenAI tool format [{type, function: {name, description, parameters}}]
 * @returns {Object} - The assistant's response message
 */
export async function chatWithTools(messages, tools = []) {
  const body = {
    model: OLLAMA_MODEL,
    messages,
    stream: false,
    options: {
      temperature: 0.1, // Low temperature for reliable tool calling
      num_ctx: 8192,
    },
  };

  // Only include tools if provided (Ollama supports OpenAI-style tool calling)
  if (tools.length > 0) {
    body.tools = tools;
  }

  const res = await fetch(`${OLLAMA_BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Ollama API error ${res.status}: ${errorText}`);
  }

  const data = await res.json();
  return data.choices[0].message;
}

export { OLLAMA_MODEL, OLLAMA_BASE_URL };
