from __future__ import annotations

from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field

AgentRole = Literal[
    "AI Engineer",
    "Developer",
    "Product Manager",
    "Designer",
    "Service Designer",
    "Data Scientist",
    "Marketing Lead",
    "Legal Advisor",
    "Sales Representative",
    "HR Manager",
    "Research Scientist",
    "DevOps Engineer",
    "Community Manager",
    "System Observer",
    "Experimental Agent",
    "Security Engineer",
    "AI Researcher",
    "Business Analyst",
    "QA Engineer",
]


class Mood(str, Enum):
    FOCUSED = "focused"
    RELAXED = "relaxed"
    ENERGETIC = "energetic"
    TIRED = "tired"
    EXCITED = "excited"
    CONCERNED = "concerned"


class AgentRelationship(BaseModel):
    target_id: str
    affinity: int = Field(default=0, ge=-5, le=5)


class AgentProfile(BaseModel):
    id: str
    name: str
    role: AgentRole
    personality: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    goals: list[str] = Field(default_factory=list)
    conversation_style: str
    relationships: list[AgentRelationship] = Field(default_factory=list)
    mood: Mood = Mood.FOCUSED
    energy: int = Field(default=80, ge=0, le=100)
    location: str = "lounge"
    home_zone: str = "lounge_area"
    state: str = "idle"
    memory: list[str] = Field(default_factory=list)
    last_thought: str | None = None
    personality_vector: dict[str, float] = Field(default_factory=dict)
    needs: dict[str, float] = Field(
        default_factory=lambda: {
            "energy": 0.85,
            "focus": 0.7,
            "social": 0.6,
            "coffee": 0.55,
        }
    )
    attention_target: str = "daily priorities"
    attention_timer: int = Field(default=30, ge=0, le=600)
    attention_priority: float = Field(default=0.5, ge=0.0, le=1.0)
    task_queue: list[str] = Field(default_factory=list)
    project_focus: str = "AI Research Assistant"


class ChatMessage(BaseModel):
    speaker_id: str
    speaker_name: str
    text: str
    bubble_text: str | None = None
    timestamp_iso: str
    kind: Literal["agent", "user", "system"] = "agent"


class Conversation(BaseModel):
    id: str
    topic: str
    participants: list[str]
    messages: list[ChatMessage] = Field(default_factory=list)
    phase: str
    timestamp_iso: str
