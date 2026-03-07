from simulation.engine import SimulationEngine


def test_default_agents_include_core_team() -> None:
    engine = SimulationEngine()
    assert "nova" in engine.agents
    assert "atlas" in engine.agents
    assert "lyra" in engine.agents
    assert len(engine.agents) >= 12

