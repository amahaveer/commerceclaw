#!/usr/bin/env node
/**
 * CommerceClaw — Main Entry Point
 * Open-source Agentic Commerce Platform
 * Powered by OpenClaw + Local LLM (Ollama/Qwen2.5) + CommerceTools MCP
 *
 * Usage:
 *   node src/index.js          # Start interactive chat
 *   node src/index.js setup    # Run setup wizard
 *   node src/index.js health   # Check system health
 */

import 'dotenv/config';
import readline from 'readline';
import { ClawAgent } from './agent/clawAgent.js';
import { checkOllamaHealth, OLLAMA_MODEL } from './llm/ollamaClient.js';
import { logger } from './utils/logger.js';

const AGENT_NAME = process.env.AGENT_NAME || 'CommerceClaw';
const command = process.argv[2] || 'chat';

const c = {
  reset: '\x1b[0m', bold: '\x1b[1m', cyan: '\x1b[36m',
  green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m',
  gray: '\x1b[90m', magenta: '\x1b[35m',
};

function banner() {
  console.log(`
${c.cyan}${c.bold}  ╔═══════════════════════════════════════════╗
  ║   CommerceClaw — Agentic Commerce Agent   ║
  ║   Open-source | Zero-cost | Self-hosted   ║
  ╚═══════════════════════════════════════════╝${c.reset}
  ${c.gray}CommerceTools + Local LLM (Ollama) + OpenClaw${c.reset}
`);
}

async function runHealthCheck() {
  console.log(`\n${c.bold}CommerceClaw System Health Check${c.reset}\n`);
  process.stdout.write(`  Ollama (${OLLAMA_MODEL})... `);
  const health = await checkOllamaHealth();
  if (!health.running) {
    console.log(`${c.red}NOT RUNNING${c.reset}\n  Fix: ollama serve`);
  } else if (!health.modelAvailable) {
    console.log(`${c.yellow}MODEL NOT FOUND${c.reset}\n  Fix: ollama pull ${OLLAMA_MODEL}`);
  } else {
    console.log(`${c.green}OK${c.reset}`);
  }
  for (const v of ['CT_PROJECT_KEY', 'CT_CLIENT_ID', 'CT_CLIENT_SECRET']) {
    process.stdout.write(`  ${v}... `);
    console.log(process.env[v] ? `${c.green}SET${c.reset}` : `${c.red}MISSING${c.reset}`);
  }
  console.log('');
}

async function runSetup() {
  console.log(`\n${c.bold}CommerceClaw Setup Wizard${c.reset}\n`);
  console.log(`${c.cyan}Step 1: Install Ollama (Local LLM Engine)${c.reset}`);
  console.log(`  brew install ollama && ollama pull qwen2.5:14b\n`);
  console.log(`${c.cyan}Step 2: Configure CommerceTools${c.reset}`);
  console.log(`  cp .env.example .env  # then edit with your CT credentials\n`);
  console.log(`${c.cyan}Step 3: Start CommerceClaw${c.reset}`);
  console.log(`  node src/index.js\n`);
  console.log(`${c.green}Docs: https://github.com/amahaveer/commerceclaw${c.reset}\n`);
}

async function runChat() {
  banner();
  const health = await checkOllamaHealth();
  if (!health.running) {
    console.log(`${c.red}ERROR: Ollama not running. Run: ollama serve${c.reset}\n`);
    process.exit(1);
  }
  if (!health.modelAvailable) {
    console.log(`${c.yellow}Model '${OLLAMA_MODEL}' not found. Run: ollama pull ${OLLAMA_MODEL}${c.reset}\n`);
    process.exit(1);
  }
  console.log(`${c.green}✅ Local LLM ready: ${OLLAMA_MODEL}${c.reset}`);
  console.log(`${c.gray}Connecting to CommerceTools MCP...${c.reset}\n`);

  const agent = new ClawAgent();
  try {
    await agent.initialize();
  } catch (err) {
    console.log(`\n${c.red}Failed to connect to CommerceTools: ${err.message}${c.reset}`);
    console.log(`${c.yellow}Check your .env file has valid CT credentials.${c.reset}\n`);
    process.exit(1);
  }

  console.log(`${c.green}✅ CommerceTools MCP connected${c.reset}`);
  console.log(`\n${c.bold}${c.cyan}${AGENT_NAME} is ready!${c.reset}`);
  console.log(`${c.gray}Type your message. Commands: 'exit' to quit, 'reset' to start over.${c.reset}`);
  console.log(`${c.gray}Examples: "Search red shoes size 10" | "Status of order ORD-123" | "Add SKU-ABC to cart"${c.reset}\n`);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const prompt = () => {
    rl.question(`${c.cyan}You:${c.reset} `, async (input) => {
      const trimmed = input.trim();
      if (!trimmed) { prompt(); return; }
      if (['exit', 'quit'].includes(trimmed.toLowerCase())) {
        console.log(`\n${c.gray}Goodbye!${c.reset}\n`);
        await agent.shutdown(); rl.close(); process.exit(0);
      }
      if (trimmed.toLowerCase() === 'reset') {
        agent.resetConversation();
        console.log(`${c.yellow}Conversation reset.${c.reset}\n`);
        prompt(); return;
      }
      try {
        process.stdout.write(`\n${c.magenta}${AGENT_NAME}:${c.reset} `);
        const response = await agent.chat(trimmed);
        console.log(response + '\n');
      } catch (err) {
        console.log(`\n${c.red}Error: ${err.message}${c.reset}\n`);
      }
      prompt();
    });
  };

  prompt();
  process.on('SIGINT', async () => {
    console.log(`\n${c.gray}Shutting down...${c.reset}`);
    await agent.shutdown(); rl.close(); process.exit(0);
  });
}

switch (command) {
  case 'health': await runHealthCheck(); break;
  case 'setup': await runSetup(); break;
  default: await runChat();
}
