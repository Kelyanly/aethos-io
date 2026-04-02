from __future__ import annotations

import json
import random
import re
from collections import defaultdict, deque
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from uuid import uuid4

from agents.models import AgentProfile, ChatMessage, Conversation, Mood
from agents.registry import default_agents
from events.generator import OfficeEvent, generate_event
from llm.ollama_client import OllamaClient
from memory.store import MemoryStore
from orchestration.core import TeamOrchestrator
from orchestration.models import MissionPlan
from simulation.behavior_engine import BehaviorEngine
from simulation.conversation_dataset import ConversationDataset, ScenarioPattern
from simulation.time_engine import TimeEngine

OFFICE_MAP_WIDTH = 40
OFFICE_MAP_HEIGHT = 22

OFFICE_ZONES: dict[str, tuple[int, int]] = {
    "engineering_desk": (7, 4),
    "product_board": (18, 4),
    "designer_corner": (32, 4),
    "meeting_room": (7, 11),
    "coffee_kitchen": (31, 11),
    "lounge_area": (36, 11),
    "data_lab": (7, 18),
    "server_rack": (19, 18),
    "marketing_desk": (32, 18),
    "idea_wall": (19, 11),
}

ZONE_CAPACITY: dict[str, int] = {
    "engineering_desk": 4,
    "product_board": 3,
    "designer_corner": 3,
    "meeting_room": 20,
    "coffee_kitchen": 4,
    "lounge_area": 4,
    "data_lab": 4,
    "server_rack": 3,
    "marketing_desk": 3,
    "idea_wall": 3,
}

SPAWN_OFFSETS: list[tuple[int, int]] = [
    (0, 0),
    (-1, 0),
    (1, 0),
    (0, -1),
    (0, 1),
    (-1, -1),
    (1, 1),
    (-1, 1),
    (1, -1),
    (-2, 0),
    (2, 0),
    (0, -2),
    (0, 2),
]

ROLE_DEFAULT_ZONE = {
    "AI Engineer": "engineering_desk",
    "DevOps Engineer": "server_rack",
    "Data Scientist": "data_lab",
    "Product Manager": "product_board",
    "Designer": "designer_corner",
    "Marketing Lead": "marketing_desk",
    "Sales Representative": "marketing_desk",
    "Legal Advisor": "meeting_room",
    "Research Scientist": "data_lab",
    "Community Manager": "lounge_area",
    "System Observer": "server_rack",
    "Experimental Agent": "lounge_area",
    "Security Engineer": "server_rack",
    "AI Researcher": "data_lab",
    "Business Analyst": "product_board",
    "QA Engineer": "engineering_desk",
}

ROLE_PERSONALITY_VECTORS: dict[str, dict[str, float]] = {
    "AI Engineer": {"curiosity": 0.74, "collaboration": 0.58, "focus": 0.85, "creativity": 0.52},
    "Product Manager": {"curiosity": 0.63, "collaboration": 0.86, "focus": 0.76, "creativity": 0.62},
    "Designer": {"curiosity": 0.72, "collaboration": 0.78, "focus": 0.63, "creativity": 0.9},
    "Data Scientist": {"curiosity": 0.79, "collaboration": 0.64, "focus": 0.8, "creativity": 0.58},
    "Marketing Lead": {"curiosity": 0.68, "collaboration": 0.84, "focus": 0.57, "creativity": 0.86},
    "Legal Advisor": {"curiosity": 0.55, "collaboration": 0.61, "focus": 0.82, "creativity": 0.35},
    "Sales Representative": {"curiosity": 0.59, "collaboration": 0.8, "focus": 0.66, "creativity": 0.62},
    "Research Scientist": {"curiosity": 0.9, "collaboration": 0.67, "focus": 0.76, "creativity": 0.77},
    "DevOps Engineer": {"curiosity": 0.54, "collaboration": 0.6, "focus": 0.88, "creativity": 0.4},
    "Community Manager": {"curiosity": 0.66, "collaboration": 0.9, "focus": 0.56, "creativity": 0.72},
    "System Observer": {"curiosity": 0.51, "collaboration": 0.5, "focus": 0.9, "creativity": 0.28},
    "Experimental Agent": {"curiosity": 0.95, "collaboration": 0.69, "focus": 0.4, "creativity": 0.98},
    "Security Engineer": {"curiosity": 0.56, "collaboration": 0.57, "focus": 0.88, "creativity": 0.34},
    "AI Researcher": {"curiosity": 0.91, "collaboration": 0.62, "focus": 0.74, "creativity": 0.82},
    "Business Analyst": {"curiosity": 0.64, "collaboration": 0.71, "focus": 0.73, "creativity": 0.49},
    "QA Engineer": {"curiosity": 0.58, "collaboration": 0.66, "focus": 0.86, "creativity": 0.41},
}

TOPIC_POOL = [
    "AI model improvements",
    "roadmap priorities",
    "user feedback synthesis",
    "technical bugs",
    "design consistency",
    "office culture and humor",
    "new project proposals",
    "legal and compliance considerations",
]

PROJECT_POOL = [
    "Agent Collaboration Dashboard",
    "Autonomous Debug Assistant",
    "AI Knowledge Graph",
    "Daily Insight Composer",
    "Context-Aware Office Summaries",
]

ZONE_DESCRIPTIONS = {
    "engineering_desk": "Core implementation zone for AI pipelines and debugging.",
    "product_board": "Roadmap and sprint planning area.",
    "designer_corner": "UI/UX concept and prototype corner.",
    "meeting_room": "Formal collaboration and decision room.",
    "coffee_kitchen": "Informal office coffee chat zone.",
    "lounge_area": "Low-pressure social and reflection area.",
    "data_lab": "Data analysis and experiment validation station.",
    "server_rack": "Infrastructure and reliability operations area.",
    "marketing_desk": "Narrative and launch strategy desk.",
    "idea_wall": "Shared wall for product concepts and sticky notes.",
}

DEFAULT_IDEA_SEEDS = [
    "Build an AI research assistant",
    "Create a collaboration observatory",
    "Improve memory-aware dialogue quality",
]

MEETING_TOPICS = [
    "Product roadmap",
    "AI research",
    "Marketing launch",
    "User feedback",
]

STORY_STAGES = [
    ("idea", "echo", "Proposed the core idea", "A proposé l'idée centrale"),
    ("product_definition", "atlas", "Defined the product scope", "A défini le scope produit"),
    ("ux_design", "lyra", "Outlined the interface direction", "A structuré la direction UX"),
    ("marketing_strategy", "vega", "Sketched the launch narrative", "A esquissé la stratégie de lancement"),
    ("ethics_review", "sol", "Raised ethical constraints and guardrails", "A soulevé les contraintes éthiques"),
    ("prototype_iteration", "nova", "Planned the first prototype iteration", "A planifié la première itération"),
]

PHASE_TO_ZONE = {
    "arrive": None,
    "work": None,
    "lunch": None,
    "meeting": "meeting_room",
    "discussion": None,
    "leave": None,
}

MAX_DISCUSSION_AGENTS = 3
SPEAKING_PROBABILITY = 0.55
RECENT_UTTERANCE_WINDOW = 180
AGENT_UTTERANCE_WINDOW = 24
MAX_DIALOGUE_CHARS = 120
MAX_BUBBLE_DIALOGUE_CHARS = 52
ATLAS_HUDDLE_INTERVAL_SECONDS = 180
ATLAS_HUDDLE_DURATION_SECONDS = 10
AUTO_CONVERSATION_MIN_INTERVAL_SECONDS = 8
AUTO_CONVERSATION_MAX_INTERVAL_SECONDS = 12
AUTO_EVENT_INTERVAL_SECONDS = 30
PHASE_RELOCATION_CHANCE = 0.06
PHASE_RANDOM_ZONE_CHANCE = 0.1
MISSION_PROGRESS_STEP_SECONDS = 20
MISSION_REVIEW_WINDOW_SECONDS = 10

ROLE_WORD_BANK_EN: dict[str, dict[str, list[str]]] = {
    "AI Engineer": {
        "verbs": ["prototype", "debug", "benchmark", "stabilize"],
        "objects": ["retrieval flow", "inference path", "memory loop", "ranking step"],
    },
    "Product Manager": {
        "verbs": ["prioritize", "scope", "sequence", "clarify"],
        "objects": ["milestone", "MVP", "decision", "release focus"],
    },
    "Designer": {
        "verbs": ["simplify", "visualize", "refine", "reduce friction in"],
        "objects": ["onboarding", "dashboard flow", "interaction model", "screen hierarchy"],
    },
    "Data Scientist": {
        "verbs": ["validate", "measure", "compare", "inspect"],
        "objects": ["quality signal", "sample set", "evaluation metric", "error pattern"],
    },
    "Marketing Lead": {
        "verbs": ["position", "frame", "publish", "amplify"],
        "objects": ["story", "launch narrative", "campaign angle", "value proposition"],
    },
    "Security Engineer": {
        "verbs": ["harden", "audit", "patch", "stress-test"],
        "objects": ["security policy", "access flow", "auth boundary", "incident path"],
    },
    "AI Researcher": {
        "verbs": ["explore", "test", "probe", "compare"],
        "objects": ["research direction", "prompting strategy", "model behavior", "experiment design"],
    },
    "Business Analyst": {
        "verbs": ["estimate", "model", "prioritize", "map"],
        "objects": ["ROI scenario", "adoption risk", "market signal", "business outcome"],
    },
    "QA Engineer": {
        "verbs": ["verify", "reproduce", "test", "validate"],
        "objects": ["edge case", "release candidate", "regression path", "quality gate"],
    },
}

HUMAN_FILLERS_EN = [
    "Honestly,",
    "Quick thought:",
    "Good point.",
    "Hmm,",
    "I hear you.",
    "Small idea:",
]
QUESTION_OPENERS_EN = [
    "Can you clarify",
    "Would it help if we",
    "Are we sure about",
    "What if we simplify",
    "Do you think we should revisit",
]
ANSWER_OPENERS_EN = [
    "Yeah, I think so.",
    "I'd answer yes, with one caveat.",
    "Mostly yes, but we should keep scope tight.",
    "I think so, and we can verify quickly.",
]


@dataclass
class TickResult:
    triggered_event: OfficeEvent | None
    triggered_conversation: Conversation | None


class SimulationEngine:
    def __init__(self) -> None:
        self.rng = random.Random(datetime.now(timezone.utc).date().toordinal())
        self.time_engine = TimeEngine()
        self.agents: dict[str, AgentProfile] = {agent.id: agent for agent in default_agents()}
        self.agent_positions: dict[str, tuple[int, int]] = {}
        self.events: list[OfficeEvent] = []
        self.conversations: list[Conversation] = []
        self.projects: list[str] = ["Aethos_io Office Simulation"]
        self.idea_wall: list[dict[str, str]] = []
        self.dynamic_topics: list[str] = []
        self.current_project: str = "AI Research Assistant"
        self.project_evolution: list[dict[str, object]] = []
        self.lab_projects: list[dict[str, object]] = []
        self.day_counter = 1
        self.behavior_engine = BehaviorEngine()
        self.thought_cooldowns: dict[str, int] = {}
        self.recent_utterances: deque[str] = deque(maxlen=RECENT_UTTERANCE_WINDOW)
        self.agent_recent_utterances: dict[str, deque[str]] = defaultdict(
            lambda: deque(maxlen=AGENT_UTTERANCE_WINDOW)
        )
        self.last_atlas_huddle_at: datetime | None = None
        self.atlas_huddle_until: datetime | None = None
        self.next_conversation_due_at: datetime = datetime.now(timezone.utc)
        self.next_event_due_at: datetime = datetime.now(timezone.utc)
        self.team_orchestrator = TeamOrchestrator()
        self.latest_mission: MissionPlan | None = None
        self.conversation_dataset: ConversationDataset | None = None
        self.llm = OllamaClient()
        db_path = Path(__file__).resolve().parents[1] / "data" / "aethos_memory.db"
        self.memory_store = MemoryStore(db_path)
        self._load_conversation_dataset()
        self._place_agents_initially()
        self._initialize_thought_cooldowns()
        self._initialize_agent_layers()
        for seed in DEFAULT_IDEA_SEEDS:
            self.inject_idea(seed, source="system")
        self._bootstrap_story()
        self._start_conversation(
            phase=self.time_engine.current_phase(),
            language="en",
            forced_topic="Daily office sync",
        )
        self._schedule_next_conversation(datetime.now(timezone.utc))
        self._schedule_next_event(datetime.now(timezone.utc))

    def _place_agents_initially(self) -> None:
        occupied_tiles: set[tuple[int, int]] = set()
        zone_counts = {zone: 0 for zone in OFFICE_ZONES}
        for agent in self.agents.values():
            zone = ROLE_DEFAULT_ZONE.get(agent.role, "lounge_area")
            self._set_agent_zone(
                agent,
                zone,
                occupied_tiles=occupied_tiles,
                zone_counts=zone_counts,
            )

    def _initialize_thought_cooldowns(self) -> None:
        for agent_id in self.agents.keys():
            self.thought_cooldowns[agent_id] = self.rng.randint(5, 10)

    def _load_conversation_dataset(self) -> None:
        try:
            self.conversation_dataset = ConversationDataset.load_default()
        except Exception:
            # Keep simulation running even if dataset file is missing/corrupt.
            self.conversation_dataset = None
            return

        for agent in self.agents.values():
            # Dataset-provided style is appended to preserve existing role style hints.
            style_hint = self.conversation_dataset.style_for(agent.name)
            if not style_hint:
                continue
            normalized_hint = style_hint.strip().lower()
            if normalized_hint and normalized_hint not in agent.conversation_style.lower():
                agent.conversation_style = f"{agent.conversation_style}; {style_hint}"

    @staticmethod
    def _clamp_need(value: float) -> float:
        return max(0.0, min(1.0, value))

    def _initialize_agent_layers(self) -> None:
        for agent in self.agents.values():
            agent.home_zone = ROLE_DEFAULT_ZONE.get(agent.role, "lounge_area")
            agent.project_focus = self.current_project
            if not agent.personality_vector:
                agent.personality_vector = ROLE_PERSONALITY_VECTORS.get(
                    agent.role,
                    {"curiosity": 0.6, "collaboration": 0.6, "focus": 0.6, "creativity": 0.6},
                ).copy()
            if not agent.needs:
                agent.needs = {
                    "energy": 0.85,
                    "focus": 0.7,
                    "social": 0.6,
                    "coffee": 0.55,
                }
            for need_name, baseline in list(agent.needs.items()):
                jitter = self.rng.uniform(-0.08, 0.08)
                agent.needs[need_name] = self._clamp_need(baseline + jitter)
            agent.attention_timer = self.rng.randint(20, 60)
            agent.attention_priority = round(self.rng.uniform(0.45, 0.85), 2)
            agent.attention_target = self._task_for_agent(agent)
            agent.state = "idle"

    def _select_zone_with_capacity(
        self,
        preferred_zone: str,
        zone_counts: dict[str, int],
    ) -> str:
        preferred_capacity = ZONE_CAPACITY.get(preferred_zone, 4)
        if zone_counts.get(preferred_zone, 0) < preferred_capacity:
            return preferred_zone

        for zone_name, _ in sorted(zone_counts.items(), key=lambda item: item[1]):
            if zone_counts[zone_name] < ZONE_CAPACITY.get(zone_name, 4):
                return zone_name
        return preferred_zone

    def _is_tile_available(
        self,
        tile_x: int,
        tile_y: int,
        occupied_tiles: set[tuple[int, int]],
    ) -> bool:
        for existing_x, existing_y in occupied_tiles:
            if abs(existing_x - tile_x) <= 1 and abs(existing_y - tile_y) <= 1:
                return False
        return True

    def _ordered_offsets_for_agent(self, agent_id: str, zone: str) -> list[tuple[int, int]]:
        if not SPAWN_OFFSETS:
            return [(0, 0)]
        pivot = sum(ord(ch) for ch in f"{zone}:{agent_id}") % len(SPAWN_OFFSETS)
        return [*SPAWN_OFFSETS[pivot:], *SPAWN_OFFSETS[:pivot]]

    def _set_agent_zone(
        self,
        agent: AgentProfile,
        zone: str,
        *,
        occupied_tiles: set[tuple[int, int]] | None = None,
        zone_counts: dict[str, int] | None = None,
    ) -> None:
        occupied = occupied_tiles if occupied_tiles is not None else set(self.agent_positions.values())
        counts = (
            zone_counts
            if zone_counts is not None
            else {zone_name: 0 for zone_name in OFFICE_ZONES}
        )
        if zone_counts is None:
            for member in self.agents.values():
                counts[member.location] = counts.get(member.location, 0) + 1
            current_zone = self.agents.get(agent.id).location if agent.id in self.agents else None
            if current_zone in counts:
                counts[current_zone] = max(0, counts[current_zone] - 1)

        selected_zone = self._select_zone_with_capacity(zone, counts)
        current_tile = self.agent_positions.get(agent.id)
        if (
            agent.location == selected_zone
            and current_tile is not None
            and current_tile not in occupied
        ):
            occupied.add(current_tile)
            counts[selected_zone] = counts.get(selected_zone, 0) + 1
            self.agent_positions[agent.id] = current_tile
            return

        base_x, base_y = OFFICE_ZONES[selected_zone]
        offsets = self._ordered_offsets_for_agent(agent.id, selected_zone)
        chosen_tile: tuple[int, int] | None = None
        for offset_x, offset_y in offsets:
            tile_x = max(1, min(OFFICE_MAP_WIDTH - 2, base_x + offset_x))
            tile_y = max(1, min(OFFICE_MAP_HEIGHT - 2, base_y + offset_y))
            if self._is_tile_available(tile_x, tile_y, occupied):
                chosen_tile = (tile_x, tile_y)
                break

        if chosen_tile is None:
            fallback_x = max(1, min(OFFICE_MAP_WIDTH - 2, base_x + self.rng.choice([-1, 0, 1])))
            fallback_y = max(1, min(OFFICE_MAP_HEIGHT - 2, base_y + self.rng.choice([-1, 0, 1])))
            chosen_tile = (fallback_x, fallback_y)

        occupied.add(chosen_tile)
        counts[selected_zone] = counts.get(selected_zone, 0) + 1
        agent.location = selected_zone
        self.agent_positions[agent.id] = chosen_tile

    def _phase_relocation(self, phase: str, force: bool = False) -> None:
        forced_zone = PHASE_TO_ZONE[phase]
        target_zones: dict[str, str] = {}
        for agent in self.agents.values():
            home_zone = ROLE_DEFAULT_ZONE.get(agent.role, "lounge_area")
            if forced_zone is not None:
                target_zones[agent.id] = forced_zone
                continue

            if force or self.rng.random() < PHASE_RELOCATION_CHANCE:
                if self.rng.random() < (1.0 - PHASE_RANDOM_ZONE_CHANCE):
                    target_zones[agent.id] = home_zone
                else:
                    target_zones[agent.id] = self.rng.choice(list(OFFICE_ZONES.keys()))
            else:
                target_zones[agent.id] = agent.location or home_zone

        occupied_tiles: set[tuple[int, int]] = set()
        zone_counts = {zone: 0 for zone in OFFICE_ZONES}
        for agent in self.agents.values():
            desired_zone = target_zones.get(agent.id, ROLE_DEFAULT_ZONE.get(agent.role, "lounge_area"))
            self._set_agent_zone(
                agent,
                desired_zone,
                occupied_tiles=occupied_tiles,
                zone_counts=zone_counts,
            )

    def _update_agent_moods(self, phase: str) -> None:
        for agent in self.agents.values():
            if phase == "lunch":
                agent.mood = Mood.RELAXED
                agent.energy = min(100, agent.energy + 8)
            elif phase in {"meeting", "discussion"}:
                agent.mood = Mood.ENERGETIC if self.rng.random() > 0.3 else Mood.FOCUSED
                agent.energy = max(20, agent.energy - 4)
            elif phase == "leave":
                agent.mood = Mood.TIRED
                agent.energy = max(10, agent.energy - 6)
            else:
                agent.mood = Mood.FOCUSED
                agent.energy = max(25, agent.energy - 2)

    def _update_needs_and_attention(self, minutes: int, phase: str) -> None:
        minute_factor = max(1.0, minutes / 10.0)
        for agent in self.agents.values():
            needs = agent.needs
            personality = agent.personality_vector

            energy_drain = 0.01 + (1.0 - personality.get("focus", 0.6)) * 0.004
            focus_drain = 0.012 - personality.get("focus", 0.6) * 0.004
            social_drain = 0.011 - personality.get("collaboration", 0.6) * 0.003
            coffee_drain = 0.014

            needs["energy"] = self._clamp_need(needs.get("energy", 0.8) - (energy_drain * minute_factor))
            needs["focus"] = self._clamp_need(needs.get("focus", 0.7) - (focus_drain * minute_factor))
            needs["social"] = self._clamp_need(needs.get("social", 0.6) - (social_drain * minute_factor))
            needs["coffee"] = self._clamp_need(needs.get("coffee", 0.55) - (coffee_drain * minute_factor))

            if phase == "lunch" or agent.location == "coffee_kitchen":
                needs["coffee"] = self._clamp_need(needs["coffee"] + (0.04 * minute_factor))
                needs["energy"] = self._clamp_need(needs["energy"] + (0.025 * minute_factor))
            if agent.location in {"meeting_room", "lounge_area"}:
                needs["social"] = self._clamp_need(needs["social"] + (0.03 * minute_factor))
            if agent.location in {"engineering_desk", "data_lab", "product_board", "designer_corner"}:
                needs["focus"] = self._clamp_need(needs["focus"] + (0.02 * minute_factor))

            agent.attention_timer = max(0, agent.attention_timer - minutes)
            if agent.attention_timer <= 0:
                current_task = self._task_for_agent(agent)
                next_target = self.behavior_engine.choose_attention_target(
                    agent=agent,
                    current_task=current_task,
                    project_name=self.current_project,
                    phase=phase,
                    rng=self.rng,
                )
                agent.attention_target = next_target
                agent.attention_timer = self.rng.randint(20, 60)
                agent.attention_priority = round(self.rng.uniform(0.4, 0.95), 2)

            if needs["coffee"] < 0.25 and phase != "leave":
                agent.attention_target = "find coffee and reset"
                agent.attention_priority = 0.9
                self._set_agent_zone(agent, "coffee_kitchen")
            elif needs["social"] < 0.2 and phase in {"work", "discussion"}:
                agent.attention_target = "start a quick sync with a teammate"
                agent.attention_priority = 0.78
            elif needs["focus"] < 0.2:
                agent.attention_target = "refocus on one small milestone"
                agent.attention_priority = 0.75

            if phase == "leave":
                agent.state = "idle"
            elif agent.location == "meeting_room":
                agent.state = "in_meeting"
            elif agent.location == "coffee_kitchen":
                agent.state = "coffee_break"
            elif agent.attention_priority >= 0.82:
                agent.state = "thinking"
            else:
                agent.state = "working"

    def _run_thought_engine(self, elapsed_minutes: int, phase: str, language: str = "en") -> None:
        for agent in self.agents.values():
            remaining = self.thought_cooldowns.get(agent.id, self.rng.randint(5, 10))
            remaining -= elapsed_minutes
            if remaining <= 0:
                current_task = self._task_for_agent(agent)
                thought = self.behavior_engine.generate_thought(
                    agent=agent,
                    current_task=current_task,
                    project_name=self.current_project,
                    phase=phase,
                    rng=self.rng,
                )
                self._remember(agent, thought)
                if self.rng.random() < 0.18:
                    generated_idea = self._generate_idea_from_context(
                        agent=agent,
                        current_task=current_task,
                        phase=phase,
                        language=language,
                    )
                    self.inject_idea(generated_idea, source=agent.name)
                remaining = self.rng.randint(5, 10)
            self.thought_cooldowns[agent.id] = remaining

    def _remember(self, agent: AgentProfile, summary: str) -> None:
        timestamp_iso = datetime.now(timezone.utc).isoformat()
        agent.memory = [summary, *agent.memory][:8]
        self.memory_store.add_memory(agent.id, summary, timestamp_iso)
        agent.last_thought = summary

    def _add_event(self, event: OfficeEvent) -> None:
        self.events = [event, *self.events][:25]
        self.memory_store.add_event(
            event.id,
            event.event_type,
            event.title,
            event.description,
            event.timestamp_iso,
        )
        for agent in self.agents.values():
            if self.rng.random() < 0.55:
                self._remember(agent, f"{event.title}: {event.description}")

    def _nearby_pairs(self, max_distance: int = 3) -> list[tuple[AgentProfile, AgentProfile]]:
        agents = list(self.agents.values())
        pairs: list[tuple[AgentProfile, AgentProfile]] = []
        for first_index in range(len(agents)):
            for second_index in range(first_index + 1, len(agents)):
                first = agents[first_index]
                second = agents[second_index]
                first_position = self.agent_positions.get(first.id)
                second_position = self.agent_positions.get(second.id)
                if first_position is None or second_position is None:
                    continue
                distance = abs(first_position[0] - second_position[0]) + abs(first_position[1] - second_position[1])
                if distance <= max_distance:
                    pairs.append((first, second))
        return pairs

    def _pick_pair(self) -> tuple[AgentProfile, AgentProfile] | None:
        candidates = list(self.agents.values())
        if len(candidates) < 2:
            return None
        nearby_pairs = self._nearby_pairs(max_distance=3)
        if nearby_pairs and self.rng.random() < 0.7:
            return self.rng.choice(nearby_pairs)
        first = self.rng.choice(candidates)
        preferred = [relation.target_id for relation in first.relationships if relation.affinity >= 2]
        if preferred and self.rng.random() < 0.7:
            second = self.agents.get(self.rng.choice(preferred))
            if second is not None and second.id != first.id:
                return first, second
        second = self.rng.choice([agent for agent in candidates if agent.id != first.id])
        return first, second

    def _distance_between_agents(self, first_id: str, second_id: str) -> int:
        first_pos = self.agent_positions.get(first_id)
        second_pos = self.agent_positions.get(second_id)
        if first_pos is None or second_pos is None:
            return 999
        return abs(first_pos[0] - second_pos[0]) + abs(first_pos[1] - second_pos[1])

    def _select_conversation_participants(
        self,
        first: AgentProfile,
        second: AgentProfile,
    ) -> list[AgentProfile]:
        participants = [first, second]
        if len(self.agents) <= 2 or self.rng.random() > 0.45:
            return participants

        candidates = [
            agent
            for agent in self.agents.values()
            if agent.id not in {first.id, second.id}
        ]
        if not candidates:
            return participants

        nearby = [
            agent
            for agent in candidates
            if min(
                self._distance_between_agents(agent.id, first.id),
                self._distance_between_agents(agent.id, second.id),
            )
            <= 4
        ]
        pool = nearby or candidates
        participants.append(self.rng.choice(pool))
        return participants[:MAX_DISCUSSION_AGENTS]

    def _atlas_huddle_active(self, now_utc: datetime) -> bool:
        return self.atlas_huddle_until is not None and now_utc < self.atlas_huddle_until

    def _enforce_atlas_huddle(self) -> None:
        for agent in self.agents.values():
            self._set_agent_zone(agent, "meeting_room")
            agent.attention_target = "Atlas asked everyone to meet in the meeting room"
            agent.attention_priority = 0.96
            agent.state = "in_meeting"

    def _trigger_atlas_huddle(self, language: str, now_utc: datetime) -> Conversation | None:
        atlas = self.agents.get("atlas")
        if atlas is None:
            return None

        # Atlas huddle is a global coordination event: everyone converges to meeting room.
        self.last_atlas_huddle_at = now_utc
        self.atlas_huddle_until = now_utc + timedelta(seconds=ATLAS_HUDDLE_DURATION_SECONDS)
        self._enforce_atlas_huddle()

        timestamp_iso = now_utc.isoformat()
        if language == "fr":
            call_line = "Équipe, retrouvons-nous en salle de réunion maintenant."
            topic = "Appel Atlas: réunion immédiate"
            event_title = "Appel Réunion Atlas"
            event_description = "Atlas demande un rassemblement en salle de réunion pendant 10 secondes."
        else:
            call_line = "Team, let's meet in the meeting room now."
            topic = "Atlas call: immediate meeting room sync"
            event_title = "Atlas Meeting Room Call"
            event_description = "Atlas asked every agent to gather in the meeting room for 10 seconds."

        atlas_line = self._ensure_unique_line(
            agent=atlas,
            candidate=call_line,
            topic=topic,
            intent="proposal",
            language=language,
            target_name=None,
            in_turn=[],
        )
        messages: list[ChatMessage] = [
            ChatMessage(
                speaker_id=atlas.id,
                speaker_name=atlas.name,
                text=atlas_line,
                bubble_text=self._build_bubble_text(atlas_line),
                timestamp_iso=timestamp_iso,
                kind="agent",
            )
        ]

        responders = [agent for agent in self._pick_discussion_group() if agent.id != atlas.id][:2]
        dialogue_lines = [f"{atlas.name}: {messages[0].text}"]
        normalized_turn_lines = [self._normalized_utterance(messages[0].text)]
        for responder in responders:
            line = self._generate_agent_line(
                agent=responder,
                topic=topic,
                phase="meeting",
                language=language,
                intent="answer",
                dialogue_lines=dialogue_lines,
                normalized_turn_lines=normalized_turn_lines,
                target_name=atlas.name,
            )
            messages.append(
                ChatMessage(
                    speaker_id=responder.id,
                    speaker_name=responder.name,
                    text=line,
                    bubble_text=self._build_bubble_text(line),
                    timestamp_iso=timestamp_iso,
                    kind="agent",
                )
            )
            dialogue_lines.append(f"{responder.name}: {line}")

        conversation = Conversation(
            id=f"conv_{uuid4().hex[:10]}",
            topic=topic,
            participants=[agent.id for agent in self.agents.values()],
            phase="meeting",
            timestamp_iso=timestamp_iso,
            messages=messages,
        )
        self._store_conversation(conversation)

        self._add_event(
            OfficeEvent(
                id=f"evt_{uuid4().hex[:10]}",
                event_type="social",
                title=event_title,
                description=event_description,
                impact=2,
                mood_shift=1,
                timestamp_iso=timestamp_iso,
            )
        )
        return conversation

    def _pick_discussion_group(self) -> list[AgentProfile]:
        core_ids = [agent_id for agent_id in ["nova", "atlas", "vega"] if agent_id in self.agents]
        selected: list[AgentProfile] = [self.agents[agent_id] for agent_id in core_ids]
        remaining = [agent for agent in self.agents.values() if agent.id not in core_ids]
        self.rng.shuffle(remaining)
        while len(selected) < min(MAX_DISCUSSION_AGENTS, len(self.agents)) and remaining:
            selected.append(remaining.pop())
        return selected[:MAX_DISCUSSION_AGENTS]

    def _schedule_next_conversation(self, now_utc: datetime) -> None:
        conversation_delay_seconds = self.rng.randint(
            AUTO_CONVERSATION_MIN_INTERVAL_SECONDS,
            AUTO_CONVERSATION_MAX_INTERVAL_SECONDS,
        )
        self.next_conversation_due_at = now_utc + timedelta(seconds=conversation_delay_seconds)

    def _conversation_due(self, now_utc: datetime) -> bool:
        return now_utc >= self.next_conversation_due_at

    def _schedule_next_event(self, now_utc: datetime) -> None:
        self.next_event_due_at = now_utc + timedelta(seconds=AUTO_EVENT_INTERVAL_SECONDS)

    def _event_due(self, now_utc: datetime) -> bool:
        return now_utc >= self.next_event_due_at

    def _collaboration_topic_candidates(self, participants: list[AgentProfile]) -> list[str]:
        candidates: list[str] = []
        for agent in participants:
            task = self._task_for_agent(agent).strip()
            if task:
                candidates.append(f"How we can help each other on {task}")
            attention = (agent.attention_target or "").strip()
            if attention:
                candidates.append(f"Collaborative next step: {attention}")
            if agent.task_queue:
                candidates.append(f"Team support for {agent.task_queue[0]}")

        if self.idea_wall:
            candidates.append(f"Advance idea: {self.idea_wall[0]['idea']}")
        candidates.append(f"Progress on {self.current_project}")

        unique: list[str] = []
        seen: set[str] = set()
        for item in candidates:
            normalized = item.lower().strip()
            if not normalized or normalized in seen:
                continue
            seen.add(normalized)
            unique.append(item)
        return unique

    def _make_line(self, agent: AgentProfile, topic: str, phase: str, language: str, index: int) -> str:
        topic_clean = topic.strip().rstrip(".")
        topic_lower = topic_clean.lower()
        if language == "fr":
            phase_hint = {
                "arrive": "Vu qu'on démarre la journée,",
                "work": "Pendant ce cycle de travail,",
                "lunch": "Sur la pause de midi,",
                "meeting": "En réunion,",
                "discussion": "Dans cette discussion,",
                "leave": "Comme on approche de la fin de journée,",
            }.get(phase, "Sur ce sujet,")
            role_move = {
                "AI Engineer": "Je peux prototyper une première version cet après-midi.",
                "Product Manager": "Je veux un scope clair et une priorité assumée.",
                "Designer": "Je veux garder le flux utilisateur lisible dès la v1.",
                "Data Scientist": "Je peux définir une métrique simple pour valider.",
                "Marketing Lead": "Je peux transformer ça en message compréhensible.",
                "Legal Advisor": "Je veux poser les garde-fous avant de déployer.",
                "Sales Representative": "Je peux vérifier si le besoin est monétisable.",
                "DevOps Engineer": "Je surveille l'impact perf et la stabilité.",
                "Security Engineer": "Je peux sécuriser ça sans ralentir l'équipe.",
                "AI Researcher": "Je peux lancer un test exploratoire rapide.",
                "Business Analyst": "Je peux cadrer l'impact business dès aujourd'hui.",
                "QA Engineer": "Je peux couvrir les cas limites avant livraison.",
            }.get(agent.role, "Je peux prendre une action concrète sur ce sujet.")
            openers = [
                f"Franchement, {topic_lower} a du potentiel si on reste concentrés.",
                f"Bonne piste sur {topic_lower}. Il faut juste éviter de tout complexifier.",
                f"Je suis partant sur {topic_lower}, mais on doit garder un cap clair.",
            ]
            replies = [
                f"Je vois le point, mais je ne suis pas totalement d'accord sur {topic_lower}.",
                f"Oui, et en même temps {topic_lower} doit rester orienté impact utilisateur.",
                f"On peut converger: {topic_lower} d'abord, le reste ensuite.",
            ]
            closes = [
                f"D'accord, on avance sur {topic_lower} avec une itération courte.",
                f"On aligne ça avec {self.current_project} et on valide rapidement.",
                "Parfait, on garde cette version pour aujourd'hui et on mesure.",
            ]
        else:
            phase_hint = {
                "arrive": "Since it's early in the day,",
                "work": "During this work cycle,",
                "lunch": "Around lunch,",
                "meeting": "In this meeting,",
                "discussion": "In this discussion,",
                "leave": "As we approach wrap-up,",
            }.get(phase, "For this topic,")
            role_move = {
                "AI Engineer": "I can prototype the first technical path this afternoon.",
                "Product Manager": "I want a clear scope and one explicit priority.",
                "Designer": "I want the user flow to stay clear from v1.",
                "Data Scientist": "I can define a fast metric to validate the idea.",
                "Marketing Lead": "I can turn this into a simple narrative people understand.",
                "Legal Advisor": "I want guardrails defined before rollout.",
                "Sales Representative": "I can test whether this maps to real buyer pain.",
                "DevOps Engineer": "I'll watch performance and system stability impact.",
                "Security Engineer": "I can secure this path without slowing delivery.",
                "AI Researcher": "I can run a fast exploratory experiment.",
                "Business Analyst": "I can map the business impact today.",
                "QA Engineer": "I can cover edge cases before release.",
            }.get(agent.role, "I can take one concrete action on this.")
            openers = [
                f"Honestly, {topic_lower} has potential if we keep it focused.",
                f"I like the direction on {topic_lower}; we just need tighter scope.",
                f"I'm in for {topic_lower}, but we should stay outcome-driven.",
            ]
            replies = [
                f"I hear you, but I don't fully agree on how to handle {topic_lower}.",
                f"Yes, and {topic_lower} still needs to stay anchored in user value.",
                f"We can converge here: {topic_lower} first, extra ideas later.",
            ]
            closes = [
                f"Agreed, we move on {topic_lower} with a short iteration.",
                f"Let's align this with {self.current_project} and validate quickly.",
                "Great, we keep this version today and measure what changes.",
            ]

        if index == 0:
            first_sentence = self.rng.choice(openers)
        elif index == 1:
            first_sentence = self.rng.choice(replies)
        else:
            first_sentence = self.rng.choice(closes)

        if self.rng.random() < 0.45:
            role_move = f"{phase_hint} {role_move}"
        return f"{first_sentence} {role_move}"

    def _make_followup_line(self, agent: AgentProfile, topic: str, language: str) -> str:
        topic_lower = topic.strip().lower()
        if language == "fr":
            templates = [
                f"Oui, et on peut tester ça vite sur {topic_lower}.",
                f"Je ne suis pas totalement d'accord, mais la direction sur {topic_lower} est bonne.",
                f"Bonne remarque. On se donne une version simple de {topic_lower} aujourd'hui ?",
                "Hmm, essayons court d'abord et on élargit si ça marche.",
            ]
        else:
            templates = [
                f"Yeah, and we can test that quickly on {topic_lower}.",
                f"I'm not fully convinced, but the direction on {topic_lower} is solid.",
                f"Good call. Can we ship a smaller {topic_lower} version today?",
                "Hmm, let's start small and expand if the signal is good.",
            ]
        style_hint = agent.conversation_style.split(",")[0].strip()
        if self.rng.random() < 0.18:
            if language == "fr":
                return f"{self.rng.choice(templates)} {style_hint.capitalize()}."
            return f"{self.rng.choice(templates)} {style_hint.capitalize()} tone."
        return self.rng.choice(templates)

    def _conversation_perception(
        self,
        agent: AgentProfile,
        topic: str,
        phase: str,
        recent_dialogue: list[str],
    ) -> dict[str, object]:
        nearby_agents = []
        own_position = self.agent_positions.get(agent.id)
        if own_position is not None:
            for other in self.agents.values():
                if other.id == agent.id:
                    continue
                other_position = self.agent_positions.get(other.id)
                if other_position is None:
                    continue
                distance = abs(own_position[0] - other_position[0]) + abs(own_position[1] - other_position[1])
                if distance <= 3:
                    nearby_agents.append(other.name)
        return {
            "agent": agent.name,
            "role": agent.role,
            "location": agent.location,
            "phase": phase,
            "topic": topic,
            "nearby_agents": nearby_agents[:4],
            "current_project": self.current_project,
            "recent_dialogue": recent_dialogue[-4:],
            "latest_event": self.events[0].title if self.events else "",
        }

    def _generate_internal_thought(self, agent: AgentProfile, topic: str, phase: str) -> str:
        current_task = self._task_for_agent(agent)
        base_thought = self.behavior_engine.generate_thought(
            agent=agent,
            current_task=current_task,
            project_name=self.current_project,
            phase=phase,
            rng=self.rng,
        )
        if self.rng.random() < 0.4:
            return f"{base_thought} Topic in mind: {topic}."
        return base_thought

    @staticmethod
    def _clean_idea_text(raw_text: str, fallback: str, max_chars: int = 90) -> str:
        compact = " ".join(raw_text.strip().split())
        if not compact:
            return fallback
        compact = compact.strip().strip("-•*").strip('"')
        if ":" in compact and len(compact.split(":")[0].split()) <= 3:
            compact = compact.split(":", 1)[1].strip()
        if not compact:
            return fallback
        if len(compact) <= max_chars:
            return compact
        trimmed = compact[: max_chars - 3]
        last_space = trimmed.rfind(" ")
        if last_space > 12:
            trimmed = trimmed[:last_space]
        return f"{trimmed.strip()}..."

    def _generate_idea_from_context(
        self,
        *,
        agent: AgentProfile,
        current_task: str,
        phase: str,
        language: str,
    ) -> str:
        latest_event = self.events[0].title if self.events else "none"
        recent_ideas = [item["idea"] for item in self.idea_wall[:4]]
        fallback = self._clean_idea_text(current_task, fallback="Ship one useful improvement this cycle")
        system_prompt = (
            "You generate concise startup-office idea seeds for a multi-agent simulation.\n"
            "Return plain text only.\n"
            "Return exactly one idea sentence under 90 characters.\n"
            "Avoid repeating recent ideas."
        )
        language_instruction = "Reply in French." if language == "fr" else "Reply in English."
        user_prompt = (
            f"Agent: {agent.name} ({agent.role})\n"
            f"Personality: {', '.join(agent.personality)}\n"
            f"Current project: {self.current_project}\n"
            f"Current phase: {phase}\n"
            f"Current task: {current_task}\n"
            f"Latest office event: {latest_event}\n"
            f"Recent ideas to avoid: {json.dumps(recent_ideas, ensure_ascii=False)}\n"
            "Generate one new idea seed relevant to team collaboration and current priorities.\n"
            f"{language_instruction}"
        )
        generated = self.llm.generate(system_prompt=system_prompt, user_prompt=user_prompt, max_tokens=45)
        return self._clean_idea_text(generated, fallback=fallback)

    def _should_agent_speak(self, index: int) -> bool:
        if index == 0:
            return True
        return self.rng.random() < SPEAKING_PROBABILITY

    @staticmethod
    def _normalized_utterance(text: str) -> str:
        collapsed = " ".join(text.split()).strip().lower()
        return re.sub(r"[^a-z0-9\s]", "", collapsed)

    def _is_repeated_utterance(self, agent_id: str, text: str, in_turn: list[str]) -> bool:
        normalized = self._normalized_utterance(text)
        if not normalized:
            return True
        if normalized in in_turn:
            return True
        if normalized in self.recent_utterances:
            return True
        if normalized in self.agent_recent_utterances[agent_id]:
            return True
        return False

    def _remember_utterance(self, agent_id: str, text: str) -> None:
        normalized = self._normalized_utterance(text)
        if not normalized:
            return
        self.recent_utterances.append(normalized)
        self.agent_recent_utterances[agent_id].append(normalized)

    def _role_word_bank(self, role: str) -> dict[str, list[str]]:
        return ROLE_WORD_BANK_EN.get(
            role,
            {
                "verbs": ["improve", "ship", "refine", "test"],
                "objects": ["workflow", "handoff", "iteration", "project step"],
            },
        )

    def _fallback_dialogue_line(
        self,
        *,
        agent: AgentProfile,
        topic: str,
        intent: str,
        language: str,
        target_name: str | None,
        scenario: ScenarioPattern | None = None,
    ) -> str:
        if self.conversation_dataset is not None:
            seeded = self.conversation_dataset.line_for(
                scenario=scenario,
                agent_name=agent.name,
                intent=intent,
                topic=topic,
                language=language,
                rng=self.rng,
            )
            if seeded:
                if intent == "question" and "?" not in seeded:
                    return f"{seeded.rstrip('.')}?"
                return seeded

        topic_lower = topic.strip().lower().rstrip(".")
        if language == "fr":
            if intent == "question":
                return f"Tu peux clarifier comment on avance sur {topic_lower} aujourd'hui ?"
            if intent == "answer":
                return f"Oui, je pense qu'on peut avancer sur {topic_lower} avec une version plus simple."
            if intent == "challenge":
                return f"Je ne suis pas totalement d'accord, {topic_lower} doit rester très concret."
            if intent == "followup":
                return f"On peut tester ça rapidement et ajuster ensuite sur {topic_lower}."
            return f"Je propose qu'on garde {topic_lower} dans un scope court pour aujourd'hui."

        role_bank = self._role_word_bank(agent.role)
        action = self.rng.choice(role_bank["verbs"])
        obj = self.rng.choice(role_bank["objects"])
        if intent == "question":
            opener = self.rng.choice(QUESTION_OPENERS_EN)
            directed = f", {target_name}" if target_name else ""
            return f"{self.rng.choice(HUMAN_FILLERS_EN)} {opener} {topic_lower}{directed}?"
        if intent == "answer":
            opener = self.rng.choice(ANSWER_OPENERS_EN)
            return f"{opener} We can {action} the {obj} around {topic_lower} this cycle."
        if intent == "challenge":
            return f"{self.rng.choice(HUMAN_FILLERS_EN)} I'm not fully sold yet; let's {action} the {obj} before we commit on {topic_lower}."
        if intent == "followup":
            return f"{self.rng.choice(HUMAN_FILLERS_EN)} if we {action} one {obj} first, {topic_lower} becomes easier to ship."
        return f"{self.rng.choice(HUMAN_FILLERS_EN)} we should {action} one {obj} tied to {topic_lower}."

    @staticmethod
    def _trim_dialogue_for_bubble(text: str, max_chars: int = MAX_DIALOGUE_CHARS) -> str:
        compact = " ".join(text.split()).strip()
        if len(compact) <= max_chars:
            return compact
        trimmed = compact[: max_chars - 3]
        last_space = trimmed.rfind(" ")
        if last_space > 20:
            trimmed = trimmed[:last_space]
        return f"{trimmed.strip()}..."

    @staticmethod
    def _build_bubble_text(text: str) -> str:
        return SimulationEngine._trim_dialogue_for_bubble(text, max_chars=MAX_BUBBLE_DIALOGUE_CHARS)

    def _llm_regenerate_line(
        self,
        *,
        agent: AgentProfile,
        topic: str,
        intent: str,
        language: str,
        target_name: str | None,
        forbidden: list[str],
    ) -> str:
        system_prompt = (
            "You are generating one short coworker dialogue line for an AI office simulation.\n"
            f"Speaker: {agent.name} ({agent.role}).\n"
            f"Personality: {', '.join(agent.personality)}.\n"
            "Return plain text only, max 120 characters.\n"
            "Do not repeat forbidden lines."
        )
        language_instruction = "Reply in French." if language == "fr" else "Reply in English."
        user_prompt = (
            f"Topic: {topic}\n"
            f"Intent: {intent}\n"
            f"Target teammate: {target_name or 'none'}\n"
            f"Forbidden normalized lines: {json.dumps(forbidden, ensure_ascii=False)}\n"
            "Produce one different, useful line for task collaboration."
            f"\n{language_instruction}"
        )
        regenerated = self.llm.generate(system_prompt=system_prompt, user_prompt=user_prompt, max_tokens=70).strip()
        return self._trim_dialogue_for_bubble(regenerated)

    def _ensure_unique_line(
        self,
        *,
        agent: AgentProfile,
        candidate: str,
        topic: str,
        intent: str,
        language: str,
        target_name: str | None,
        in_turn: list[str],
        scenario: ScenarioPattern | None = None,
    ) -> str:
        attempts = 0
        line = self._trim_dialogue_for_bubble(candidate.strip())
        # Retry with fallback generation when the line is already present globally,
        # repeated by the same agent, or duplicated in the current turn.
        while attempts < 4 and self._is_repeated_utterance(agent.id, line, in_turn):
            llm_retry = self._llm_regenerate_line(
                agent=agent,
                topic=topic,
                intent=intent,
                language=language,
                target_name=target_name,
                forbidden=list(self.recent_utterances)[-10:],
            )
            line = llm_retry or self._fallback_dialogue_line(
                agent=agent,
                topic=topic,
                intent=intent,
                language=language,
                target_name=target_name,
                scenario=scenario,
            )
            attempts += 1

        if self._is_repeated_utterance(agent.id, line, in_turn):
            line = f"{line.rstrip('.')} ({self.rng.choice(['new angle', 'fresh pass', 'quick variant'])})."

        line = self._trim_dialogue_for_bubble(line)
        if intent == "question" and "?" not in line:
            line = self._trim_dialogue_for_bubble(f"{line.rstrip('.')}?")

        self._remember_utterance(agent.id, line)
        in_turn.append(self._normalized_utterance(line))
        return line

    def _generate_agent_line(
        self,
        *,
        agent: AgentProfile,
        topic: str,
        phase: str,
        language: str,
        intent: str,
        dialogue_lines: list[str],
        normalized_turn_lines: list[str],
        target_name: str | None = None,
        scenario: ScenarioPattern | None = None,
        turn_index: int = 0,
    ) -> str:
        thought = self._generate_internal_thought(agent=agent, topic=topic, phase=phase)
        self._remember(agent, thought)

        dataset_seed: str | None = None
        if self.conversation_dataset is not None:
            dataset_seed = self.conversation_dataset.line_for(
                scenario=scenario,
                agent_name=agent.name,
                intent=intent,
                topic=topic,
                language=language,
                rng=self.rng,
            )

        fallback_line = self._fallback_dialogue_line(
            agent=agent,
            topic=topic,
            intent=intent,
            language=language,
            target_name=target_name,
            scenario=scenario,
        )
        perception = self._conversation_perception(
            agent=agent,
            topic=topic,
            phase=phase,
            recent_dialogue=dialogue_lines,
        )
        line = self._speak_from_thought(
            agent=agent,
            thought=thought,
            perception=perception,
            language=language,
            fallback_line=fallback_line,
            intent=intent,
            target_name=target_name,
            recent_lines=dialogue_lines[-4:],
            scenario_context=scenario.context if scenario is not None else "",
            dataset_seed=dataset_seed,
            turn_index=turn_index,
        )
        line = self._ensure_unique_line(
            agent=agent,
            candidate=line,
            topic=topic,
            intent=intent,
            language=language,
            target_name=target_name,
            in_turn=normalized_turn_lines,
            scenario=scenario,
        )
        self._remember(agent, f"{intent.capitalize()} exchange on {topic}.")
        return line

    def _speak_from_thought(
        self,
        agent: AgentProfile,
        thought: str,
        perception: dict[str, object],
        language: str,
        fallback_line: str,
        intent: str,
        target_name: str | None,
        recent_lines: list[str],
        scenario_context: str,
        dataset_seed: str | None,
        turn_index: int,
    ) -> str:
        intent_instruction = {
            "question": "Ask one practical question to a teammate.",
            "answer": "Answer the current question directly and concretely.",
            "challenge": "Disagree politely and propose an alternative.",
            "proposal": "Propose one actionable next step.",
            "followup": "Build on what was said with one useful follow-up.",
        }.get(intent, "Respond naturally to move the discussion forward.")
        system_prompt = (
            "You are part of the Aethos_io office simulation.\n"
            f"You are {agent.name}, {agent.role}.\n"
            f"Personality: {', '.join(agent.personality)}.\n"
            "Speak like a coworker in a startup office, not like a report.\n"
            "Prioritize useful collaboration points that help teammates progress on tasks.\n"
            "Keep it natural, short, and conversational.\n"
            "Use 1-2 sentences max.\n"
            "Never copy an earlier line verbatim."
        )
        language_instruction = "Reply in French." if language == "fr" else "Reply in English."
        forbidden = list(self.recent_utterances)[-8:]
        style_hint = (
            self.conversation_dataset.style_for(agent.name)
            if self.conversation_dataset is not None
            else None
        )
        user_prompt = (
            f"Internal thought: {thought}\n"
            f"Perception: {json.dumps(perception, ensure_ascii=False)}\n"
            f"Scenario context: {scenario_context or 'none'}\n"
            f"Scenario seed line: {dataset_seed or 'none'}\n"
            f"Conversation turn index: {turn_index}\n"
            f"Style hint: {style_hint or agent.conversation_style}\n"
            f"Intent: {intent_instruction}\n"
            f"Address teammate: {target_name or 'none'}\n"
            f"Recent conversation lines: {json.dumps(recent_lines, ensure_ascii=False)}\n"
            f"Avoid repeating these normalized lines: {json.dumps(forbidden, ensure_ascii=False)}\n"
            "Respond naturally to the team conversation."
            f"\n{language_instruction}"
        )
        generated = self.llm.generate(system_prompt=system_prompt, user_prompt=user_prompt, max_tokens=90).strip()
        if not generated:
            return fallback_line
        if intent == "question" and "?" not in generated:
            generated = f"{generated.rstrip('.')}?"
        return generated

    def _store_conversation(self, conversation: Conversation) -> None:
        self.conversations = [conversation, *self.conversations][:40]
        self.memory_store.add_conversation(
            conversation.id,
            conversation.topic,
            ",".join(conversation.participants),
            conversation.model_dump_json(),
            conversation.timestamp_iso,
        )

    def _build_conversation(
        self,
        participants: list[AgentProfile],
        topic: str,
        phase: str,
        language: str,
        scenario: ScenarioPattern | None = None,
    ) -> Conversation:
        timestamp_iso = datetime.now(timezone.utc).isoformat()
        messages: list[ChatMessage] = []
        dialogue_lines: list[str] = []
        normalized_turn_lines: list[str] = []
        active = participants[:MAX_DISCUSSION_AGENTS]
        if len(active) < 2:
            active = [*active, *[agent for agent in self.agents.values() if agent.id not in {item.id for item in active}][:1]]

        if scenario is None and self.conversation_dataset is not None:
            scenario = self.conversation_dataset.pick_scenario(
                rng=self.rng,
                phase=phase,
                participants=[agent.name for agent in active],
                topic=topic,
            )

        first = active[0]
        second = active[1] if len(active) > 1 else active[0]
        ask_first = self.rng.random() < 0.65
        # Conversation plan enforces Q/A and disagreement patterns so chats look human.
        turn_plan: list[tuple[AgentProfile, str, str | None]] = [
            (first, "question" if ask_first else "proposal", second.name if ask_first else None),
            (second, "answer" if ask_first else ("challenge" if self.rng.random() < 0.35 else "answer"), first.name),
        ]

        if len(active) > 2 and self.rng.random() < 0.78:
            third = active[2]
            third_intent = "followup" if self.rng.random() < 0.7 else "question"
            third_target = first.name if third_intent == "question" else None
            turn_plan.append((third, third_intent, third_target))
            if third_intent == "question":
                turn_plan.append((first, "answer", third.name))
        elif self.rng.random() < 0.52:
            turn_plan.append((first, "followup", None))

        for turn_index, (agent, intent, target_name) in enumerate(turn_plan):
            if turn_index >= 2 and not self._should_agent_speak(index=turn_index):
                continue
            line = self._generate_agent_line(
                agent=agent,
                topic=topic,
                phase=phase,
                language=language,
                intent=intent,
                dialogue_lines=dialogue_lines,
                normalized_turn_lines=normalized_turn_lines,
                target_name=target_name,
                scenario=scenario,
                turn_index=turn_index,
            )
            messages.append(
                ChatMessage(
                    speaker_id=agent.id,
                    speaker_name=agent.name,
                    text=line,
                    bubble_text=self._build_bubble_text(line),
                    timestamp_iso=timestamp_iso,
                    kind="agent",
                )
            )
            dialogue_lines.append(f"{agent.name}: {line}")

        if len(messages) < 2 and len(active) >= 2:
            fallback_line = self._generate_agent_line(
                agent=second,
                topic=topic,
                phase=phase,
                language=language,
                intent="answer",
                dialogue_lines=dialogue_lines,
                normalized_turn_lines=normalized_turn_lines,
                target_name=first.name,
                scenario=scenario,
                turn_index=len(messages),
            )
            messages.append(
                ChatMessage(
                    speaker_id=second.id,
                    speaker_name=second.name,
                    text=fallback_line,
                    bubble_text=self._build_bubble_text(fallback_line),
                    timestamp_iso=timestamp_iso,
                    kind="agent",
                )
            )
            dialogue_lines.append(f"{second.name}: {fallback_line}")

        conversation = Conversation(
            id=f"conv_{uuid4().hex[:10]}",
            topic=topic,
            participants=list(dict.fromkeys(message.speaker_id for message in messages)),
            phase=phase,
            timestamp_iso=timestamp_iso,
            messages=messages,
        )
        self._store_conversation(conversation)
        return conversation

    def _start_conversation(
        self,
        phase: str,
        language: str = "en",
        forced_topic: str | None = None,
    ) -> Conversation | None:
        pair = self._pick_pair()
        if pair is None:
            return None

        first, second = pair
        participants = self._select_conversation_participants(first, second)
        collaboration_candidates = self._collaboration_topic_candidates(participants)
        topic_candidates = [*collaboration_candidates, *self.dynamic_topics, *TOPIC_POOL]
        if self.conversation_dataset is not None:
            topic = forced_topic or self.conversation_dataset.sample_topic(self.rng, topic_candidates)
            scenario = self.conversation_dataset.pick_scenario(
                rng=self.rng,
                phase=phase,
                participants=[agent.name for agent in participants],
                topic=topic,
            )
            if forced_topic is None and scenario is not None and scenario.topic and self.rng.random() < 0.6:
                topic = scenario.topic
        else:
            topic = forced_topic or (topic_candidates[0] if topic_candidates else self.current_project)
            scenario = None
        return self._build_conversation(
            participants=participants,
            topic=topic,
            phase=phase,
            language=language,
            scenario=scenario,
        )

    def _evolve_world(self) -> None:
        if self.rng.random() < 0.25:
            new_project = self.rng.choice(PROJECT_POOL)
            if new_project not in self.projects:
                self.projects = [new_project, *self.projects][:6]

    def _bootstrap_story(self) -> None:
        if self.project_evolution:
            return
        self._advance_story()

    def _advance_story(self) -> None:
        stage_index = min(len(self.project_evolution), len(STORY_STAGES) - 1)
        stage_key, agent_id, en_action, fr_action = STORY_STAGES[stage_index]
        if agent_id not in self.agents:
            return

        actor = self.agents[agent_id]
        entry = {
            "id": f"story_{uuid4().hex[:10]}",
            "day": self.day_counter,
            "stage": stage_key,
            "agent_id": actor.id,
            "agent_name": actor.name,
            "summary_en": f"{actor.name} {en_action} for {self.current_project}.",
            "summary_fr": f"{actor.name} {fr_action} pour {self.current_project}.",
            "timestamp_iso": datetime.now(timezone.utc).isoformat(),
        }
        self.project_evolution = [entry, *self.project_evolution][:30]
        self._remember(actor, str(entry["summary_en"]))
        self._update_artifact_from_story_entry(entry)

    def _derive_project_name(self, idea: str) -> str:
        cleaned = (
            idea.lower()
            .replace("build", "")
            .replace("create", "")
            .replace("aethos_io", "")
            .replace("what if", "")
            .strip()
        )
        tokens = [token for token in cleaned.split() if token.isalpha()]
        if not tokens:
            return "AI Research Assistant"
        title = " ".join(word.capitalize() for word in tokens[:4])
        if "ai" not in title.lower():
            title = f"AI {title}"
        return title

    def _active_lab_project(self) -> dict[str, object] | None:
        for project in self.lab_projects:
            if project.get("status") == "active":
                return project
        return None

    def _ensure_active_lab_project(self, seed_topic: str) -> dict[str, object]:
        existing = self._active_lab_project()
        if existing is not None:
            return existing

        project_name = self.current_project or self._derive_project_name(seed_topic)
        self.current_project = project_name
        for agent in self.agents.values():
            agent.project_focus = self.current_project
        project = {
            "id": f"prj_{uuid4().hex[:10]}",
            "name": project_name,
            "status": "active",
            "problem": "Teams struggle to coordinate AI ideas and context across conversations.",
            "solution": "A collaborative AI workspace where agents debate, refine, and ship decisions.",
            "features": [
                "Idea graph and discussion memory",
                "Agent collaboration timeline",
                "Daily office intelligence report",
            ],
            "roadmap": [
                "Day 1: Capture idea and product direction",
                "Day 2: Define feature surface and UX",
                "Day 3: Validate strategy and launch framing",
            ],
            "history": [],
            "created_day": self.day_counter,
            "last_updated_day": self.day_counter,
        }
        self.lab_projects = [project]
        return project

    def _update_artifact_from_story_entry(self, story_entry: dict[str, object]) -> None:
        artifact = self._ensure_active_lab_project(str(story_entry.get("summary_en", self.current_project)))
        stage = str(story_entry.get("stage", "idea"))
        summary_en = str(story_entry.get("summary_en", ""))

        if stage == "product_definition":
            artifact["solution"] = "A focused assistant that turns discussions into executable project knowledge."
        elif stage == "ux_design":
            features = list(artifact.get("features", []))
            if "Glass dashboard for agent conversations" not in features:
                features.append("Glass dashboard for agent conversations")
            artifact["features"] = features
        elif stage == "marketing_strategy":
            roadmap = list(artifact.get("roadmap", []))
            if "Prepare launch narrative and creator share card" not in roadmap:
                roadmap.append("Prepare launch narrative and creator share card")
            artifact["roadmap"] = roadmap
        elif stage == "ethics_review":
            features = list(artifact.get("features", []))
            if "Safety and compliance decision log" not in features:
                features.append("Safety and compliance decision log")
            artifact["features"] = features
        elif stage == "prototype_iteration":
            roadmap = list(artifact.get("roadmap", []))
            if "Prototype test loop with user-directed iteration" not in roadmap:
                roadmap.append("Prototype test loop with user-directed iteration")
            artifact["roadmap"] = roadmap

        history = list(artifact.get("history", []))
        history.insert(
            0,
            {
                "id": f"art_{uuid4().hex[:8]}",
                "day": self.day_counter,
                "stage": stage,
                "summary": summary_en,
                "agent_id": story_entry.get("agent_id"),
                "agent_name": story_entry.get("agent_name"),
            },
        )
        artifact["history"] = history[:50]
        artifact["last_updated_day"] = self.day_counter

    def story_share_text(self, language: str = "en") -> str:
        latest = self.project_evolution[0] if self.project_evolution else None
        if language == "fr":
            if latest is None:
                return f"Aujourd'hui, l'équipe Aethos_io a avancé sur: {self.current_project}."
            return (
                "Aujourd'hui, l'équipe Aethos_io a inventé:\n"
                f"\"{self.current_project}\"\n"
                f"{latest['summary_fr']}"
            )
        if latest is None:
            return f"Today the Aethos_io team progressed on: {self.current_project}."
        return (
            "Today the Aethos_io team invented:\n"
            f"\"{self.current_project}\"\n"
            f"{latest['summary_en']}"
        )

    def inject_idea(self, idea: str, source: str = "user") -> dict[str, str]:
        cleaned_idea = idea.strip()
        payload = {
            "id": f"idea_{uuid4().hex[:10]}",
            "idea": cleaned_idea,
            "source": source,
            "timestamp_iso": datetime.now(timezone.utc).isoformat(),
        }
        self.idea_wall = [payload, *self.idea_wall][:20]
        if cleaned_idea not in self.dynamic_topics:
            self.dynamic_topics = [cleaned_idea, *self.dynamic_topics][:20]
        if source == "user" and self._active_lab_project() is None:
            self.current_project = self._derive_project_name(cleaned_idea)
            for agent in self.agents.values():
                agent.project_focus = self.current_project
            self._ensure_active_lab_project(cleaned_idea)
        if self.idea_wall:
            for agent in self._pick_discussion_group():
                self._remember(agent, f"New idea on the wall: {cleaned_idea}")
                self._set_agent_zone(agent, "idea_wall")
                agent.task_queue = [cleaned_idea, *agent.task_queue][:6]
                agent.attention_target = f"evaluate idea: {cleaned_idea[:48]}"
                agent.attention_priority = 0.86
        return payload

    def ask_team_question(self, question: str, language: str = "en") -> Conversation:
        participants = self._pick_discussion_group()
        phase = self.time_engine.current_phase()
        conversation = self._build_conversation(
            participants=participants,
            topic=question,
            phase=phase,
            language=language,
        )
        lowered = question.lower()
        if "build" in lowered or "product" in lowered or "improve" in lowered:
            self._ensure_active_lab_project(question)
        return conversation

    def start_meeting(self, topic: str, language: str = "en") -> Conversation:
        if topic not in MEETING_TOPICS:
            topic = topic.strip() or "Team sync"
        for agent in self.agents.values():
            self._set_agent_zone(agent, "meeting_room")
        self._update_agent_moods("meeting")
        participants = self._pick_discussion_group()
        conversation = self._build_conversation(
            participants=participants,
            topic=topic,
            phase="meeting",
            language=language,
        )
        self._ensure_active_lab_project(topic)
        return conversation

    def start_coffee_chat(self, language: str = "en") -> Conversation:
        participants = self._pick_discussion_group()
        for agent in participants:
            self._set_agent_zone(agent, "coffee_kitchen")
        topic = self.rng.choice(
            [
                "Office jokes and random ideas",
                "What surprised us today",
                "Lightweight experiments for tomorrow",
            ]
        )
        return self._build_conversation(
            participants=participants,
            topic=topic,
            phase="lunch",
            language=language,
        )

    def improve_current_project(self, brief: str, language: str = "en") -> dict[str, object]:
        artifact = self._ensure_active_lab_project(brief)
        improvement = brief.strip() or "Make the project clearer and easier to adopt."
        features = list(artifact.get("features", []))
        roadmap = list(artifact.get("roadmap", []))
        history = list(artifact.get("history", []))

        if language == "fr":
            improvement_summary = f"Amélioration demandée: {improvement}"
        else:
            improvement_summary = f"Requested improvement: {improvement}"

        if improvement not in features:
            features.append(improvement)
        roadmap.append(f"Iteration task: {improvement}")
        history.insert(
            0,
            {
                "id": f"art_{uuid4().hex[:8]}",
                "day": self.day_counter,
                "stage": "user_iteration",
                "summary": improvement_summary,
                "agent_id": "user",
                "agent_name": "User",
            },
        )

        artifact["features"] = features[:10]
        artifact["roadmap"] = roadmap[:10]
        artifact["history"] = history[:50]
        artifact["last_updated_day"] = self.day_counter

        conversation = self.ask_team_question(f"Improve {self.current_project}: {improvement}", language=language)
        return {
            "project": artifact,
            "conversation": conversation.model_dump(),
        }

    def launch_mission(self, goal: str, language: str = "en") -> MissionPlan:
        plan = self.team_orchestrator.create_plan(
            goal=goal,
            agents=list(self.agents.values()),
            language=language,
        )
        self.latest_mission = plan

        now_iso = datetime.now(timezone.utc).isoformat()
        director_name = "Atlas" if "atlas" in self.agents else "Director"
        director_id = "atlas" if "atlas" in self.agents else "director"
        if language == "fr":
            intro = f"Mission acceptée: {plan.goal}. On part sur un plan structuré."
        else:
            intro = f"Mission accepted: {plan.goal}. We are executing with a structured plan."

        messages: list[ChatMessage] = [
            ChatMessage(
                speaker_id=director_id,
                speaker_name=director_name,
                text=intro,
                bubble_text=self._build_bubble_text(intro),
                timestamp_iso=now_iso,
                kind="agent",
            )
        ]

        for task in plan.tasks:
            agent = self.agents.get(task.owner_agent_id)
            if agent is None:
                continue
            agent.task_queue = [task.title, *agent.task_queue][:8]
            agent.attention_target = f"mission task: {task.title[:56]}"
            agent.attention_priority = 0.9
            self._set_agent_zone(agent, ROLE_DEFAULT_ZONE.get(agent.role, "product_board"))
            self._remember(agent, f"Mission assignment: {task.title}")

            if language == "fr":
                line = f"Je prends: {task.title}."
            else:
                line = f"I'll take: {task.title}."
            mission_line = self._ensure_unique_line(
                agent=agent,
                candidate=line,
                topic=plan.goal,
                intent="proposal",
                language=language,
                target_name=director_name,
                in_turn=[],
            )
            messages.append(
                ChatMessage(
                    speaker_id=agent.id,
                    speaker_name=agent.name,
                    text=mission_line,
                    bubble_text=self._build_bubble_text(mission_line),
                    timestamp_iso=now_iso,
                    kind="agent",
                )
            )

        conversation = Conversation(
            id=f"conv_{uuid4().hex[:10]}",
            topic=f"Mission kickoff: {plan.goal}",
            participants=list(dict.fromkeys(message.speaker_id for message in messages)),
            phase="discussion",
            timestamp_iso=now_iso,
            messages=messages,
        )
        self._store_conversation(conversation)
        self._add_event(
            OfficeEvent(
                id=f"evt_{uuid4().hex[:10]}",
                event_type="work",
                title="Mission Kickoff",
                description=f"Director launched a mission plan for: {plan.goal}",
                impact=3,
                mood_shift=1,
                timestamp_iso=now_iso,
            )
        )
        self._ensure_active_lab_project(goal)
        self._refresh_latest_mission(language=language)
        return plan

    def tick(self, minutes: int = 10, language: str = "en") -> TickResult:
        now_utc = datetime.now(timezone.utc)
        previous = self.time_engine.current_minute
        previous_phase = self.time_engine.current_phase()
        self.time_engine.advance(minutes)
        phase = self.time_engine.current_phase()
        day_rolled = self.time_engine.current_minute < previous
        phase_changed = day_rolled or phase != previous_phase

        if day_rolled:
            self.day_counter += 1
            self._evolve_world()
            self._advance_story()

        self._phase_relocation(phase, force=phase_changed)
        self._update_agent_moods(phase)
        self._update_needs_and_attention(minutes=minutes, phase=phase)

        atlas_huddle_conversation: Conversation | None = None
        if self._atlas_huddle_active(now_utc):
            self._enforce_atlas_huddle()
        elif self.last_atlas_huddle_at is None or (
            now_utc - self.last_atlas_huddle_at
        ).total_seconds() >= ATLAS_HUDDLE_INTERVAL_SECONDS:
            atlas_huddle_conversation = self._trigger_atlas_huddle(language=language, now_utc=now_utc)
        huddle_active = self._atlas_huddle_active(now_utc) or atlas_huddle_conversation is not None

        event: OfficeEvent | None = None
        if self._event_due(now_utc):
            event = generate_event(self.rng)
            self._add_event(event)
            self._schedule_next_event(now_utc)

        conversation: Conversation | None = atlas_huddle_conversation
        if conversation is None and self._conversation_due(now_utc):
            forced_topic: str | None = event.title if event else None
            if forced_topic is None and self.idea_wall and self.rng.random() < 0.45:
                forced_topic = self.idea_wall[0]["idea"]
            conversation = self._start_conversation(phase=phase, language=language, forced_topic=forced_topic)
            self._schedule_next_conversation(now_utc)
        elif conversation is not None:
            self._schedule_next_conversation(now_utc)

        if huddle_active:
            self._enforce_atlas_huddle()
        else:
            self._run_thought_engine(elapsed_minutes=minutes, phase=phase, language=language)

        return TickResult(triggered_event=event, triggered_conversation=conversation)

    def set_time(self, hour: int, minute: int) -> None:
        previous_minute = self.time_engine.current_minute
        self.time_engine.set_time(hour=hour, minute=minute)
        phase = self.time_engine.current_phase()
        self._phase_relocation(phase, force=True)
        self._update_agent_moods(phase)
        elapsed = (self.time_engine.current_minute - previous_minute) % (24 * 60)
        self._update_needs_and_attention(minutes=max(1, elapsed), phase=phase)

    def _task_for_agent(self, agent: AgentProfile) -> str:
        location = agent.location
        phase = self.time_engine.current_phase()
        schedule_task = self.behavior_engine.task_label(
            agent=agent,
            current_minute=self.time_engine.current_minute,
            phase=phase,
        )
        if location == "meeting_room":
            return "meeting discussion"
        if location == "coffee_kitchen":
            return "coffee chat"
        if location == "idea_wall":
            return "reviewing ideas"
        if location == "server_rack":
            return "system checks"
        if location == "engineering_desk":
            return "building and debugging"
        if location == "product_board":
            return "roadmap alignment"
        if location == "designer_corner":
            return "interface design"
        if location == "data_lab":
            return "data analysis"
        if location == "marketing_desk":
            return "launch planning"
        if phase == "leave":
            return "wrapping up the day"
        return schedule_task

    def _agent_payload(self, agent: AgentProfile) -> dict[str, object]:
        tile_x, tile_y = self.agent_positions.get(agent.id, (0, 0))
        return {
            "id": agent.id,
            "name": agent.name,
            "role": agent.role,
            "personality": agent.personality,
            "personality_vector": agent.personality_vector,
            "skills": agent.skills,
            "goals": agent.goals,
            "mood": agent.mood.value,
            "energy": agent.energy,
            "location": agent.location,
            "home_zone": agent.home_zone,
            "state": agent.state,
            "current_task": self._task_for_agent(agent),
            "attention_target": agent.attention_target,
            "attention_timer": agent.attention_timer,
            "attention_priority": agent.attention_priority,
            "needs": agent.needs,
            "task_queue": agent.task_queue[:5],
            "project_focus": agent.project_focus,
            "tile_x": tile_x,
            "tile_y": tile_y,
            "memory": agent.memory[:5],
            "last_thought": agent.last_thought,
            "relationships": [relationship.model_dump() for relationship in agent.relationships],
        }

    def _relationship_edges(self) -> list[dict[str, object]]:
        edges: list[dict[str, object]] = []
        for agent in self.agents.values():
            for relation in agent.relationships:
                if relation.target_id not in self.agents:
                    continue
                edges.append(
                    {
                        "from": agent.id,
                        "to": relation.target_id,
                        "affinity": relation.affinity,
                    }
                )
        return edges

    def _mission_output_summary(self, task_title: str, owner_name: str, language: str) -> str:
        if language == "fr":
            return f"{owner_name} a produit un livrable initial pour: {task_title}."
        return f"{owner_name} produced an initial mission artifact for: {task_title}."

    def _mission_alignment_score(self) -> int:
        average_energy = (
            sum(agent.energy for agent in self.agents.values()) / len(self.agents) if self.agents else 0.0
        )
        positive_relationships = [max(0, edge["affinity"]) for edge in self._relationship_edges()]
        relationship_score = (
            (sum(positive_relationships) / (len(positive_relationships) * 5)) * 100
            if positive_relationships
            else average_energy
        )
        conversation_bonus = min(12, len(self.conversations[:8]) * 2)
        return max(0, min(100, round((average_energy * 0.55) + (relationship_score * 0.35) + conversation_bonus)))

    def _mission_next_actions(
        self,
        *,
        approval_pending_count: int,
        current_task_title: str | None,
        language: str,
    ) -> list[str]:
        actions: list[str] = []
        average_energy = (
            sum(agent.energy for agent in self.agents.values()) / len(self.agents) if self.agents else 0.0
        )

        if approval_pending_count:
            actions.append(
                "Review the newest mission output and confirm it is ready to advance."
                if language == "en"
                else "Revoyez le dernier livrable de mission et confirmez qu'il peut avancer."
            )
        if current_task_title:
            actions.append(
                f"Support the active owner on: {current_task_title}."
                if language == "en"
                else f"Soutenez le propriétaire actif sur : {current_task_title}."
            )
        if average_energy <= 45:
            actions.append(
                "Energy is dropping. Trigger a regroup or coffee chat before another heavy step."
                if language == "en"
                else "L'énergie baisse. Lancez un regroupement ou un coffee chat avant une nouvelle étape lourde."
            )
        if len(self.idea_wall) >= 4:
            actions.append(
                "Too many ideas are competing. Narrow the mission to one clear priority."
                if language == "en"
                else "Trop d'idées sont en concurrence. Ramenez la mission à une priorité claire."
            )
        if not actions:
            actions.append(
                "Keep the mission moving by validating the next artifact and unblocking the next dependency."
                if language == "en"
                else "Faites avancer la mission en validant le prochain livrable et en débloquant la dépendance suivante."
            )
        return actions[:3]

    def _refresh_latest_mission(self, language: str = "en") -> None:
        plan = self.latest_mission
        if plan is None:
            return

        try:
            created_at = datetime.fromisoformat(plan.created_iso)
        except ValueError:
            created_at = datetime.now(timezone.utc)
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)

        elapsed_seconds = max(0.0, (datetime.now(timezone.utc) - created_at).total_seconds())
        completed_count = min(int(elapsed_seconds // MISSION_PROGRESS_STEP_SECONDS), len(plan.tasks))
        active_index = completed_count if completed_count < len(plan.tasks) else None
        task_index_by_id = {task.id: index for index, task in enumerate(plan.tasks)}
        approval_pending_count = 0

        for index, task in enumerate(plan.tasks):
            deps_completed = all(
                plan.tasks[task_index_by_id[dep]].status == "completed"
                for dep in task.depends_on
                if dep in task_index_by_id
            )

            if index < completed_count:
                task.status = "completed"
                task.progress = 100
                task.output_summary = self._mission_output_summary(task.title, task.owner_agent_name, language)
                completed_at = (index + 1) * MISSION_PROGRESS_STEP_SECONDS
                if elapsed_seconds < completed_at + MISSION_REVIEW_WINDOW_SECONDS:
                    task.review_status = "pending_review"
                    approval_pending_count += 1
                else:
                    task.review_status = "approved"
            elif active_index == index and deps_completed:
                task.status = "in_progress"
                local_progress = elapsed_seconds - (index * MISSION_PROGRESS_STEP_SECONDS)
                task.progress = max(
                    12,
                    min(96, round((local_progress / MISSION_PROGRESS_STEP_SECONDS) * 100)),
                )
                task.review_status = "not_ready"
                task.output_summary = None
            else:
                task.status = "assigned" if deps_completed else "blocked"
                task.progress = 0
                task.review_status = "not_ready"
                task.output_summary = None

        current_task_title = next((task.title for task in plan.tasks if task.status == "in_progress"), None)
        completion_percent = round(
            (sum(task.progress for task in plan.tasks) / (len(plan.tasks) * 100)) * 100
        ) if plan.tasks else 0

        plan.status = "completed" if completion_percent == 100 and approval_pending_count == 0 else "active"
        plan.alignment_score = self._mission_alignment_score()
        plan.overall_confidence = max(
            0,
            min(100, round((plan.alignment_score * 0.7) + (completion_percent * 0.3))),
        )
        plan.approval_pending_count = approval_pending_count
        plan.next_actions = self._mission_next_actions(
            approval_pending_count=approval_pending_count,
            current_task_title=current_task_title,
            language=language,
        )

    def create_daily_report(self, language: str = "en") -> str:
        recent_events = self.events[:3]
        recent_ideas = [item["idea"] for item in self.idea_wall[:2]]
        latest_story = self.project_evolution[0] if self.project_evolution else None
        highlights: list[str] = []
        if language == "fr":
            highlights.append(f"Jour {self.day_counter} — Rapport Aethos_io")
            for event in recent_events:
                highlights.append(f"- {event.title}: {event.description}")
            if recent_ideas:
                highlights.append(f"- Idées marquantes: {', '.join(recent_ideas)}")
            if latest_story:
                highlights.append(f"- Progression projet: {latest_story['summary_fr']}")
            highlights.append(f"- Projets actifs: {', '.join(self.projects[:3])}")
        else:
            highlights.append(f"Day {self.day_counter} — Aethos_io Office Report")
            for event in recent_events:
                highlights.append(f"- {event.title}: {event.description}")
            if recent_ideas:
                highlights.append(f"- Idea Wall highlights: {', '.join(recent_ideas)}")
            if latest_story:
                highlights.append(f"- Project progression: {latest_story['summary_en']}")
            highlights.append(f"- Active projects: {', '.join(self.projects[:3])}")
        return "\n".join(highlights)

    def _atlas_team_snapshot(self, language: str) -> str:
        counts: dict[str, int] = defaultdict(int)
        for conversation in self.conversations[:12]:
            for message in conversation.messages:
                if message.speaker_id in self.agents:
                    counts[message.speaker_id] += 1

        top_agent_id = max(counts, key=counts.get) if counts else None
        top_agent_name = self.agents[top_agent_id].name if top_agent_id and top_agent_id in self.agents else "n/a"
        average_energy = (
            sum(agent.energy for agent in self.agents.values()) / len(self.agents) if self.agents else 0.0
        )
        active_conversations = len(self.conversations[:6])
        latest_event = self.events[0].title if self.events else ("Aucun événement majeur" if language == "fr" else "No major event")

        if language == "fr":
            return (
                f"- Taille équipe: {len(self.agents)}\n"
                f"- Agent le plus actif: {top_agent_name}\n"
                f"- Énergie moyenne: {average_energy:.0f}\n"
                f"- Conversations actives: {active_conversations}\n"
                f"- Projet en cours: {self.current_project}\n"
                f"- Dernier événement: {latest_event}"
            )
        return (
            f"- Team size: {len(self.agents)}\n"
            f"- Most active agent: {top_agent_name}\n"
            f"- Average energy: {average_energy:.0f}\n"
            f"- Active conversations: {active_conversations}\n"
            f"- Current project: {self.current_project}\n"
            f"- Latest event: {latest_event}"
        )

    def _atlas_structured_fallback(self, language: str) -> str:
        preferred_ids = [agent_id for agent_id in ("nova", "orion", "lyra") if agent_id in self.agents]
        if len(preferred_ids) < 2:
            preferred_ids = list(self.agents.keys())[:2]

        suggested_agents = ", ".join(self.agents[agent_id].name for agent_id in preferred_ids) or "Team"
        focus_topic = self.idea_wall[0]["idea"] if self.idea_wall else self.current_project

        if language == "fr":
            return (
                "Insight stratégique:\n"
                f"L'équipe converge actuellement sur {focus_topic} avec un besoin de priorisation claire.\n\n"
                "Action recommandée:\n"
                "Lancer une revue courte pour valider le scope avant d'ouvrir de nouvelles pistes.\n\n"
                "Agents suggérés:\n"
                f"{suggested_agents}.\n\n"
                "Prochaine étape:\n"
                "Planifier une sync de 10 minutes en meeting room et définir une décision unique à exécuter."
            )

        return (
            "Strategic Insight:\n"
            f"The team is converging on {focus_topic} and needs a tighter execution scope.\n\n"
            "Recommended Action:\n"
            "Run a short review to lock one priority before opening new threads.\n\n"
            "Suggested Agents:\n"
            f"{suggested_agents}.\n\n"
            "Next Step:\n"
            "Schedule a 10-minute meeting-room sync and commit to one concrete decision."
        )

    def talk_to_agent(self, agent_id: str, user_message: str, language: str = "en") -> ChatMessage:
        agent = self.agents[agent_id]
        recent_memory = self.memory_store.list_recent_memories(agent_id, limit=4)
        memory_text = "\n".join(f"- {item}" for item in recent_memory) or "- No recent memory"
        idea_hint = self.idea_wall[0]["idea"] if self.idea_wall else "No idea injected yet"
        latest_event = self.events[0].title if self.events else "No major event yet today"
        recent_dialogue = next(
            (conversation for conversation in self.conversations if agent.id in conversation.participants),
            None,
        )
        recent_dialogue_text = (
            "\n".join(
                f"- {item.speaker_name}: {item.text}"
                for item in (recent_dialogue.messages[-2:] if recent_dialogue else [])
            )
            or "- No direct chat yet"
        )
        is_atlas = agent.id == "atlas"
        if is_atlas:
            if language == "fr":
                headings = [
                    "Insight stratégique:",
                    "Action recommandée:",
                    "Agents suggérés:",
                    "Prochaine étape:",
                ]
                language_instruction = "Réponds en français."
            else:
                headings = [
                    "Strategic Insight:",
                    "Recommended Action:",
                    "Suggested Agents:",
                    "Next Step:",
                ]
                language_instruction = "Reply in English."

            system_prompt = (
                "You are Atlas, Product Chief of Staff for Aethos_io.\n"
                "You provide strategic, direct, contextual guidance for the user.\n"
                "Do not repeat or paraphrase the user question in your answer.\n"
                "Do not use filler openers like: Mostly yes, Maybe, I think so.\n"
                "Always use this exact 4-block format with headings:\n"
                + "\n".join(headings)
                + "\nKeep total output under 120 words. Plain text only."
            )
            user_prompt = (
                f"Current office time: {self.time_engine.now_label()} ({self.time_engine.current_phase()}).\n"
                f"Latest office snapshot:\n{self._atlas_team_snapshot(language)}\n"
                f"Latest idea wall topic: {idea_hint}\n"
                f"Latest office event: {latest_event}\n"
                f"Recent Atlas memory:\n{memory_text}\n"
                f"Recent dialogue context:\n{recent_dialogue_text}\n"
                f"User message: {user_message}\n"
                f"{language_instruction}"
            )
        else:
            system_prompt = (
                f"You are {agent.name}, a {agent.role} at Aethos_io.\n"
                f"Personality: {', '.join(agent.personality)}.\n"
                f"Conversation style: {agent.conversation_style}.\n"
                "You are part of a living office simulation in a fictional AI startup.\n"
                "Speak like a real coworker, not like an AI report.\n"
                "Use natural language, short reactions, and concrete suggestions.\n"
                "You may ask a question, disagree politely, or show uncertainty when relevant.\n"
                "Keep the answer to 1-2 short sentences in plain text only. No bullet points. No markdown."
            )
            language_instruction = "Reply in French." if language == "fr" else "Reply in English."
            user_prompt = (
                f"Current office time: {self.time_engine.now_label()} ({self.time_engine.current_phase()}).\n"
                f"Current project: {self.current_project}\n"
                f"Latest idea wall topic: {idea_hint}\n"
                f"Latest office event: {latest_event}\n"
                f"Recent memory:\n{memory_text}\n"
                f"Recent dialogue context:\n{recent_dialogue_text}\n"
                f"User message: {user_message}\n"
                f"{language_instruction}"
            )

        response_text = self.llm.generate(system_prompt=system_prompt, user_prompt=user_prompt)
        if is_atlas:
            user_lower = user_message.strip().lower()
            missing_heading = any(heading not in response_text for heading in headings)
            leaked_question = bool(user_lower) and user_lower in response_text.lower()
            if missing_heading or leaked_question:
                response_text = self._atlas_structured_fallback(language=language)
        else:
            response_text = self._ensure_unique_line(
                agent=agent,
                candidate=response_text,
                topic=user_message or self.current_project,
                intent="answer",
                language=language,
                target_name="User",
                in_turn=[],
            )
        timestamp_iso = datetime.now(timezone.utc).isoformat()
        user_chat_message = ChatMessage(
            speaker_id="user",
            speaker_name="User",
            text=user_message.strip(),
            bubble_text=None,
            timestamp_iso=timestamp_iso,
            kind="user",
        )
        message = ChatMessage(
            speaker_id=agent.id,
            speaker_name=agent.name,
            text=response_text.strip(),
            bubble_text=self._build_bubble_text(response_text),
            timestamp_iso=timestamp_iso,
            kind="agent",
        )
        conversation = Conversation(
            id=f"conv_{uuid4().hex[:10]}",
            topic=f"Direct chat with {agent.name}",
            participants=[agent.id],
            phase=self.time_engine.current_phase(),
            timestamp_iso=timestamp_iso,
            messages=[user_chat_message, message],
        )
        self._store_conversation(conversation)
        self._remember(agent, f"User asked: {user_message[:120]}")
        self._remember(agent, f"Replied: {response_text[:120]}")
        return message

    def trigger_manual_event(self) -> OfficeEvent:
        event = generate_event(self.rng)
        self._add_event(event)
        self._schedule_next_event(datetime.now(timezone.utc))
        return event

    def hire_agent(self, name: str, role: str) -> AgentProfile:
        new_id = f"{name.lower().replace(' ', '_')}_{uuid4().hex[:6]}"
        agent = AgentProfile(
            id=new_id,
            name=name,
            role=role,  # type: ignore[arg-type]
            personality=["adaptable", "curious"],
            skills=["cross-functional support"],
            goals=["learn team context", "contribute to active projects"],
            conversation_style="friendly and concise",
        )
        self.agents[new_id] = agent
        self._set_agent_zone(agent, "lounge_area")
        self.thought_cooldowns[new_id] = self.rng.randint(5, 10)
        return agent

    def remove_agent(self, agent_id: str) -> None:
        if agent_id in self.agents:
            del self.agents[agent_id]
        if agent_id in self.agent_positions:
            del self.agent_positions[agent_id]
        if agent_id in self.thought_cooldowns:
            del self.thought_cooldowns[agent_id]
        if agent_id in self.agent_recent_utterances:
            del self.agent_recent_utterances[agent_id]

        for agent in self.agents.values():
            agent.relationships = [
                relationship for relationship in agent.relationships if relationship.target_id != agent_id
            ]

        filtered_conversations: list[Conversation] = []
        for conversation in self.conversations:
            remaining_messages = [
                message
                for message in conversation.messages
                if message.speaker_id != agent_id
            ]
            if not remaining_messages:
                continue
            remaining_participants = [
                participant
                for participant in conversation.participants
                if participant != agent_id and participant in self.agents
            ]
            filtered_conversations.append(
                conversation.model_copy(
                    update={
                        "participants": remaining_participants,
                        "messages": remaining_messages,
                    }
                )
            )
        self.conversations = filtered_conversations[:40]

    def snapshot(self, language: str = "en") -> dict[str, object]:
        self._refresh_latest_mission(language=language)
        return {
            "company_name": "Aethos_io",
            "office_name": "The Aethos_io Office",
            "day": self.day_counter,
            "time": self.time_engine.now_label(),
            "phase": self.time_engine.current_phase(),
            "timeline": self.time_engine.timeline(),
            "projects": self.projects,
            "idea_wall": self.idea_wall[:12],
            "current_project": self.current_project,
            "project_evolution": self.project_evolution[:20],
            "lab_projects": self.lab_projects[:10],
            "story_share_text": self.story_share_text(language=language),
            "organization": {
                "director_agent": "Atlas",
                "latest_mission": self.latest_mission.model_dump() if self.latest_mission else None,
            },
            "agents": [self._agent_payload(agent) for agent in self.agents.values()],
            "events": [event.model_dump() for event in self.events[:8]],
            "conversations": [conversation.model_dump() for conversation in self.conversations[:12]],
            "daily_report": self.create_daily_report(language=language),
            "relationships": self._relationship_edges(),
            "debug": {
                "agent_count": len(self.agents),
                "event_count": len(self.events),
                "conversation_count": len(self.conversations),
                "memory_db_path": str(self.memory_store.db_path),
                "ollama_model": self.llm.model,
                "ollama_enabled": self.llm.enabled,
                "conversation_dataset_loaded": self.conversation_dataset is not None,
                "conversation_dataset_variants": (
                    self.conversation_dataset.estimated_variant_count()
                    if self.conversation_dataset is not None
                    else 0
                ),
            },
            "zones": [
                {
                    "name": name,
                    "tile_x": x,
                    "tile_y": y,
                    "description": ZONE_DESCRIPTIONS.get(name, ""),
                }
                for name, (x, y) in OFFICE_ZONES.items()
            ],
            "meeting_topics": MEETING_TOPICS,
        }

    def export_state_json(self, language: str = "en") -> str:
        return json.dumps(self.snapshot(language=language), ensure_ascii=False)
