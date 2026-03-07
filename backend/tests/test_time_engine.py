from simulation.time_engine import TimeEngine


def test_time_engine_phase_changes() -> None:
    engine = TimeEngine(start_hour=8, start_minute=0)
    assert engine.current_phase() == "arrive"
    engine.set_time(12, 10)
    assert engine.current_phase() == "lunch"
    engine.set_time(16, 5)
    assert engine.current_phase() == "discussion"

