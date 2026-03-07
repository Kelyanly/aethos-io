from __future__ import annotations

from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from simulation.engine import SimulationEngine

app = FastAPI(title="Aethos_io Backend", version="1.0.0")
engine = SimulationEngine()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class TickRequest(BaseModel):
    minutes: int = Field(default=10, ge=1, le=180)
    language: Literal["en", "fr"] = "en"


class TalkRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1200)
    language: Literal["en", "fr"] = "en"


class HireRequest(BaseModel):
    name: str = Field(min_length=2, max_length=64)
    role: str = Field(min_length=2, max_length=64)


class SetTimeRequest(BaseModel):
    hour: int = Field(ge=0, le=23)
    minute: int = Field(ge=0, le=59)
    language: Literal["en", "fr"] = "en"


class TeamQuestionRequest(BaseModel):
    question: str = Field(min_length=3, max_length=600)
    language: Literal["en", "fr"] = "en"


class IdeaInjectRequest(BaseModel):
    idea: str = Field(min_length=3, max_length=300)
    language: Literal["en", "fr"] = "en"


class MeetingRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=120)
    language: Literal["en", "fr"] = "en"


class ImproveProjectRequest(BaseModel):
    brief: str = Field(min_length=3, max_length=400)
    language: Literal["en", "fr"] = "en"


class MissionRequest(BaseModel):
    goal: str = Field(min_length=3, max_length=400)
    language: Literal["en", "fr"] = "en"


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "Aethos_io Backend"}


@app.get("/api/simulation/state")
def simulation_state(language: Literal["en", "fr"] = "en") -> dict[str, object]:
    return engine.snapshot(language=language)


@app.post("/api/simulation/tick")
def simulation_tick(payload: TickRequest) -> dict[str, object]:
    result = engine.tick(minutes=payload.minutes, language=payload.language)
    return {
        "status": "ok",
        "result": {
            "event": result.triggered_event.model_dump() if result.triggered_event else None,
            "conversation": result.triggered_conversation.model_dump()
            if result.triggered_conversation
            else None,
        },
        "state": engine.snapshot(language=payload.language),
    }


@app.post("/api/simulation/time")
def set_time(payload: SetTimeRequest) -> dict[str, object]:
    engine.set_time(hour=payload.hour, minute=payload.minute)
    return {"status": "ok", "state": engine.snapshot(language=payload.language)}


@app.post("/api/simulation/events")
def trigger_event(language: Literal["en", "fr"] = "en") -> dict[str, object]:
    event = engine.trigger_manual_event()
    return {"status": "ok", "event": event.model_dump(), "state": engine.snapshot(language=language)}


@app.post("/api/agents/{agent_id}/talk")
def talk_to_agent(agent_id: str, payload: TalkRequest) -> dict[str, object]:
    if agent_id not in engine.agents:
        raise HTTPException(status_code=404, detail="Agent not found")
    reply = engine.talk_to_agent(agent_id=agent_id, user_message=payload.message, language=payload.language)
    return {"status": "ok", "reply": reply.model_dump(), "state": engine.snapshot(language=payload.language)}


@app.post("/api/interactions/team-question")
def ask_team_question(payload: TeamQuestionRequest) -> dict[str, object]:
    conversation = engine.ask_team_question(question=payload.question, language=payload.language)
    return {
        "status": "ok",
        "conversation": conversation.model_dump(),
        "state": engine.snapshot(language=payload.language),
    }


@app.post("/api/interactions/ideas")
def inject_idea(payload: IdeaInjectRequest) -> dict[str, object]:
    idea = engine.inject_idea(payload.idea, source="user")
    return {"status": "ok", "idea": idea, "state": engine.snapshot(language=payload.language)}


@app.post("/api/interactions/meeting")
def start_meeting(payload: MeetingRequest) -> dict[str, object]:
    conversation = engine.start_meeting(topic=payload.topic, language=payload.language)
    return {
        "status": "ok",
        "conversation": conversation.model_dump(),
        "state": engine.snapshot(language=payload.language),
    }


@app.post("/api/interactions/coffee-chat")
def coffee_chat(language: Literal["en", "fr"] = "en") -> dict[str, object]:
    conversation = engine.start_coffee_chat(language=language)
    return {
        "status": "ok",
        "conversation": conversation.model_dump(),
        "state": engine.snapshot(language=language),
    }


@app.post("/api/interactions/improve-project")
def improve_project(payload: ImproveProjectRequest) -> dict[str, object]:
    result = engine.improve_current_project(brief=payload.brief, language=payload.language)
    return {"status": "ok", "result": result, "state": engine.snapshot(language=payload.language)}


@app.post("/api/organization/mission")
def launch_mission(payload: MissionRequest) -> dict[str, object]:
    plan = engine.launch_mission(goal=payload.goal, language=payload.language)
    return {"status": "ok", "plan": plan.model_dump(), "state": engine.snapshot(language=payload.language)}


@app.get("/api/story/share")
def get_share_text(language: Literal["en", "fr"] = "en") -> dict[str, object]:
    return {"status": "ok", "text": engine.story_share_text(language=language)}


@app.post("/api/agents/hire")
def hire_agent(payload: HireRequest) -> dict[str, object]:
    hired = engine.hire_agent(name=payload.name, role=payload.role)
    return {"status": "ok", "agent": hired.model_dump(), "state": engine.snapshot()}


@app.delete("/api/agents/{agent_id}")
def remove_agent(agent_id: str) -> dict[str, object]:
    if agent_id not in engine.agents:
        raise HTTPException(status_code=404, detail="Agent not found")
    engine.remove_agent(agent_id)
    return {"status": "ok", "state": engine.snapshot()}
