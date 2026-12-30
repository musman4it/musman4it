# Assalam-o-Alaikum, I'm Muhammad Usman 👋

### AI Apps & MCP Server Builder

I build **remote MCP servers** that let AI apps like **Claude** and **ChatGPT** use real tools — and I share everything I learn in public.

- 🔭 **Currently building:** remote MCP servers on **Cloudflare Workers** with **TypeScript**, **MCP SDK v2**, **Zod** and **Streamable HTTP**
- 🎓 **Learning:** Certified Agentic and Robotic AI Engineer (UMT) · **Panaversity** — *Build and Sell MCP Apps: CCDV-F Bootcamp Part I*
- 🧰 **Also working with:** Python · Streamlit · LangChain · Git & GitHub
- 🤝 **Happy to help** beginners learn programming, Git and AI — ask me anything!
- 💬 **Reach me:** musman4it@gmail.com

---

## 🚀 Featured Project

### Step 01 — Hello World Remote MCP Server

A live remote MCP server deployed on **Cloudflare Workers** — no login, Streamable HTTP at `/mcp`, two tools:

| Tool | Input | Output |
|---|---|---|
| `greet` | `name` | `Hello, <name>! Nice to meet you.` |
| `get_time` | `timezone` *(optional)* | Current date & time — UTC or any IANA timezone (e.g. `Asia/Karachi`) |

**🔗 Live MCP endpoint:**
```text
https://learn-mcp-step-01.musman4it.workers.dev/mcp
```

- ✅ Works in **Claude** and **ChatGPT** (custom connector / plugin)
- ✅ **4 Vitest tests** passing, including **20 concurrent `greet` calls** (stateless per-request server)
- ✅ Clean tool errors (`isError: true`) for unknown timezones instead of crashes

| Resource | Link |
|---|---|
| Code at tag `step-01-done` | [step-01-hello-world](https://github.com/musman4it/learn-mcp/tree/step-01-done/step-01-hello-world) |
| Step-by-step beginner guide | [guides/step-01-hello-world-mcp.md](guides/step-01-hello-world-mcp.md) |
| My bootcamp fork | [musman4it/learn-mcp](https://github.com/musman4it/learn-mcp) |

---

## 📂 Other Projects

- [jarvis-voice-assistant](https://github.com/musman4it/jarvis-voice-assistant)
- [salary-tax-calculator](https://github.com/musman4it/salary-tax-calculator)
- [bmicalculator](https://github.com/musman4it/bmicalculator)

---

## 🛠 Tech Stack

`TypeScript` · `Node.js` · `Cloudflare Workers` · `MCP SDK v2` · `Streamable HTTP` · `Zod` · `Vitest` · `Git & GitHub` · `Python` · `Streamlit` · `LangChain`

---

## 🎁 Free Resources

### Career Guide 2027 — Powerful Combinations for the AI Era

A free guide by **Panaversity** (December 2026, *“Free to share”*): how to combine **AI + your field + experience**, choose between Level 1 (use AI, no coding) and Level 2 (build AI Workers), and finish one real piece of work in 90 days.

| Resource | Link |
|---|---|
| 🌐 Landing page (download + share) | [career-guide-2027.musman4it.workers.dev](https://career-guide-2027.musman4it.workers.dev) |
| 📄 Guide page on GitHub (summary + 90-day plan) | [guides/career-guide-2027.md](guides/career-guide-2027.md) |
| 🇵🇰 Roman Urdu summary (my own words) | [guides/career-guide-2027-urdu.md](guides/career-guide-2027-urdu.md) |
| ⬇️ PDF (25 pages, unmodified copy) | [career-guide-2027.pdf](guides/assets/career-guide-2027.pdf) |
| ⬇️ Urdu Summary PDF | [career-guide-2027-urdu-summary.pdf](guides/assets/career-guide-2027-urdu-summary.pdf) |
| 🌐 Official Panaversity page | [agentfactory.panaversity.org/career-guide](https://agentfactory.panaversity.org/career-guide) |

> Credit: *Career Guide 2027: Powerful Combinations for the AI Era* © Panaversity — free to share. The PDF is an unmodified copy; the summary is my own words, not an official Panaversity document. Always free — no paywall.

---

## 🧰 Free Tools

### TTS — Profit & GST Calculator (Universal Blank Form)

**TTS** is a **free, universal blank-form web app** for any trader, shop or small business: enter your own items, per-unit cost and sale prices, quantity and discount (all excluding GST) and instantly see **real profit, margin, GST payable and invoice total**, plus a clean **Sales Tax Invoice** with both parties' details. Warehouse, delivery and off-loading expenses show the real profit. Starts blank, GST rate editable (default 18%), phone + desktop friendly, and data stays in your browser only.

**Free forever:** normal calculator use and clean invoice printing. An optional one-time **Pro** add-on (offline activation code) adds saving final invoices, reopening them to fix a wrong sale price or discount, and regenerating the customer's invoice as **Revised** with the same invoice number.

| Resource | Link |
|---|---|
| 🌐 Live app | [textile-trade-profit-calculator.musman4it.workers.dev](https://textile-trade-profit-calculator.musman4it.workers.dev) |
| 📱 Guide — v1 build walkthrough (Roman Urdu + English) | [guides/textile-trade-profit-calculator.md](guides/textile-trade-profit-calculator.md) |
| 💻 App source code + full docs | [apps/textile-trade-profit-calculator](apps/textile-trade-profit-calculator) |

> Calculator and normal invoice printing are free forever — no login, no ads, nothing uploaded. Optional Pro is a one-time purchase and only adds saving, editing and revising saved invoices. **GST is not profit.** Not tax advice; confirm GST rate and input-tax adjustment with your tax consultant.

---

## 📚 Learning in Public

- **[Step 01 — Build your first remote MCP server](guides/step-01-hello-world-mcp.md)** — complete beginner-friendly walkthrough: from forking the bootcamp repo to deploying on Cloudflare Workers, testing in Claude & ChatGPT, and submitting.
- More step-by-step guides coming as I progress through the MCP bootcamp.

---

### 😄 Fun Fact

- I believe **learning is a lifelong journey** — and the best way to learn is to build real things and share them with others. 🚀
- I love helping **beginners** learn programming & AI.
