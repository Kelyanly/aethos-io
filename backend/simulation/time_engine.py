from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from zoneinfo import ZoneInfo


BRUSSELS_TIMEZONE = "Europe/Brussels"


@dataclass(frozen=True)
class DayPhase:
    name: str
    hour: int
    minute: int

    @property
    def minutes(self) -> int:
        return self.hour * 60 + self.minute


SCHEDULE = [
    DayPhase(name="arrive", hour=8, minute=0),
    DayPhase(name="work", hour=9, minute=30),
    DayPhase(name="lunch", hour=12, minute=0),
    DayPhase(name="meeting", hour=14, minute=0),
    DayPhase(name="discussion", hour=16, minute=0),
    DayPhase(name="leave", hour=18, minute=0),
]


class TimeEngine:
    def __init__(
        self,
        start_hour: int | None = None,
        start_minute: int | None = None,
        timezone_name: str = BRUSSELS_TIMEZONE,
    ) -> None:
        self.timezone_name = timezone_name
        if start_hour is None or start_minute is None:
            current = datetime.now(ZoneInfo(self.timezone_name))
            start_hour = current.hour
            start_minute = current.minute
        self.current_minute = ((start_hour % 24) * 60) + (start_minute % 60)

    def now_label(self) -> str:
        hours = (self.current_minute // 60) % 24
        minutes = self.current_minute % 60
        return f"{hours:02d}:{minutes:02d}"

    def advance(self, minutes: int = 10) -> str:
        self.current_minute = (self.current_minute + minutes) % (24 * 60)
        return self.now_label()

    def set_time(self, hour: int, minute: int) -> None:
        self.current_minute = ((hour % 24) * 60) + (minute % 60)

    def set_to_current_time(self) -> None:
        current = datetime.now(ZoneInfo(self.timezone_name))
        self.current_minute = (current.hour * 60) + current.minute

    def current_phase(self) -> str:
        active = SCHEDULE[0].name
        for phase in SCHEDULE:
            if self.current_minute >= phase.minutes:
                active = phase.name
        return active

    def timeline(self) -> list[dict[str, str | int]]:
        return [
            {"name": phase.name, "hour": phase.hour, "minute": phase.minute}
            for phase in SCHEDULE
        ]
