# Aethos_io

Aethos_io is a local-first AI office simulator where autonomous agents work together in a pixel office.  
It combines a visual simulation loop, multi-agent dialogue, memory, events, and project evolution.

## Why This Project Exists

Most AI demos are single-chat interactions. Aethos_io explores what happens when:

- multiple AI agents share one workspace
- each agent has a role, personality, memory, and goals
- conversations and events evolve over simulated office time
- users can intervene as a director (meetings, ideas, hires, events)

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

## Environment Variables (Optional)

Backend (defaults are already set for local dev):

- `AETHOS_ENABLE_OLLAMA=true|false`
- `OLLAMA_BASE_URL=http://127.0.0.1:11434`
- `OLLAMA_MODEL=phi3:mini`
- `OLLAMA_TEMPERATURE=0.9`
- `OLLAMA_TOP_P=0.95`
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
- [progress.md](./progress.md)
