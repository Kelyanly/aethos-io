# Aethos_io

Aethos_io is a local-first AI office simulator where autonomous agents work together in a pixel office.  
It combines a visual simulation loop, multi-agent dialogue, memory, events, and project evolution.

## Why This Project Exists

Most AI demos are single-chat interactions. Aethos_io explores what happens when:

- multiple AI agents share one workspace
- each agent has a role, personality, memory, and goals
- conversations and events evolve over simulated office time
- users can intervene as a director (meetings, ideas, hires, events)

## Simulation Stability Model

The runtime follows a state-first architecture:

- backend simulation engine mutates state
- frontend only renders state snapshots
- no UI-side regeneration of conversations/events per render

To reduce jitter and repetition:

- movement updates on each simulation tick
- conversations are scheduled with an 8–12s cooldown window
- office events are scheduled around every 30s

To avoid reset behavior on browser refresh:

- frontend persists latest simulation snapshot in `localStorage`
- UI controls (`mode`, `autoplay`, `speed`, selected agent, language) are also persisted
- `hydrate()` restores cached state first, then syncs with backend state

## Design System

The office simulation follows a structured design system defined in the **Aethos Office Simulation Design Guidelines** section below.  
All UI, agents, environments, and animations should respect these rules to maintain consistency.

For maintainability, the full reference also lives in:

- [docs/office-design-guidelines.md](./docs/office-design-guidelines.md)
- [shared/config/office_design.json](./shared/config/office_design.json)

## Aethos Office Simulation Design Guidelines

The Aethos_io Office is a simulated AI startup environment where autonomous agents collaborate, debate ideas, and evolve projects.

This section defines the visual and behavioral rules used to build the office simulation so that the system remains consistent as the project evolves.

### 1. Visual Philosophy

The office should feel like a hybrid between:

- an AI research lab
- a startup office
- a pixel simulation world

Design inspirations include:

- Stanford Generative Agents
- The Sims / RimWorld simulation logic
- Linear / Stripe / Apple style minimal UI

Core principles:

- minimal
- readable
- calm
- dynamic
- systemic

The simulation must always feel alive.

### 2. Color System

The visual identity is based on a green-first palette reflecting the Aethos brand.

Primary palette:

- Deep Forest Green `#1F4D3A`
- Interface Green `#2F7A5F`
- Soft Apple Green `#A8E6CF`
- Mint Background `#F2FBF7`
- Neutral Light Gray `#E7ECEB`

Accent states:

- Idea highlight `#7ED7B2`
- Focus highlight `#FFD166`
- Alert `#FF6B6B`

### 3. Office Layout

The office is built on a grid system.

Tile scale:

- `16px` grid

Agent scale:

- `32px` pixel characters

Standard zones:

- Engineering Desk
- Design Corner
- Product Board
- Idea Wall
- Meeting Room
- Coffee Kitchen
- Server Room
- Data Lab
- Marketing Desk
- Lounge Area

Optional advanced zones:

- Prototype Lab
- Investor Room
- Experiment Station
- User Research Booth

Each zone contains at least:

- a floor tile pattern
- a label
- an interactive object

### 4. Furniture and Objects

Office objects are minimal pixel sprites.

Examples:

Engineering area:

- dual monitors
- laptop
- keyboard
- desk plant

Design corner:

- drawing tablet
- UI boards
- sticky notes

Data lab:

- analytics screens
- data dashboards

Meeting room:

- table
- presentation board

Coffee area:

- coffee machine
- mugs

Server room:

- server racks
- blinking lights

### 5. Agent Visual Identity

Agents should remain simple pixel characters but must be visually distinguishable.

Randomized traits:

- skin tone
- hair color
- hair style
- shirt color
- accessories

Possible accessories:

- glasses
- beard
- headphones
- cap
- badge

Each role should have subtle visual cues.

Example:

Engineering agents:

- hoodie
- headphones

Design agents:

- brighter colors
- tablet accessory

Data scientists:

- glasses
- darker clothing

### 6. Agent Animation System

Agents should never remain static.

Movement states:

- walking
- idle
- thinking
- talking
- observing
- working

Idle animations include:

- looking around
- typing
- checking screens

Thinking state may display:

- a small thought bubble
- subtle head movement

### 7. Dialogue System

Dialogue bubbles must remain short and readable.

Rules:

- max 120 characters
- max 2 lines
- auto disappear after 6 seconds

Bubbles should use:

- white background
- thin border
- small shadow

### 8. Idea Wall

Ideas appear as cards on the wall.

Each idea includes:

- title
- impact score
- iteration count
- support from agents

Idea states:

- draft
- discussed
- validated
- prototype

Color states:

- gray = draft
- green = validated
- gold = high impact

### 9. Event System

The office simulation supports systemic events.

Examples:

- investor visit
- production outage
- competitor launch
- user feedback spike

Events influence agent behavior and discussion topics.

### 10. Interaction Behavior

Agents should dynamically interact.

Behaviors include:

- walking toward other agents
- forming discussion clusters
- debating ideas
- observing workstations

Group discussions may form circles of 3–4 agents.

### 11. Simulation Behavior

Agents continuously:

- observe environment
- remember events
- discuss ideas
- reflect
- plan tasks

The office should feel like a living AI ecosystem rather than a static simulation.

### 12. UI Layout Hierarchy

The simulation window must remain the central focus of the page.

Preferred layout:

1. Simulation Window
2. Atlas Command Center
3. Agent Chat
4. Office Analytics Panels

All widgets should visually support the simulation rather than distract from it.

### 13. Atlas Strategic Command

Atlas acts as the strategic orchestrator of the AI office.

Atlas should:

- analyze team activity
- suggest next actions
- guide project direction

UI label:

- Atlas Strategic Command

Icon suggestion:

- compass or AI brain symbol

### 14. Performance Guidelines

Simulation loop target:

- 1 cycle every 2 seconds

Agent actions include:

- movement
- observation
- dialogue
- reflection
- planning

Animations should remain smooth and lightweight.

## Current Features

### Simulation + World

- Top-down pixel office with role-based zones (engineering desk, meeting room, idea wall, coffee kitchen, etc.)
- Autonomous agent movement and state updates (`working`, `thinking`, `coffee_break`, `in_meeting`)
- Speech bubbles and in-panel conversation history
- Atlas-led periodic meeting-room huddle behavior
- Agent visual identity system (role-readable sprites with skin/hair/shirt/pants palettes)
- Role-aware badges/icons rendered in-world for quick scan readability

### Agent Interaction

- Click-and-talk with any agent
- Atlas Command Center panel for direct strategic prompts
- Ask-the-team discussions (multi-turn, multi-agent)
- Idea injection into the office context
- Start meeting / coffee chat actions
- Manual event trigger (bug, social, strategic events)

### Story + Artifacts

- Current project progression across days
- Daily report generation
- Aethos_io Lab artifacts (problem, solution, features, roadmap, history)
- Project iteration requests from user input

### Dialogue Quality

- Role/personality-aware prompting
- Non-repetition guardrails (global + per-agent utterance windows)
- Intent-based turn planning (question, answer, challenge, follow-up, proposal)
- Scenario dataset support (`backend/data/conversation_dataset.json`)
- Collaboration-oriented prompt shaping (agents prioritize useful task help)

### Team Management

- Hire agent (new instance appears in world + UI lists)
- Remove agent (fully removed from world, conversations, relationships)
- Relationship graph and debug panel visibility

### i18n + Time

- English/French UI support through locale files
- Brussels timezone-backed simulation clock
- Simulation speed controls in UI (`1x`, `2x`, `4x`, `pause`)

## Recent Product Updates

- Added **Atlas Command Center** in the playground to ask strategic/team-level questions without switching selected agent.
- Tightened playground layout to remove large empty gaps between Atlas interactions and lower chat cards.
- Added simulation speed controls and wired auto-play to speed multiplier.
- Improved sprite readability with deterministic variations:
  - hair style variants
  - silhouette scale variation
  - role-linked accessories
  - in-world role icon hints
- Expanded conversation dataset integration and fallback behavior for richer non-repetitive dialogue turns.

## Tech Stack

- Frontend: React, Vite, TypeScript, TailwindCSS, Framer Motion, Phaser
- Backend: FastAPI (Python)
- LLM: Ollama (local), with resilient fallback mode when unavailable
- Memory: SQLite

## Project Structure

```text
aethos-io/
  frontend/
    src/
      components/        # layout and UI shells
      interaction/       # interaction modules (chat, events, meetings, etc.)
      pages/             # app pages
      world/             # Phaser office simulation
      store/             # frontend simulation store
  backend/
    agents/              # agent models + registry
    simulation/          # simulation engine, behavior, time, dataset loader
    orchestration/       # team planning/orchestration layer
    llm/                 # Ollama client
    memory/              # memory persistence
    events/              # office event generation
    tests/               # backend tests
    data/                # runtime db + conversation dataset
  locales/
    en.json
    fr.json
```

## Run Locally

### 1) Backend

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/backend
python3 -m pip install -r requirements.txt
python3 -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2) Frontend

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5176
```

Then open: `http://127.0.0.1:5176`

## Latest Changes (2026-03-07)

- Stabilized simulation pacing in backend engine:
  - conversations now run with randomized cooldown (`8–12s`) instead of fixed rapid loop
  - office events now run on a scheduled cadence (`~30s`) instead of random trigger each tick
- Improved refresh continuity in frontend store:
  - simulation snapshot is persisted to `localStorage`
  - UI state (`language`, selected agent, autoplay, speed, mode) is persisted and restored
  - hydrate flow now restores cached state first, then syncs with backend state
- Reduced playground layout jitter:
  - normalized grid auto-row sizing
  - constrained long content areas with scroll containers and stable minimum panel heights
- Atlas panel remains strict `User ↔ Atlas` and is not mixed with other agent messages.
- Upgraded local LLM defaults for dialogue quality:
  - primary model is now `mixtral:8x7b-instruct`
  - automatic fallback model is `mistral:7b-instruct`
  - dialogue tuning defaults updated (`temperature=0.7`, `top_p=0.9`, `repeat_penalty=1.1`)
  - autonomous idea seeds are now generated through the local LLM with office context

## Environment Variables (Optional)

Backend (defaults are already set for local dev):

- `AETHOS_ENABLE_OLLAMA=true|false`
- `OLLAMA_BASE_URL=http://127.0.0.1:11434`
- `OLLAMA_MODEL=mixtral:8x7b-instruct`
- `OLLAMA_FALLBACK_MODEL=mistral:7b-instruct`
- `OLLAMA_TEMPERATURE=0.7`
- `OLLAMA_TOP_P=0.9`
- `OLLAMA_REPEAT_PENALTY=1.1`

## API Overview

Core routes:

- `GET /api/simulation/state`
- `POST /api/simulation/tick`
- `POST /api/simulation/time`
- `POST /api/simulation/events`
- `POST /api/agents/{agent_id}/talk`
- `POST /api/agents/hire`
- `DELETE /api/agents/{agent_id}`
- `POST /api/interactions/team-question`
- `POST /api/interactions/ideas`
- `POST /api/interactions/meeting`
- `POST /api/interactions/coffee-chat`
- `POST /api/interactions/improve-project`
- `POST /api/organization/mission`

Atlas direct chat uses existing endpoint:

- `POST /api/agents/atlas/talk`

## Architecture Snapshot

```mermaid
flowchart LR
  U["User"] --> FE["Frontend (React + Phaser)"]
  FE --> API["FastAPI Backend"]
  API --> SE["SimulationEngine"]
  SE --> AG["Agent Profiles + Behavior Engine"]
  SE --> DS["Conversation Dataset"]
  SE --> LLM["Ollama Client"]
  SE --> MEM["SQLite Memory Store"]
  SE --> EVT["Event Generator"]
  SE --> ORCH["Team Orchestrator"]
```

## Testing and Validation

Backend:

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/backend
python3 -m pytest -q
```

Frontend:

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/frontend
npm run test -- --run
npm run build
```

## Contributing

Contributions are welcome. Please keep changes incremental and modular:

1. Keep architecture additive (avoid disruptive refactors unless discussed first).
2. Add/update tests when changing behavior.
3. Keep dialogue quality constraints (non-repetition + role coherence).
4. Keep the playground visually alive (agents must remain active even without user input).
5. Document any new API routes and config in this README.

Recommended branch naming: `codex/<topic>`.

## Open Source Notes

- This project is designed to run locally with open-source models.
- No paid API is required for core functionality.
- If Ollama is unavailable, the system degrades gracefully with fallback responses.

## Additional Docs

- [SETUP.md](./SETUP.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [AGENT_SYSTEM.md](./AGENT_SYSTEM.md)
- [docs/office-design-guidelines.md](./docs/office-design-guidelines.md)
- [progress.md](./progress.md)
