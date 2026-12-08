<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/langchain.svg" width="96" align="right" alt="LangChain symbol">

# LangChain

`langchain` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> LangChain's official skills for building AI agents: LangChain and LangGraph fundamentals, RAG, middleware, persistence and memory, Deep Agents, and Python or TypeScript quickstarts.

## What it is

LangChain's official skills for building AI agents: LangChain and LangGraph basics, RAG, memory, Deep Agents and quick starts in Python or TypeScript.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Building an AI agent involves tools, memory, retrieval and state, and the frameworks have many moving parts.

## What it does

- LangChain's official skill collection for building agents with LangChain, LangGraph and Deep Agents.
- LangChain and LangGraph fundamentals
- RAG
- Middleware
- Persistence and memory
- Deep Agents
- Python or TypeScript quickstarts
- **How the loader works:** on first use it fetches langchain-ai/langchain-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[langchain-ai/langchain-skills](https://github.com/langchain-ai/langchain-skills):** 22 skill files at the pinned commit `126c384`

- **deep-agents-core:** INVOKE THIS SKILL when building ANY Deep Agents application. Covers create_deep_agent(), harness architecture, SKILL.md format, and configuration options.
- **deep-agents-memory:** INVOKE THIS SKILL when your Deep Agent needs memory, persistence, or filesystem access. Covers StateBackend (ephemeral), StoreBackend (persistent), FilesystemMiddleware…
- **deep-agents-orchestration:** INVOKE THIS SKILL when using subagents, task planning, or human approval in Deep Agents. Covers SubAgentMiddleware, TodoList for planning, and HITL interrupts.
- **deepagents-python-quickstart:** Scaffold a minimal local Deep Agent in Python by following the official quickstart, using provider-native web search instead of Tavily. Use when the user wants to…
- **deepagents-typescript-quickstart:** Scaffold a minimal local Deep Agent in TypeScript by following the official quickstart, using provider-native web search instead of Tavily. Use when the user wants to…
- **ecosystem-primer:** INVOKE FIRST for any LangChain / LangGraph / Deep Agents agent building project before consulting other skills or writing any agent code. Required starting point for up…
- **eval-engineering:** Inspect an agent repository and optional traces, interview the user, write reviewed Task Specs, build and audit Harbor tasks, and bootstrap reusable project World…
- **langchain-dependencies:** INVOKE THIS SKILL when setting up a new project or when asked about package versions, installation, or dependency management for LangChain, LangGraph, LangSmith, or Deep…
- **langchain-fundamentals:** Create LangChain agents with create_agent, define tools, and use middleware for human-in-the-loop and error handling.
- **langchain-middleware:** INVOKE THIS SKILL when you need human-in-the-loop approval, custom middleware, or structured output. Covers HumanInTheLoopMiddleware for human approval of dangerous tool…
- **langchain-python-quickstart:** Scaffold a minimal local LangChain agent in Python by following the official quickstart. Use when the user wants to quickly build or try a LangChain agent locally.
- **langchain-rag:** INVOKE THIS SKILL when building ANY retrieval-augmented generation (RAG) system. Covers document loaders, RecursiveCharacterTextSplitter, embeddings (OpenAI), and vector…
- **langchain-typescript-quickstart:** Scaffold a minimal local LangChain agent in TypeScript by following the official quickstart. Use when the user wants to quickly build or try a LangChain agent locally.
- **langgraph-cli:** INVOKE THIS SKILL when using the langgraph CLI to scaffold, develop, build, or deploy LangGraph applications. Covers langgraph new, dev, build, up, deploy, and…
- **langgraph-decision-models:** INVOKE THIS SKILL when routing a LangGraph agent with a decision model (TypeSafe Jev, SemIf) instead of an LLM, or when auditing an existing agent for LLM calls that…
- **langgraph-fundamentals:** INVOKE THIS SKILL when writing ANY LangGraph code. Covers StateGraph, state schemas, nodes, edges, Command, Send, invoke, streaming, and error handling.
- **langgraph-human-in-the-loop:** INVOKE THIS SKILL when implementing human-in-the-loop patterns, pausing for approval, or handling errors in LangGraph. Covers interrupt(), Command(resume=...)…
- **langgraph-persistence:** INVOKE THIS SKILL when your LangGraph needs to persist state, remember conversations, travel through history, or configure subgraph checkpointer scoping. Covers…
- **langgraph-python-quickstart:** Scaffold a minimal local LangGraph agent in Python by following the official quickstart. Use when the user wants to quickly build or try a LangGraph agent locally.
- **langgraph-typescript-quickstart:** Scaffold a minimal local LangGraph agent in TypeScript by following the official quickstart. Use when the user wants to quickly build or try a LangGraph agent locally.
- **managed-deep-agents:** INVOKE THIS SKILL when building, testing, or deploying Managed Deep Agents in LangSmith. Walks a user through their first agent end to end — interviewing them about what…
- **swarm:** Dispatches many independent items in parallel: create a table, fan out to subagents, aggregate results. One row = one unit of work.

## How Claude uses it safely

**Use it**

- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Build an AI assistant backend
- Add document search (RAG)
- Add memory to an agent
- When to use it, from the skill: Use when building an LLM agent or AI assistant backend.

## Help points

- Uses LangChain's own official skills.
- Covers LangChain and LangGraph basics.
- Covers retrieval, middleware, persistence and memory.
- Covers Deep Agents and quickstarts in Python and TypeScript.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Faster, more reliable AI agent builds.
- A correct start with the framework.
- Fewer dead ends.
- Patterns from the makers.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

AI products, support automation, internal tools

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Build a LangGraph agent that answers from my documents.”
- “Build a LangGraph agent with memory.”
- “Add retrieval to my assistant.”
- “Give me a TypeScript quickstart.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/composio.svg" width="20" alt=""> [**Composio**](../../../bvt-skill-loaders/skills/composio) (`composio`): Composio's official skill: use 1000+ apps (Gmail, Slack, GitHub, Notion, Sheets…) through Composio, or build agents and apps with its SDK, triggers…
- <img src="../../../../docs/icons/posthog.svg" width="20" alt=""> [**PostHog**](../../../bvt-skill-loaders/skills/posthog) (`posthog`): PostHog's official skills (350+): product analytics, funnels, session replays, error tracking, feature flags, experiments, dashboards and adding…
- <img src="../../../../docs/icons/firebase.svg" width="20" alt=""> [**Firebase**](../../../bvt-skill-loaders/skills/firebase) (`firebase`): Firebase's official skills: Firestore, Auth, security rules (writing and auditing), Remote Config, Analytics, App Hosting, Data Connect, Cloud…

## Tips and common mistakes

- Say Python or TypeScript first.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it official?** Yes, it loads LangChain's own skills.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [langchain-ai/langchain-skills](https://github.com/langchain-ai/langchain-skills), at the reviewed commit `126c384d85`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`langchain.zip`](../../../../dist/langchain.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
