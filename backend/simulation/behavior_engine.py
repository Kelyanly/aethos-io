from __future__ import annotations

import random
from dataclasses import dataclass

from agents.models import AgentProfile


@dataclass(frozen=True)
class ScheduleEntry:
    hour: int
    minute: int
    task: str

    @property
    def minutes(self) -> int:
        return self.hour * 60 + self.minute


DEFAULT_DAILY_SCHEDULE = [
    ScheduleEntry(hour=8, minute=0, task="arrive"),
    ScheduleEntry(hour=8, minute=30, task="work_desk"),
    ScheduleEntry(hour=10, minute=30, task="coffee_break"),
    ScheduleEntry(hour=11, minute=0, task="work_desk"),
    ScheduleEntry(hour=13, minute=0, task="lunch"),
    ScheduleEntry(hour=14, minute=0, task="meeting"),
    ScheduleEntry(hour=16, minute=0, task="idea_wall"),
    ScheduleEntry(hour=18, minute=0, task="leave"),
]


ROLE_TASK_HINTS = {
    "AI Engineer": "prototype the next technical increment",
    "Product Manager": "align scope and roadmap",
    "Designer": "refine interaction clarity",
    "Data Scientist": "evaluate quality signals",
    "Marketing Lead": "shape launch narrative",
    "Legal Advisor": "review compliance risks",
    "Sales Representative": "test market demand",
    "DevOps Engineer": "stabilize infrastructure",
    "Research Scientist": "explore new hypotheses",
    "Community Manager": "synthesize user feedback",
    "System Observer": "summarize office activity",
    "Experimental Agent": "propose unusual ideas",
    "Security Engineer": "harden system security controls",
    "AI Researcher": "test new model ideas",
    "Business Analyst": "assess business impact scenarios",
    "QA Engineer": "validate quality and edge cases",
}


class BehaviorEngine:
    def __init__(self) -> None:
        self.schedule = DEFAULT_DAILY_SCHEDULE

    def current_schedule_task(self, current_minute: int) -> str:
        active = self.schedule[0].task
        for entry in self.schedule:
            if current_minute >= entry.minutes:
                active = entry.task
        return active

    def task_label(self, agent: AgentProfile, current_minute: int, phase: str) -> str:
        schedule_task = self.current_schedule_task(current_minute)
        role_hint = ROLE_TASK_HINTS.get(agent.role, "support team execution")
        if schedule_task == "arrive":
            return "arriving and syncing with the team"
        if schedule_task == "work_desk":
            return role_hint
        if schedule_task == "coffee_break":
            return "coffee break and informal conversation"
        if schedule_task == "lunch":
            return "lunch break and casual check-in"
        if schedule_task == "meeting":
            return "cross-team meeting discussion"
        if schedule_task == "idea_wall":
            return "reviewing and posting project ideas"
        if schedule_task == "leave":
            return "wrapping up and planning tomorrow"
        if phase == "leave":
            return "wrapping up and planning tomorrow"
        return role_hint

    def generate_thought(
        self,
        agent: AgentProfile,
        current_task: str,
        project_name: str,
        phase: str,
        rng: random.Random,
    ) -> str:
        stems = [
            f"I should {current_task} with one concrete next step.",
            f"{project_name} needs clearer execution around {current_task}.",
            f"I want to keep {current_task} measurable before the next handoff.",
            f"If we improve {current_task}, today's progress on {project_name} will be stronger.",
        ]
        phase_tail = {
            "arrive": "Start simple and build momentum.",
            "work": "Focus over speed.",
            "lunch": "Capture the idea before it gets lost.",
            "meeting": "Align decisions before adding scope.",
            "discussion": "Converge on one decision and ship.",
            "leave": "Leave a clear note for tomorrow.",
        }.get(phase, "Keep the iteration loop short.")
        return f"{rng.choice(stems)} {phase_tail}"

    def choose_attention_target(
        self,
        agent: AgentProfile,
        current_task: str,
        project_name: str,
        phase: str,
        rng: random.Random,
    ) -> str:
        needs = agent.needs
        if needs.get("coffee", 0.5) < 0.28:
            return "grab coffee and reset"
        if needs.get("social", 0.5) < 0.24:
            return "find a teammate for a quick sync"
        if needs.get("focus", 0.5) < 0.22:
            return "clarify the next small milestone"
        if phase == "meeting":
            return "align decisions in the meeting room"
        if phase == "discussion":
            return "challenge one assumption before shipping"

        role_hint = ROLE_TASK_HINTS.get(agent.role, "improve team execution")
        alternatives = [
            current_task,
            role_hint,
            f"improve {project_name} with one measurable step",
            f"reduce friction around {project_name}",
        ]
        return rng.choice(alternatives)
