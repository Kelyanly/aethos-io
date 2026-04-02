from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from agents.models import AgentProfile
from orchestration.models import MissionPlan, MissionTask


ROLE_PREFERENCE_ORDER = [
    "Product Manager",
    "AI Engineer",
    "Developer",
    "Designer",
    "Service Designer",
    "Data Scientist",
    "Marketing Lead",
    "Legal Advisor",
    "DevOps Engineer",
]


class TeamOrchestrator:
    def _pick_owner(self, role: str, agents: list[AgentProfile]) -> AgentProfile | None:
        for agent in agents:
            if agent.role == role:
                return agent
        return None

    def _fallback_owner(self, agents: list[AgentProfile], used: set[str]) -> AgentProfile | None:
        for role in ROLE_PREFERENCE_ORDER:
            for agent in agents:
                if agent.role == role and agent.id not in used:
                    return agent
        for agent in agents:
            if agent.id not in used:
                return agent
        return agents[0] if agents else None

    def create_plan(self, *, goal: str, agents: list[AgentProfile], language: str) -> MissionPlan:
        mission_id = f"msn_{uuid4().hex[:10]}"
        safe_goal = goal.strip() or "Advance the active office project"
        lower_goal = safe_goal.lower()
        tasks: list[MissionTask] = []
        used_owners: set[str] = set()

        def assign_task(
            task_id: str,
            title: str,
            preferred_role: str,
            rationale: str,
            depends_on: list[str] | None = None,
        ) -> None:
            owner = self._pick_owner(preferred_role, agents)
            if owner is None or owner.id in used_owners:
                owner = self._fallback_owner(agents, used_owners)
            if owner is None:
                return
            used_owners.add(owner.id)
            tasks.append(
                MissionTask(
                    id=task_id,
                    title=title,
                    owner_agent_id=owner.id,
                    owner_agent_name=owner.name,
                    owner_role=owner.role,
                    depends_on=depends_on or [],
                    rationale=rationale,
                )
            )

        assign_task(
            task_id="scope",
            title=f"Define mission scope for: {safe_goal}",
            preferred_role="Product Manager",
            rationale="A single scoped target prevents diffuse execution.",
        )
        assign_task(
            task_id="service-design",
            title="Define the end-to-end service experience and support flow",
            preferred_role="Service Designer",
            rationale="Ensure the product works cohesively as a service across all touchpoints.",
            depends_on=["scope"],
        )
        assign_task(
            task_id="tech",
            title="Design the technical implementation path",
            preferred_role="AI Engineer",
            rationale="Translate mission intent into a concrete technical increment.",
            depends_on=["scope", "service-design"],
        )
        if any(keyword in lower_goal for keyword in ["build", "develop", "implementation", "feature", "code"]):
            assign_task(
                task_id="implementation",
                title="Prepare the implementation and development plan",
                preferred_role="Developer",
                rationale="Convert technical design into concrete development tasks and execution readiness.",
                depends_on=["tech"],
            )
        assign_task(
            task_id="ux",
            title="Draft the interaction and user-flow proposal",
            preferred_role="Designer",
            rationale="Ensure the solution remains understandable and usable.",
            depends_on=["scope", "service-design"],
        )
        assign_task(
            task_id="validation",
            title="Define validation metrics and test checks",
            preferred_role="Data Scientist",
            rationale="Measure quality and reduce subjective decision-making.",
            depends_on=["tech"],
        )

        if "launch" in lower_goal or "user" in lower_goal or "adoption" in lower_goal:
            assign_task(
                task_id="go-to-market",
                title="Prepare launch narrative and communication angle",
                preferred_role="Marketing Lead",
                rationale="Align value messaging before exposure to users.",
                depends_on=["ux"],
            )

        director_summary = (
            f"Mission accepted: {safe_goal}. We will execute through scoped planning, "
            "service design, specialist task assignment, and short feedback loops."
            if language == "en"
            else f"Mission acceptée : {safe_goal}. Exécution via scope clair, conception de service, spécialisation et itérations courtes."
        )
        planner_outline = (
            "Plan flow: scope → service design → technical path + UX → validation → launch framing."
            if language == "en"
            else "Flux du plan : scope → conception de service → technique + UX → validation → cadrage lancement."
        )

        return MissionPlan(
            mission_id=mission_id,
            goal=safe_goal,
            language=language,
            director_summary=director_summary,
            planner_outline=planner_outline,
            tasks=tasks,
            created_iso=datetime.now(timezone.utc).isoformat(),
        )
