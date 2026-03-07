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


class MissionPlan(BaseModel):
    mission_id: str
    goal: str
    language: str
    director_summary: str
    planner_outline: str
    tasks: list[MissionTask] = Field(default_factory=list)
    created_iso: str
