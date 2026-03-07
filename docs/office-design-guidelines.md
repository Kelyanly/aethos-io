# Aethos Office Simulation Design Guidelines

The Aethos_io Office is a simulated AI startup environment where autonomous agents collaborate, debate ideas, and evolve projects.

This document defines the visual and behavioral rules used to build the office simulation so that the system remains consistent as the project evolves.

## 1. Visual Philosophy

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

## 2. Color System

The visual identity is based on a green-first palette reflecting the Aethos brand.

Primary palette:

- Deep Forest Green: `#1F4D3A`
- Interface Green: `#2F7A5F`
- Soft Apple Green: `#A8E6CF`
- Mint Background: `#F2FBF7`
- Neutral Light Gray: `#E7ECEB`

Accent states:

- Idea highlight: `#7ED7B2`
- Focus highlight: `#FFD166`
- Alert: `#FF6B6B`

## 3. Office Layout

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

## 4. Furniture and Objects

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

## 5. Agent Visual Identity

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

## 6. Agent Animation System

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

## 7. Dialogue System

Dialogue bubbles must remain short and readable.

Rules:

- max 120 characters
- max 2 lines
- auto disappear after 6 seconds

Bubbles should use:

- white background
- thin border
- small shadow

## 8. Idea Wall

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

## 9. Event System

The office simulation supports systemic events.

Examples:

- investor visit
- production outage
- competitor launch
- user feedback spike

Events influence agent behavior and discussion topics.

## 10. Interaction Behavior

Agents should dynamically interact.

Behaviors include:

- walking toward other agents
- forming discussion clusters
- debating ideas
- observing workstations

Group discussions may form circles of 3–4 agents.

## 11. Simulation Behavior

Agents continuously:

- observe environment
- remember events
- discuss ideas
- reflect
- plan tasks

The office should feel like a living AI ecosystem rather than a static simulation.

## 12. UI Layout Hierarchy

The simulation window must remain the central focus of the page.

Preferred layout:

1. Simulation Window
2. Atlas Command Center
3. Agent Chat
4. Office Analytics Panels

All widgets should visually support the simulation rather than distract from it.

## 13. Atlas Strategic Command

Atlas acts as the strategic orchestrator of the AI office.

Atlas should:

- analyze team activity
- suggest next actions
- guide project direction

UI label:

- Atlas Strategic Command

Icon suggestion:

- compass or AI brain symbol

## 14. Performance Guidelines

Simulation loop target:

- 1 cycle every 2 seconds

Agent actions include:

- movement
- observation
- dialogue
- reflection
- planning

Animations should remain smooth and lightweight.

---

These guidelines ensure that the Aethos Office evolves into a coherent AI simulation environment while remaining visually minimal and technically scalable.
