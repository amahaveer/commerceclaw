# CommerceClaw 🛒🤖

> **The open-source, zero-cost alternative to Salesforce AgentForce for eCommerce.**

CommerceClaw is an autonomous AI commerce agent that lets customers and business users chat naturally to browse products, manage carts, track orders, request B2B quotes, and much more — all powered by a **free local LLM** and the **CommerceTools MCP**.

No cloud API fees. No vendor lock-in. Full data ownership.

---

## Why CommerceClaw?

| | Salesforce AgentForce | CommerceClaw |
|---|---|---|
| **Cost** | $2/conversation | **$0 forever** |
| **LLM** | Salesforce Einstein (cloud) | **Qwen2.5 (local, free)** |
| **Data Privacy** | Salesforce servers | **Your own machine** |
| **Customizable** | Limited | **100% open source** |
| **CommerceTools** | Connector required | **Native MCP integration** |

---

## Architecture

```
[ User Chat ]
     |
[ CommerceClaw Agent (Node.js) ]
     |
     +---> [ Ollama + Qwen2.5:14b ] (Local LLM, Zero Cost)
     |
     +---> [ CommerceTools MCP Server ] (Official @commercetools/commerce-mcp)
                    |
           [ CommerceTools Backend ]
```

---

## Supported Use Cases

CommerceClaw handles the same use cases as Salesforce AgentForce, mapped directly to CommerceTools APIs:

### B2C Customer Use Cases
| Use Case | Example Query | CT API Used |
|---|---|---|
| Product Search | "Show me red running shoes in size 10" | `product-search.read` |
| Inventory Check | "Is the Pro Widget in stock?" | `inventory.read` |
| Add to Cart | "Add 2 units of SKU-ABC to my cart" | `cart.update` |
| Apply Discount | "Apply promo code SAVE20" | `cart-discount.update` |
| Order Status | "Where is my order ORD-12345?" | `order.read` |
| Order Cancellation | "Cancel my last order" | `order.update` |
| Returns & Refunds | "I want to return my order" | `order.update` |

### B2B Use Cases
| Use Case | Example Query | CT API Used |
|---|---|---|
| Quote Request | "I need a quote for 500 units of SKU-X" | `quote-request.create` |
| Customer Pricing | "What is my negotiated price for SKU-Y?" | `standalone-price.read` |
| Bulk Order | "Place an order for 1000 units" | `order.create` |

### Account Management
| Use Case | Example Query | CT API Used |
|---|---|---|
| Login / Auth | "Log me in as john@example.com" | `customer.read` |
| Profile Update | "Update my shipping address" | `customer.update` |
| Password Reset | "I forgot my password" | `customer.update` |

---

## Quick Start

### Prerequisites
- Node.js 18+
- [Ollama](https://ollama.com) installed
- CommerceTools account with API credentials

### 1. Install Ollama and Pull the Model
```bash
# macOS
brew install ollama
ollama pull qwen2.5:14b

# Start Ollama service
ollama serve
```

### 2. Clone and Configure
```bash
git clone https://github.com/amahaveer/commerceclaw.git
cd commerceclaw
npm install
cp .env.example .env
```

Edit `.env` with your CommerceTools credentials:
```env
CT_PROJECT_KEY=your-project-key
CT_CLIENT_ID=your-client-id
CT_CLIENT_SECRET=your-client-secret
CT_AUTH_URL=https://auth.us-central1.gcp.commercetools.com
CT_API_URL=https://api.us-central1.gcp.commercetools.com
```

### 3. Run CommerceClaw
```bash
# Check everything is configured correctly
node src/index.js health

# Start the interactive chat agent
node src/index.js
```

---

## Local LLM Options (All Free)

| Model | RAM Required | Speed | Tool Calling | Best For |
|---|---|---|---|---|
| **qwen2.5:14b** (recommended) | 10GB | 35-45 t/s | Excellent | 16GB+ MacBook |
| **qwen2.5:7b** | 5GB | 60+ t/s | Good | 8GB MacBook |
| **llama3.1:8b** | 5GB | 55+ t/s | Good | General use |
| **mistral:7b** | 5GB | 60+ t/s | Good | Fast responses |

To switch models, update `OLLAMA_MODEL` in your `.env` file.

---

## Optional: Use Cloud LLM (OpenAI / Anthropic)

If you prefer a cloud LLM for better accuracy, set in `.env`:
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

---

## Project Structure

```
commerceclaw/
├── src/
│   ├── index.js              # CLI entry point (chat, setup, health)
│   ├── agent/
│   │   └── clawAgent.js      # Core agent orchestrator (OpenClaw loop)
│   ├── llm/
│   │   └── ollamaClient.js   # Local LLM client (Ollama / OpenAI compatible)
│   ├── mcp/
│   │   └── ctConnector.js    # CommerceTools MCP connector
│   └── utils/
│       └── logger.js
├── .env.example
├── package.json
└── README.md
```

---

## Roadmap

- [ ] Web UI (React chat interface)
- [ ] Shopify MCP adapter
- [ ] BigCommerce MCP adapter
- [ ] Multi-language support
- [ ] Session persistence (Redis)
- [ ] Webhook-triggered agents (abandoned cart, reorder alerts)
- [ ] Fine-tuned eCommerce LLM

---

## Contributing

CommerceClaw is open source and welcomes contributions! Please open an issue or pull request.

---

## License

MIT License — free to use, modify, and distribute.

---

## Inspired By

- [Salesforce AgentForce](https://www.salesforce.com/agentforce/) — the vision
- [OpenClaw](https://openclaw.ai) — the agent framework
- [NVIDIA NemoClaw](https://www.nvidia.com/en-us/ai/nemoclaw) — the security model
- [CommerceTools Commerce MCP](https://github.com/commercetools/commerce-mcp) — the integration layer
