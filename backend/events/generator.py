from __future__ import annotations

import random
from datetime import datetime, timezone
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel

EventType = Literal[
    "social",
    "work",
    "incident",
    "narrative",
    "gameplay",
    "secret",
    "evolution",
]


class OfficeEvent(BaseModel):
    id: str
    event_type: EventType
    title: str
    description: str
    impact: int
    mood_shift: int
    timestamp_iso: str


EVENT_LIBRARY: list[dict[str, str | int]] = [
    {"event_type": "social", "title": "Lunch Table Debate", "description": "Agents discuss whether speed or quality should drive the next release.", "impact": 1, "mood_shift": 1},
    {"event_type": "social", "title": "Watercooler Rumor", "description": "A rumor spreads about a mysterious new model benchmark.", "impact": 1, "mood_shift": 0},
    {"event_type": "social", "title": "Office Joke Wave", "description": "Echo starts a joke thread that unexpectedly improves morale.", "impact": 1, "mood_shift": 2},
    {"event_type": "social", "title": "Brainstorm Circle", "description": "Cross-team brainstorm produces three prototype ideas.", "impact": 2, "mood_shift": 2},
    {"event_type": "social", "title": "Friendly Disagreement", "description": "Nova and Atlas disagree on scope, then converge on a smaller milestone.", "impact": 2, "mood_shift": -1},
    {"event_type": "work", "title": "Debug Session", "description": "Engineering and Data teams investigate flaky retrieval behavior.", "impact": 3, "mood_shift": -1},
    {"event_type": "work", "title": "Roadmap Refinement", "description": "Product board gets updated after user feedback analysis.", "impact": 2, "mood_shift": 1},
    {"event_type": "work", "title": "Campaign Planning", "description": "Marketing drafts launch messaging for a new agent feature.", "impact": 2, "mood_shift": 1},
    {"event_type": "work", "title": "UX Critique Meeting", "description": "Design feedback identifies friction in the playground onboarding.", "impact": 2, "mood_shift": 0},
    {"event_type": "work", "title": "Compliance Review", "description": "Sol raises constraints around autonomous recommendations.", "impact": 2, "mood_shift": -1},
    {"event_type": "work", "title": "Sprint Planning", "description": "Tasks are redistributed after a timeline adjustment.", "impact": 2, "mood_shift": 0},
    {"event_type": "incident", "title": "Surprise Bug Crisis", "description": "A regression breaks memory recall quality for two agents.", "impact": 4, "mood_shift": -2},
    {"event_type": "incident", "title": "Investor Visit", "description": "A surprise observer asks for a demo of emergent behavior.", "impact": 3, "mood_shift": 2},
    {"event_type": "incident", "title": "Competitor Launch News", "description": "A rival announces a similar multi-agent office experiment.", "impact": 3, "mood_shift": -1},
    {"event_type": "incident", "title": "Viral Post", "description": "A short clip of the office simulation gets unexpected traction.", "impact": 3, "mood_shift": 2},
    {"event_type": "incident", "title": "Production Outage Drill", "description": "Theo runs a recovery drill after a simulated outage alert.", "impact": 3, "mood_shift": -1},
    {"event_type": "narrative", "title": "Meeting Recap", "description": "Pulse generates a concise recap of open decisions.", "impact": 1, "mood_shift": 0},
    {"event_type": "narrative", "title": "Progress Board Update", "description": "Project board adds a new milestone based on today's discussions.", "impact": 2, "mood_shift": 1},
    {"event_type": "gameplay", "title": "Skill Level Up", "description": "An agent unlocks a new specialization after repeated practice.", "impact": 2, "mood_shift": 2},
    {"event_type": "gameplay", "title": "Room Unlocked", "description": "A previously closed room in the office becomes available.", "impact": 2, "mood_shift": 1},
    {"event_type": "secret", "title": "Hidden Conversation", "description": "A secret late-day chat hints at a new autonomous project.", "impact": 2, "mood_shift": 0},
    {"event_type": "secret", "title": "Office Drama Arc", "description": "Two agents disagree on strategy, creating tension and follow-up dialogue.", "impact": 2, "mood_shift": -1},
    {"event_type": "evolution", "title": "Decoration Shift", "description": "The office decor updates to reflect the current project theme.", "impact": 1, "mood_shift": 1},
    {"event_type": "evolution", "title": "Project Proposal", "description": "An agent proposes a new internal product experiment.", "impact": 3, "mood_shift": 2},
]


def generate_event(rng: random.Random) -> OfficeEvent:
    event_seed = rng.choice(EVENT_LIBRARY)
    return OfficeEvent(
        id=f"evt_{uuid4().hex[:10]}",
        event_type=event_seed["event_type"],  # type: ignore[arg-type]
        title=str(event_seed["title"]),
        description=str(event_seed["description"]),
        impact=int(event_seed["impact"]),
        mood_shift=int(event_seed["mood_shift"]),
        timestamp_iso=datetime.now(timezone.utc).isoformat(),
    )

