import random

from events.generator import generate_event


def test_event_generator_returns_valid_event() -> None:
    rng = random.Random(123)
    event = generate_event(rng)
    assert event.id.startswith("evt_")
    assert event.title
    assert event.description

