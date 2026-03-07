from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class ScenarioTurn:
    agent: str
    intent: str
    message_en: str
    message_fr: str


@dataclass(frozen=True)
class ScenarioPattern:
    scenario_id: str
    scenario: str
    context: str
    topic: str
    participants: tuple[str, ...]
    phase_tags: tuple[str, ...]
    goals: tuple[str, ...]
    triggers: tuple[str, ...]
    tones: tuple[str, ...]
    turns: tuple[ScenarioTurn, ...]


class ConversationDataset:
    def __init__(self, payload: dict[str, Any]) -> None:
        self.agent_personalities: dict[str, dict[str, Any]] = {
            key: value
            for key, value in (payload.get("agent_personalities") or {}).items()
            if isinstance(value, dict)
        }
        self.agent_styles: dict[str, list[str]] = {
            key: [str(item) for item in value]
            for key, value in (payload.get("agent_styles") or {}).items()
            if isinstance(value, list)
        }
        for agent_name, personality in self.agent_personalities.items():
            style = personality.get("style")
            if style:
                self.agent_styles.setdefault(agent_name, [])
                style_value = str(style)
                if style_value not in self.agent_styles[agent_name]:
                    self.agent_styles[agent_name].append(style_value)
        self.topics: list[str] = [str(item) for item in (payload.get("topics") or [])]
        self.scenarios: list[ScenarioPattern] = []
        for index, item in enumerate(payload.get("scenarios") or []):
            raw_turns = item.get("conversation") or item.get("turns") or []
            turns = tuple(
                ScenarioTurn(
                    agent=str(turn.get("agent", "")),
                    intent=str(turn.get("intent", "proposal")),
                    message_en=str(
                        turn.get("message_en")
                        or turn.get("message")
                        or turn.get("text")
                        or ""
                    ),
                    message_fr=str(
                        turn.get("message_fr")
                        or turn.get("message")
                        or turn.get("text")
                        or ""
                    ),
                )
                for turn in raw_turns
            )
            self.scenarios.append(
                ScenarioPattern(
                    scenario_id=str(item.get("scenario_id", f"scenario_{index + 1}")),
                    scenario=str(item.get("scenario", item.get("scenario_id", "generic"))),
                    context=str(item.get("context", "")),
                    topic=str(item.get("topic", "")),
                    participants=tuple(str(name) for name in item.get("participants", [])),
                    phase_tags=tuple(str(tag) for tag in item.get("phase_tags", [])),
                    goals=tuple(
                        str(goal)
                        for goal in (
                            item.get("goals")
                            or ([item.get("goal")] if item.get("goal") else [])
                        )
                    ),
                    triggers=tuple(str(trigger) for trigger in item.get("triggers", [])),
                    tones=tuple(str(tone) for tone in item.get("tones", [])),
                    turns=turns,
                )
            )

    @classmethod
    def load_default(cls) -> "ConversationDataset":
        base_dir = Path(__file__).resolve().parents[1]
        candidate_paths = [
            base_dir / "data" / "conversation_dataset.json",
            base_dir / "datasets" / "agent_conversations.json",
        ]
        dataset_path = next((path for path in candidate_paths if path.exists()), None)
        if dataset_path is None:
            raise FileNotFoundError("conversation dataset file not found")
        with dataset_path.open("r", encoding="utf-8") as file:
            payload = json.load(file)
        return cls(payload)

    def sample_topic(self, rng, fallback_topics: list[str]) -> str:
        pool = self.topics or fallback_topics
        return rng.choice(pool) if pool else "project execution"

    def pick_scenario(
        self,
        *,
        rng,
        phase: str,
        participants: list[str],
        topic: str | None = None,
    ) -> ScenarioPattern | None:
        lowered = {name.lower() for name in participants}
        topic_lower = (topic or "").strip().lower()
        phase_filtered = [
            scenario
            for scenario in self.scenarios
            if not scenario.phase_tags or phase in scenario.phase_tags
        ]
        if not phase_filtered:
            phase_filtered = self.scenarios
        if not phase_filtered:
            return None
        scored: list[tuple[int, ScenarioPattern]] = []
        for scenario in phase_filtered:
            overlap = sum(1 for turn in scenario.turns if turn.agent.lower() in lowered)
            participant_overlap = sum(1 for name in scenario.participants if name.lower() in lowered)
            topic_match = 1 if topic_lower and topic_lower in scenario.topic.lower() else 0
            scored.append(((overlap * 3) + (participant_overlap * 2) + topic_match, scenario))
        scored.sort(key=lambda item: item[0], reverse=True)
        top_band = [item[1] for item in scored[: max(1, min(6, len(scored)))]]
        return rng.choice(top_band)

    def line_for(
        self,
        *,
        scenario: ScenarioPattern | None,
        agent_name: str,
        intent: str,
        topic: str,
        language: str,
        rng,
    ) -> str | None:
        if scenario is None:
            return None
        candidates: list[ScenarioTurn] = []
        for turn in scenario.turns:
            if turn.intent != intent and intent not in {"proposal", "followup"}:
                continue
            if turn.agent.lower() == agent_name.lower():
                candidates.append(turn)
        if not candidates:
            for turn in scenario.turns:
                if turn.intent == intent:
                    candidates.append(turn)
        if not candidates:
            candidates = list(scenario.turns)
        if not candidates:
            return None
        picked = rng.choice(candidates)
        message = picked.message_fr if language == "fr" else picked.message_en
        if not message:
            message = picked.message_en or picked.message_fr
        return message.replace("{topic}", topic)

    def estimated_variant_count(self) -> int:
        turns = sum(max(1, len(scenario.turns)) for scenario in self.scenarios)
        topics = max(1, len(self.topics))
        return turns * topics

    def style_for(self, agent_name: str) -> str | None:
        styles = self.agent_styles.get(agent_name) or self.agent_styles.get(agent_name.lower())
        if not styles:
            return None
        return styles[0]
