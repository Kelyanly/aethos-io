# Agent System

## Agent Schema

Each agent includes:

- `id`
- `name`
- `role`
- `personality`
- `skills`
- `goals`
- `conversation_style`
- `relationships`
- `mood`
- `energy`
- `location`
- `memory`
- `last_thought`

## Core Team

- Nova — AI Engineer
- Dex — Developer
- Atlas — Product Manager
- Lyra — Designer
- Orion — Data Scientist
- Sage — Service Designer
- Vega — Marketing Lead
- Sol — Legal Advisor
- Kai — Sales Representative
- Mira — Research Scientist
- Theo — DevOps Engineer
- Aria — Community Manager
- Echo — Experimental Agent
- Pulse — System Observer

## Behavior Model

- Time-driven state updates (arrive/work/lunch/meeting/discussion/leave)
- Event-driven reactions
- Role-based room movement
- Relationship-weighted conversation pairing
- Memory updates after events/conversations/user interactions

## Interaction Capabilities

- Click + talk to selected agent
- Ask team question (up to 3 speaking agents)
- Inject idea into office
- Start meeting
- Start coffee chat
- Trigger random event
- Hire/remove agents
- User-directed project improvement request

## Narrative Layers

- Story Engine:
  - `current_project`
  - `project_evolution` (slow day-by-day stage progression)

- Artifact Engine:
  - `lab_projects` generated and iterated by agents
  - Includes concept/problem/solution/features/roadmap/history

## Relationship Graph

Relationships are encoded as directional edges with affinity score:

- Example:
  - `nova -> orion (4)`
  - `atlas -> lyra (4)`
  - `vega -> kai (4)`

Frontend presents these edges in the Team Relationships panel.

