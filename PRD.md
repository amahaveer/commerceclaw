# CommerceClaw: Product Requirements Document (PRD)
**Prepared for:** Antigravity Development Team
**Date:** March 19, 2026
**Author:** Manus AI
**Architecture Version:** 2.0 (OpenClaw + NemoClaw Foundation)

---

## 1. Executive Summary

CommerceClaw is an enterprise-grade, agentic commerce platform built on top of the proven **OpenClaw** agent runtime and secured by **NVIDIA NemoClaw**. It serves as a direct, self-hosted alternative to proprietary solutions like Salesforce AgentForce. 

By leveraging OpenClaw for the core reasoning loop and NemoClaw for the production security sandbox, CommerceClaw allows merchants to deploy autonomous B2B and B2C commerce agents with zero per-conversation cloud API "success taxes." The proprietary intellectual property (IP) of CommerceClaw lies in its **Commerce Skills**—a suite of specialized tools that connect the OpenClaw runtime to headless commerce platforms like CommerceTools via the Model Context Protocol (MCP).

---

## 2. Target Architecture: The "Claw" Stack

The Antigravity team must build CommerceClaw using a layered architecture, separating the agent plumbing from the commerce intelligence.

### 2.1. The Three Layers

| Layer | Technology | Who Builds/Maintains It | Purpose |
|---|---|---|---|
| **1. Security Sandbox** | NVIDIA NemoClaw (OpenShell) | NVIDIA / Open Source | Provides enterprise-grade isolation for production Linux deployments. |
| **2. Agent Runtime** | OpenClaw | Peter Steinberger / Community | Handles the reasoning loop, multi-step tool calling, and LLM integration. |
| **3. Commerce Skills** | **CommerceClaw (Node.js)** | **Antigravity Team** | The proprietary commerce IP. Wraps CommerceTools MCP into OpenClaw-compatible skills. |

### 2.2. Development vs. Production Environments

*   **Development (MacBook/Local):** Developers will run plain OpenClaw connected to a local Ollama instance (Qwen2.5) for zero-cost testing. NemoClaw is not required locally.
*   **Production (Enterprise Linux):** The agent is wrapped in the NemoClaw OpenShell sandbox to ensure strict network and file system policies, providing a strong security narrative for enterprise buyers.

---

## 3. Key Deliverables for Antigravity

The Antigravity team is tasked with building the **Commerce Skills Layer** and the **User Interfaces**.

### 3.1. CommerceClaw Skills Library (The Core IP)
Antigravity must develop a suite of OpenClaw-compatible skills that interact with the official `@commercetools/commerce-mcp` server.

*   **Requirement:** Build Node.js wrappers that expose CommerceTools MCP endpoints as standard OpenClaw tools.
*   **Core Skills to Build:**
    *   `ProductSearchSkill`: Wraps `product-search.read`.
    *   `CartManagementSkill`: Wraps `cart.read`, `cart.create`, `cart.update`.
    *   `OrderTrackingSkill`: Wraps `order.read`.
    *   `B2BQuoteSkill`: Wraps `quote-request.create` for wholesale negotiations.

### 3.2. The Web UI (React Chat Interface)
An embeddable web interface for end-customers to interact with the OpenClaw agent.

*   **Requirement:** Develop a Next.js/React-based chat widget.
*   **Features:**
    *   Real-time streaming responses from the OpenClaw runtime.
    *   Rich UI rendering for products (e.g., displaying product cards with images and "Add to Cart" buttons instead of just text).
    *   Session persistence using Redis to maintain conversation context.

### 3.3. The eCommerce AI Studio (Business User Interface)
A back-office interface for merchants to manage and monitor the agent.

*   **Requirement:** Build a Next.js dashboard tailored for commerce data.
*   **Features:**
    *   **Agent Configuration:** UI to adjust the OpenClaw system prompt, tone, and active Commerce Skills.
    *   **Analytics Dashboard:** Visualizations of agent performance (conversations handled, carts recovered, revenue generated).
    *   **Human Handoff:** A unified inbox where human agents can monitor AI conversations and take over if necessary.

---

## 4. Phased Execution Plan

We recommend the Antigravity team execute this development in three distinct phases:

### Phase 1: The OpenClaw Integration & B2C Web Experience (Weeks 1-4)
*   **Goal:** Connect OpenClaw to CommerceTools and deliver a functional React chat widget.
*   **Tasks:**
    *   Set up the OpenClaw runtime environment.
    *   Develop the `ProductSearchSkill` and `CartManagementSkill`.
    *   Build the Next.js chat widget and connect it to the OpenClaw API.

### Phase 2: The B2B Agent & Proactive Workflows (Weeks 5-8)
*   **Goal:** Enable complex B2B workflows and asynchronous operations.
*   **Tasks:**
    *   Develop the `B2BQuoteSkill`.
    *   Implement webhook listeners (e.g., listening for CommerceTools `CartAbandoned` webhooks) to trigger proactive OpenClaw actions.

### Phase 3: Enterprise Hardening & AI Studio (Weeks 9-12)
*   **Goal:** Deliver the merchant back-office and prepare for enterprise deployment.
*   **Tasks:**
    *   Build the Next.js eCommerce AI Studio dashboard.
    *   Implement the Human Handoff protocol.
    *   **DevOps:** Create the Docker Compose configuration for deploying the full stack inside the NemoClaw OpenShell sandbox on a Linux server.

---

## 5. Technical Stack & Constraints

*   **Agent Runtime:** OpenClaw.
*   **Security Layer:** NemoClaw (Production only).
*   **Frontend:** Next.js, React, TailwindCSS.
*   **Backend (Skills):** Node.js.
*   **LLM:** Ollama (local Qwen2.5) for development; Nemotron or OpenAI-compatible for production.
*   **Database:** Redis (for session state), PostgreSQL/MySQL (for AI Studio analytics).

---

## 6. Success Metrics

The Antigravity team's success will be measured by:
1.  **Latency:** The web chat must respond within 2 seconds (Time to First Token) when using the local Qwen2.5 model via OpenClaw.
2.  **Task Completion Rate:** The agent must successfully complete "Add to Cart" and "Order Status" intents 95% of the time without human intervention.
3.  **Security Compliance:** The production deployment must successfully run inside the NemoClaw sandbox without throwing unauthorized access errors.
