from __future__ import annotations

from pydantic import BaseModel, Field


class MissionTask(BaseModel):
    id: str
    title: str
    owner_agent_id: str
    owner_agent_name: str
    owner_role: str
    status: str = "assigned"
    depends_on: list[str] = Field(default_factory=list)
    rationale: str
    progress: int = 0
    review_status: str = "not_ready"
    output_summary: str | None = None


class MissionPlan(BaseModel):
    mission_id: str
    goal: str
    language: str
    director_summary: str
    planner_outline: str
    status: str = "planning"
    alignment_score: int = 0
    overall_confidence: int = 0
    approval_pending_count: int = 0
    next_actions: list[str] = Field(default_factory=list)
    tasks: list[MissionTask] = Field(default_factory=list)
    created_iso: str
