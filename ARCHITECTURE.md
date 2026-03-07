# Architecture

## C4 - Context

```mermaid
flowchart LR
  U["User"] --> FE["Aethos_io Frontend (React + Phaser)"]
  FE --> BE["Aethos_io Backend (FastAPI)"]
  BE --> LLM["Local Ollama Runtime"]
  BE --> MEM["SQLite Memory Store"]
```

## C4 - Container

```mermaid
flowchart TB
  subgraph Frontend
    PAGES["Pages: Home / Playground / Projects / About / Use Cases / Feedback"]
    INT["Interaction Modules: chat-system, meeting-system, event-system, timeline-control, team-management"]
    WORLD["Pixel World: Phaser Office Scene"]
    STORE["Zustand Store + API client + i18n"]
    PAGES --> STORE
    PAGES --> INT
    PAGES --> WORLD
  end

  subgraph Backend
    API["FastAPI Routes"]
    SIM["Simulation Engine"]
    AG["Agent Registry & Models"]
    EV["Event Generator"]
    MEM["Memory Store (SQLite)"]
    LLM["Ollama Client"]
    STORY["Story Engine"]
    ART["Artifact Engine"]
    API --> SIM
    SIM --> AG
    SIM --> EV
    SIM --> MEM
    SIM --> LLM
    SIM --> STORY
    STORY --> ART
  end

  STORE --> API
```

## Key Modules

- `backend/simulation/engine.py`
  - Time and phase simulation
  - Agent mood/location updates
  - Conversation and event generation
  - Story progression and project artifact updates

- `backend/main.py`
  - Simulation endpoints
  - Agent interaction endpoints
  - Story/lab interaction endpoints

- `frontend/src/world/*`
  - Phaser office rendering and agent sprites
  - Click-to-select agent interactions

- `frontend/src/interaction/*`
  - Modular UI controls for team operations and office intervention

## Data Flow (Playground)

1. Frontend loads state from `GET /api/simulation/state`.
2. Store propagates state to panels and Phaser world.
3. User actions trigger API calls (`talk`, `ask team`, `inject idea`, `meeting`, `event`, `improve project`).
4. Backend engine mutates simulation state and returns a fresh snapshot.
5. Frontend re-renders UI + world.

## Narrative and Artifact Separation

- Story Engine:
  - Owns `current_project`, staged evolution (`project_evolution`), and share text.
  - Advances gradually (day-based pacing).

- Artifact Engine:
  - Owns `lab_projects` with generated problem/solution/features/roadmap/history.
  - Updates from story stages and user-directed improvement prompts.

This keeps narrative continuity and generated output decoupled but synchronized.

