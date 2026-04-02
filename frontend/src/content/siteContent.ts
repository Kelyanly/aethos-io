export type SiteLocale = 'en' | 'fr'

export function toSiteLocale(language: string): SiteLocale {
  return language.startsWith('fr') ? 'fr' : 'en'
}

interface HomeUseCase {
  title: string
  body: string
}

interface AgentProfileContent {
  id: string
  title: string
  role: string
  personality: string[]
  activity: string
  description: string
}

export interface SiteContent {
  home: {
    h1: string
    subtitle: string
    ctaPrimary: string
    ctaSecondary: string
    conceptTitle: string
    conceptParagraph: string
    featureBullets: string[]
    useCasesTitle: string
    useCases: HomeUseCase[]
    technologyTitle: string
    technologyParagraph: string
    widgets: {
      snapshotTitle: string
      activeAgents: string
      activeConversations: string
      currentProject: string
      officeTime: string
      activityFeed: string
      debateWidget: string
      ideaTracker: string
    }
  }
  concept: {
    h1: string
    sections: Array<{ title: string; paragraphs: string[] }>
    bulletsTitle: string
    bullets: string[]
  }
  howItWorks: {
    h1: string
    intro: string
    flowTitle: string
    flowSteps: string[]
    sections: Array<{ title: string; paragraphs: string[] }>
  }
  agents: {
    h1: string
    intro: string
    cards: AgentProfileContent[]
  }
  technology: {
    h1: string
    sections: Array<{ title: string; bullets: string[]; paragraph: string }>
  }
  useCases: {
    h1: string
    intro: string
    sections: Array<{ title: string; body: string }>
  }
  roadmap: {
    h1: string
    intro: string
    phases: Array<{ title: string; body: string }>
  }
  research: {
    h1: string
    intro: string
    sections: Array<{ title: string; body: string }>
    papersTitle: string
    papers: Array<{ title: string; url: string; venue: string }>
  }
  blog: {
    h1: string
    intro: string
    posts: Array<{ title: string; excerpt: string }>
  }
}

export const siteContent: Record<SiteLocale, SiteContent> = {
  en: {
    home: {
      h1: 'Aethos_io — Live BMAD Mission Control',
      subtitle:
        'Operate a local-first multi-agent control center where specialized AI roles scope missions, delegate work, and make execution visible in real time.',
      ctaPrimary: 'Enter Mission Control',
      ctaSecondary: 'Read the BMAD Concept',
      conceptTitle: 'BMAD Orchestration Made Legible',
      conceptParagraph:
        'Aethos_io is a mission-driven control surface for collaborative AI work. Instead of one assistant answering in isolation, the product exposes a cross-functional agent team with visible ownership, delegation, memory, and review loops. The office world remains the anchor, but the product meaning shifts from passive simulation to active mission direction: you launch a goal, agents align on the work, and the system shows how decisions become outputs.',
      featureBullets: [
        'Mission briefs, ownership, and next-action visibility in one live workspace',
        'Autonomous AI agents with role identity, memory, and visible workload',
        'Observable delegation through meetings, questions, events, and project refinement loops',
        'Narrative output and export surfaces that turn mission activity into shareable artifacts',
        'Local-first architecture with FastAPI orchestration and React + Phaser mission visualization',
      ],
      useCasesTitle: 'Why teams use Aethos_io',
      useCases: [
        {
          title: 'AI Research and Orchestration',
          body: 'Study how specialized agent roles align, delegate, and converge on shared goals inside a controlled local-first environment.',
        },
        {
          title: 'Product and Workflow Design',
          body: 'Pressure-test mission framing, ownership, and review loops before turning multi-agent patterns into production automation.',
        },
        {
          title: 'Demonstration and Education',
          body: 'Show stakeholders how agent teams think, coordinate, and hand off work instead of hiding everything behind a single chat box.',
        },
      ],
      technologyTitle: 'BMAD Runtime Overview',
      technologyParagraph:
        'Aethos_io combines a FastAPI orchestration backend, local LLM reasoning via Ollama, persisted simulation state, and a React + Phaser workspace. The architecture is intentionally modular so mission semantics, agent behavior, memory, and observability can evolve as one BMAD system instead of a disconnected demo stack.',
      widgets: {
        snapshotTitle: 'Live Mission Snapshot',
        activeAgents: 'agents on mission',
        activeConversations: 'active mission threads',
        currentProject: 'Current mission',
        officeTime: 'Workspace time',
        activityFeed: 'Mission activity feed',
        debateWidget: 'Alignment and debate feed',
        ideaTracker: 'Output and idea tracker',
      },
    },
    concept: {
      h1: 'What Is Aethos_io?',
      sections: [
        {
          title: 'The Origin of the Project',
          paragraphs: [
            'Aethos_io started from a practical gap in AI interfaces. Most products expose one model at a time and hide collaboration behind a single chat window. That interaction model is useful for task completion, but it does not reveal how multiple specialized agents could align, disagree, and converge on shared goals. The project draws inspiration from simulation-first design and generative agent research, then adapts those ideas to a local-first web experience. Instead of abstract logs, Aethos_io renders a visible office where behavioral decisions are tied to location, time, events, and memory.',
            'The pixel format is intentional. A simplified visual world makes system state easy to read. Users can see where agents move, who they approach, and when conversations emerge. This visibility matters because the goal is not only output quality. The goal is interpretability: users should understand why a dialogue happened and which context influenced it. Every interaction in Aethos_io is treated as part of a narrative loop that links environment, cognition, and action.',
          ],
        },
        {
          title: 'The Vision Behind Aethos_io',
          paragraphs: [
            'The long-term vision is a sandbox for collective intelligence. Agents are modeled as coworkers with role constraints, personality traits, social relationships, and memory traces. They do not operate as detached responders. They operate as participants in a shared process that includes planning, friction, iteration, and occasional uncertainty. This design shifts the user experience from “ask one AI” toward “observe and direct a system of collaborating AIs.”',
            'Aethos_io is designed for builders, researchers, and product teams that want to test multi-agent assumptions without expensive infrastructure. Local runtime support keeps experimentation accessible. Modular backend systems keep the codebase extensible. Story and artifact systems keep the output legible. Together, those principles turn the simulation into a platform for iteration, not a static demo.',
          ],
        },
        {
          title: 'Simulation Model and Emergent Behavior',
          paragraphs: [
            'At runtime, each agent processes context through a lightweight behavioral loop: perception, thought generation, speak/act decision, and memory update. Perception includes nearby agents, current office phase, active project context, and recent dialogue snippets. Thought generation produces a short internal intent that does not need to be displayed but can influence speech and actions. A speaking probability prevents every participant from responding every cycle and keeps conversations readable.',
            'Emergent behavior appears when these loops interact across time. Repeated topics can evolve into project artifacts. Relationship strength biases who collaborates naturally. Events alter the local conversational landscape. Daily schedule shifts move agents through the office and create changing social topologies. The result is not perfect realism, but a credible simulation rhythm where users can observe project evolution as a product of many small interactions.',
          ],
        },
        {
          title: 'Why Multi-Agent Systems Matter',
          paragraphs: [
            'Multi-agent systems matter because real work is distributed across roles, constraints, and perspectives. Product direction, technical architecture, design quality, compliance, and go-to-market framing rarely come from one viewpoint. Aethos_io reflects that reality by letting role-specific agents co-create outcomes while exposing tradeoffs in public. This makes it easier to reason about alignment, disagreement, and coordination failure modes.',
            'For AI teams, the value is practical. You can test orchestration ideas, tune memory policy, inspect dialogue patterns, and study how event pressure changes decisions. For broader audiences, the value is educational. The simulation explains complex systems through visible interactions. Aethos_io sits at that intersection: part research playground, part interactive narrative of collaborative AI work.',
          ],
        },
      ],
      bulletsTitle: 'Core concept in one view',
      bullets: [
        'Multi-agent collaboration with explicit role identity',
        'Context-aware dialogue grounded in memory and environment',
        'Project evolution tracked through narrative stages',
        'Visual office simulation for interpretability and engagement',
      ],
    },
    howItWorks: {
      h1: 'How the Aethos_io Simulation Works',
      intro:
        'Aethos_io is driven by a modular simulation loop that combines schedule, cognition, social dynamics, memory, and UI state projection. The objective is to keep behavior understandable while preserving enough unpredictability to feel alive.',
      flowTitle: 'Simulation Flow',
      flowSteps: ['Perception', 'Memory Retrieval', 'Internal Thought', 'Decision', 'Action & Dialogue', 'Memory Update'],
      sections: [
        {
          title: 'Agent Cognitive Loop',
          paragraphs: [
            'Each cycle starts with perception: the agent observes nearby coworkers, active project stage, zone context, and recent dialogue. The engine then retrieves memory snippets to preserve continuity with previous interactions. From that context, the agent generates a compact internal thought. This hidden thought provides direction and keeps output from sounding like generic summaries.',
            'After thought generation, the engine applies a speak/act decision. Not all agents speak each cycle. Some continue moving, some remain focused on task execution, and some emit short reactions. This probabilistic gate is critical for realism because natural conversations include silence, delay, and turn-taking. When the agent speaks, the speech generation prompt includes thought + context and enforces short conversational output.',
          ],
        },
        {
          title: 'Office Environment and Time Engine',
          paragraphs: [
            'The office follows a daily timeline with arrival, work, lunch, meeting, discussion, and leave phases. Phase changes influence movement targets, mood shifts, and local conversation opportunities. Agents relocate toward relevant zones, including desks, meeting room, coffee kitchen, and idea wall. This keeps behavior coherent with time and avoids random drift.',
            'The environment is treated as a first-class variable. Zone occupancy changes social proximity, and social proximity changes who is likely to interact. Random events introduce external pressure and trigger context-sensitive reactions. Together, schedule and environment create a believable cadence even when the user does nothing.',
          ],
        },
        {
          title: 'Dialogue Engine and Memory',
          paragraphs: [
            'Dialogue generation combines role profile, internal thought, conversation context, and project state. The model is instructed to produce natural coworker language in one to two sentences. This keeps in-world speech readable and helps speech bubbles remain concise. A fallback path is available when local LLM inference is unavailable, so interactions never break.',
            'Memory persists conversation summaries, event highlights, and thought traces in SQLite. Agents reference these entries during future responses, enabling callbacks to earlier topics. The combination of local memory and ongoing project progression creates narrative continuity across cycles, which is essential for the “living office” effect.',
          ],
        },
      ],
    },
    agents: {
      h1: 'Meet the Aethos_io Team',
      intro:
        'The Aethos_io team is composed of role-specialized agents designed to simulate cross-functional startup collaboration. Each profile balances domain focus, conversational tone, and social relationships.',
      cards: [
        {
          id: 'nova',
          title: 'Nova',
          role: 'AI Engineer',
          personality: ['Analytical', 'Pragmatic', 'Curious'],
          activity: '"Maybe we should simplify the retrieval system before scaling."',
          description: 'Nova drives technical clarity and keeps experiments measurable.',
        },
        {
          id: 'atlas',
          title: 'Atlas',
          role: 'Product Strategist',
          personality: ['Strategic', 'Structured', 'Decisive'],
          activity: '"What is the smallest version we can ship this week?"',
          description: 'Atlas aligns ideas to roadmap milestones and decision points.',
        },
        {
          id: 'lyra',
          title: 'Lyra',
          role: 'Designer',
          personality: ['Creative', 'Human-centered', 'Observant'],
          activity: '"If we visualize agent thoughts, the concept becomes clearer."',
          description: 'Lyra translates abstract ideas into concrete interaction flows.',
        },
        {
          id: 'mira',
          title: 'Mira',
          role: 'Research Scientist',
          personality: ['Reflective', 'Curious', 'Systemic'],
          activity: '"How does this behavior change when agent count increases?"',
          description: 'Mira probes long-term patterns and emergent system behavior.',
        },
        {
          id: 'theo',
          title: 'Theo',
          role: 'DevOps Engineer',
          personality: ['Practical', 'Calm', 'Operational'],
          activity: '"Let’s verify performance before we broaden the experiment."',
          description: 'Theo protects runtime stability and keeps loops responsive.',
        },
        {
          id: 'vega',
          title: 'Vega',
          role: 'Marketing Lead',
          personality: ['Energetic', 'Narrative-driven', 'Bold'],
          activity: '"This story is strong if we show visible progress every day."',
          description: 'Vega shapes external storytelling around internal experiments.',
        },
      ],
    },
    technology: {
      h1: 'Technology Behind Aethos_io',
      sections: [
        {
          title: 'Multi-Agent System',
          bullets: [
            'Role-aware agent registry with social relationships',
            'Behavior layer for schedule, thought generation, and speaking decision',
            'Conversation engine with context-aware prompts',
            'Story and artifact engines for narrative continuity',
          ],
          paragraph:
            'The core simulation is implemented in Python FastAPI with modular domains: agents, simulation, events, memory, and LLM integration. This structure allows new behavior modules to be added without refactoring core services.',
        },
        {
          title: 'Local LLM Runtime',
          bullets: [
            'Ollama runtime support with Phi-3 / TinyLlama / Mistral variants',
            'Configurable generation parameters (temperature, top_p, repeat penalty)',
            'Graceful fallback path when local model is unavailable',
            'Short-response constraints for in-world dialogue readability',
          ],
          paragraph:
            'Aethos_io is local-first by design. Dialogue generation runs through local models where available, with resilient fallback behavior to keep the simulation interactive under constrained environments.',
        },
        {
          title: 'Simulation and Rendering Stack',
          bullets: [
            'React + TypeScript + Zustand for UI and state orchestration',
            'Phaser scene for pixel office simulation and agent movement',
            'EasyStar pathfinding for obstacle-aware navigation',
            'Glass UI overlays for controls, reports, and relationship views',
          ],
          paragraph:
            'Frontend and backend communicate through local APIs, enabling deterministic debugging while preserving real-time interaction. Visual overlays expose internal state without overwhelming the user.',
        },
      ],
    },
    useCases: {
      h1: 'Potential Applications of Multi-Agent Simulations',
      intro:
        'Aethos_io can be used as a practical sandbox across research, product, and education workflows. The simulation makes AI collaboration visible and testable.',
      sections: [
        {
          title: 'AI Research Sandbox',
          body: 'Researchers can evaluate how prompt design, memory retention, and interaction topology influence emergent collaboration. Because context and outcomes are visible, iteration cycles are shorter than opaque orchestration experiments.',
        },
        {
          title: 'Team Collaboration Simulation',
          body: 'Product teams can prototype role-based workflows and observe where decisions stall, diverge, or converge. This helps evaluate coordination patterns before implementing full production automation.',
        },
        {
          title: 'Education and Communication',
          body: 'Educators and technical advocates can demonstrate multi-agent concepts through direct interaction. Instead of abstract slides, learners observe behavior unfolding in a shared environment.',
        },
        {
          title: 'Creative Brainstorming',
          body: 'Writers, strategists, and makers can use the office as an idea generator where diverse AI roles challenge and enrich initial concepts through structured disagreement and iteration.',
        },
      ],
    },
    roadmap: {
      h1: 'Aethos_io Roadmap',
      intro:
        'The roadmap balances simulation quality, interaction depth, and research utility. Each phase is designed to remain additive and backward-compatible with the current architecture.',
      phases: [
        {
          title: 'Phase 1 — Living Core',
          body: 'Stabilize daily routines, cognition loop, and pixel movement fidelity so the office feels alive even in spectator mode. Improve schedule realism and reduce repetitive dialogue patterns.',
        },
        {
          title: 'Phase 2 — Directed Collaboration',
          body: 'Expand director controls, meeting orchestration, and intervention tools. Users should be able to steer project evolution while preserving emergent behavior.',
        },
        {
          title: 'Phase 3 — Artifact Production',
          body: 'Extend Artifact Engine outputs into richer project deliverables such as concept briefs, launch drafts, and technical outlines generated by role-specific collaboration.',
        },
        {
          title: 'Phase 4 — Research Instrumentation',
          body: 'Add experiment presets, behavior metrics, and session export tools so Aethos_io can serve as a repeatable research harness for multi-agent evaluation.',
        },
      ],
    },
    research: {
      h1: 'Research Behind Multi-Agent Systems',
      intro:
        'Aethos_io is inspired by work on generative agents, emergent behavior, and role-based orchestration. The platform translates these ideas into an interactive and inspectable product form.',
      sections: [
        {
          title: 'Generative Agent Foundations',
          body: 'Aethos_io adopts the core insight that believable behavior emerges when agents maintain memory, reflect on context, and plan actions across time. The implementation stays intentionally lightweight while preserving this core loop.',
        },
        {
          title: 'Emergent Collaboration',
          body: 'Multi-agent realism depends on social dynamics as much as language quality. Relationship edges, proximity, and schedule overlap are treated as first-class drivers of conversation selection and coordination outcomes.',
        },
        {
          title: 'Applied AI Sandboxes',
          body: 'Interactive simulation environments help teams test hypotheses quickly and expose failure modes early. Aethos_io positions itself as an applied sandbox where architecture and behavior can evolve through direct observation.',
        },
      ],
      papersTitle: 'Reference Papers',
      papers: [
        {
          title: 'Generative Agents: Interactive Simulacra of Human Behavior',
          url: 'https://arxiv.org/abs/2304.03442',
          venue: 'UIST 2023',
        },
        {
          title: 'CAMEL: Communicative Agents for “Mind” Exploration',
          url: 'https://arxiv.org/abs/2303.17760',
          venue: 'arXiv',
        },
        {
          title: 'MetaGPT: Meta Programming for Multi-Agent Collaborative Framework',
          url: 'https://arxiv.org/abs/2308.00352',
          venue: 'ICLR 2024 Workshop',
        },
      ],
    },
    blog: {
      h1: 'Experiments with AI Agents',
      intro:
        'Aethos_io experiments document what changes behavior quality in practice: prompt policies, movement dynamics, social graph tuning, and memory strategy tradeoffs.',
      posts: [
        {
          title: 'Building a Multi-Agent Office Simulation',
          excerpt:
            'How we moved from static responses to a continuous office loop by combining schedule-driven movement, role constraints, and event-triggered conversations.',
        },
        {
          title: 'Designing Believable AI Conversations',
          excerpt:
            'Why short natural turns, selective speaking probability, and thought-conditioned prompts outperform generic group responses in perceived realism.',
        },
        {
          title: 'Pixel Worlds as AI Interaction Interfaces',
          excerpt:
            'What a top-down office map reveals about social proximity, coordination bottlenecks, and narrative clarity in autonomous system demos.',
        },
        {
          title: 'From Agent Dialogue to Project Artifacts',
          excerpt:
            'A practical look at Story Engine and Artifact Engine coupling, including constraints that prevent chaotic project churn.',
        },
      ],
    },
  },
  fr: {
    home: {
      h1: 'Aethos_io — Centre de Contrôle de Mission BMAD',
      subtitle:
        "Pilotez un centre de contrôle multi-agent local-first où des rôles IA spécialisés cadrent les missions, délèguent le travail et rendent l'exécution visible en temps réel.",
      ctaPrimary: 'Entrer dans Mission Control',
      ctaSecondary: 'Lire le concept BMAD',
      conceptTitle: 'Une orchestration BMAD lisible',
      conceptParagraph:
        "Aethos_io est une surface de pilotage orientée mission pour le travail IA collaboratif. Au lieu d'un assistant unique qui répond seul, le produit expose une équipe d'agents avec responsabilités, délégation, mémoire et boucles de review visibles. Le monde du bureau reste l'ancre visuelle, mais la signification du produit bascule de la simulation passive vers la direction active de mission : vous lancez un objectif, les agents s'alignent sur le travail, et le système montre comment les décisions deviennent des sorties.",
      featureBullets: [
        'Des briefs de mission, responsabilités et prochaines actions visibles dans un workspace live',
        'Des agents IA autonomes avec identité de rôle, mémoire et charge de travail observable',
        'Une délégation observable via réunions, questions, événements et boucles de refinement produit',
        'Des surfaces de narration et d’export qui transforment l’activité de mission en artefacts partageables',
        'Une architecture local-first avec orchestration FastAPI et visualisation React + Phaser',
      ],
      useCasesTitle: 'Pourquoi les équipes utilisent Aethos_io',
      useCases: [
        {
          title: 'Recherche IA et orchestration',
          body: 'Étudiez comment des rôles d’agents spécialisés s’alignent, délèguent et convergent vers des objectifs partagés dans un environnement local-first contrôlé.',
        },
        {
          title: 'Conception produit et workflow',
          body: 'Testez le cadrage de mission, la propriété des tâches et les boucles de review avant de transformer ces patterns multi-agents en automatisation réelle.',
        },
        {
          title: 'Démonstration et pédagogie',
          body: 'Montrez aux parties prenantes comment une équipe d’agents pense, coordonne et se passe le relais au lieu de tout cacher derrière une seule interface de chat.',
        },
      ],
      technologyTitle: 'Vue d’ensemble du runtime BMAD',
      technologyParagraph:
        "Aethos_io combine un backend d'orchestration FastAPI, un raisonnement local via Ollama, un état de simulation persistant et un workspace React + Phaser. L'architecture est volontairement modulaire pour faire évoluer les sémantiques de mission, le comportement agent, la mémoire et l'observabilité comme un seul système BMAD.",
      widgets: {
        snapshotTitle: 'Instantané live de mission',
        activeAgents: 'agents en mission',
        activeConversations: 'threads de mission actifs',
        currentProject: 'Mission actuelle',
        officeTime: 'Temps du workspace',
        activityFeed: 'Flux d’activité mission',
        debateWidget: 'Flux d’alignement et de débat',
        ideaTracker: 'Suivi des sorties et idées',
      },
    },
    concept: {
      h1: 'Qu’est-ce que Aethos_io ?',
      sections: [
        {
          title: 'Origine du projet',
          paragraphs: [
            'Aethos_io est né d’un constat simple: la plupart des interfaces IA montrent un seul modèle à la fois. Cela fonctionne pour des tâches ponctuelles, mais ne reflète pas la collaboration réelle entre rôles spécialisés. Le projet s’inspire des travaux sur les generative agents et des simulations sociales, puis adapte ces principes à une expérience web locale et interactive.',
            'Le choix du pixel art est volontaire. Un monde visuel simplifié rend les états du système lisibles: qui parle avec qui, où se déplacent les agents, quels événements influencent les décisions. Cette lisibilité est centrale pour la crédibilité.',
          ],
        },
        {
          title: 'Vision Aethos_io',
          paragraphs: [
            'La vision long terme est de créer un sandbox d’intelligence collective. Les agents ne sont pas des répondeurs isolés: ils jouent un rôle, défendent une perspective et co-construisent des projets.',
            'Aethos_io vise les équipes produit, les chercheurs et les builders qui veulent expérimenter des systèmes multi-agents sans infrastructure lourde, avec une boucle d’itération rapide et observable.',
          ],
        },
        {
          title: 'Modèle de simulation',
          paragraphs: [
            'Chaque agent suit une boucle cognitive légère: perception, pensée interne, décision de parler/agir, mise à jour mémoire. La perception inclut le contexte de zone, la phase de journée, le projet courant et les échanges récents.',
            'Le comportement émergent apparaît quand ces boucles interagissent dans le temps: les sujets récurrents deviennent des projets, les relations sociales influencent la probabilité de dialogue, et les événements modifient la dynamique du bureau.',
          ],
        },
        {
          title: 'Pourquoi c’est important',
          paragraphs: [
            'Les systèmes multi-agents sont pertinents car le travail réel est distribué entre plusieurs fonctions: produit, design, technique, conformité, narration. Aethos_io rend ces arbitrages visibles.',
            'Pour la recherche, la valeur est pratique: tester orchestration, mémoire et règles de dialogue. Pour la pédagogie, la valeur est immédiate: transformer des concepts abstraits en interactions observables.',
          ],
        },
      ],
      bulletsTitle: 'Concept en résumé',
      bullets: [
        'Collaboration multi-agent orientée rôles',
        'Dialogue contextuel appuyé sur mémoire',
        'Évolution narrative des projets',
        'Simulation visuelle interprétable',
      ],
    },
    howItWorks: {
      h1: 'Comment fonctionne la simulation Aethos_io',
      intro:
        'Aethos_io repose sur une boucle modulaire qui combine planning, cognition, dynamique sociale, mémoire et rendu visuel.',
      flowTitle: 'Flux de simulation',
      flowSteps: ['Perception', 'Mémoire', 'Pensée interne', 'Décision', 'Action & dialogue', 'Mise à jour mémoire'],
      sections: [
        {
          title: 'Boucle cognitive agent',
          paragraphs: [
            'Chaque cycle commence par une perception du contexte: agents proches, phase de journée, projet actif et dialogue récent. Ensuite l’agent récupère des souvenirs utiles pour garder de la continuité.',
            'L’agent génère une pensée interne, décide de parler ou non, puis produit une réponse courte et naturelle. Ce filtrage évite les échanges artificiels où tout le monde parle en même temps.',
          ],
        },
        {
          title: 'Environnement et timeline',
          paragraphs: [
            'Le bureau suit une journée structurée: arrivée, travail, déjeuner, réunion, discussions, sortie. Les changements de phase influencent déplacements, humeur et opportunités sociales.',
            'Les zones du bureau jouent un rôle actif. La proximité sociale change les probabilités de conversation et rend les interactions plus crédibles.',
          ],
        },
        {
          title: 'Dialogue et mémoire',
          paragraphs: [
            'La génération de dialogue combine rôle, pensée interne, historique récent et état projet. Les réponses restent courtes pour être lisibles en bulles et dans le panel de chat.',
            'La mémoire SQLite conserve conversations, événements et pensées, ce qui permet des rappels contextuels et une continuité narrative sur plusieurs cycles.',
          ],
        },
      ],
    },
    agents: {
      h1: 'L’équipe Aethos_io',
      intro: 'L’équipe Aethos_io simule une collaboration startup inter-fonctions avec des rôles complémentaires.',
      cards: [
        {
          id: 'nova',
          title: 'Nova',
          role: 'Ingénieure IA',
          personality: ['Analytique', 'Pragmatique', 'Curieuse'],
          activity: '"On devrait simplifier la récupération avant de scaler."',
          description: 'Nova apporte de la rigueur technique et des expérimentations ciblées.',
        },
        {
          id: 'atlas',
          title: 'Atlas',
          role: 'Stratège Produit',
          personality: ['Stratégique', 'Structuré', 'Décisif'],
          activity: '"Quelle est la plus petite version qu’on peut livrer ?"',
          description: 'Atlas aligne les décisions avec la roadmap produit.',
        },
        {
          id: 'lyra',
          title: 'Lyra',
          role: 'Designer',
          personality: ['Créative', 'Centrée utilisateur', 'Observatrice'],
          activity: '"Si on visualise les pensées agents, ce sera plus clair."',
          description: 'Lyra transforme les idées abstraites en expériences lisibles.',
        },
        {
          id: 'mira',
          title: 'Mira',
          role: 'Chercheuse IA',
          personality: ['Réflexive', 'Curieuse', 'Systémique'],
          activity: '"Comment ça évolue avec plus d’agents ?"',
          description: 'Mira explore les dynamiques émergentes à long terme.',
        },
        {
          id: 'theo',
          title: 'Theo',
          role: 'Ingénieur DevOps',
          personality: ['Pratique', 'Calme', 'Opérationnel'],
          activity: '"On valide la performance avant d’élargir."',
          description: 'Theo protège la stabilité et la fluidité de la simulation.',
        },
        {
          id: 'vega',
          title: 'Vega',
          role: 'Lead Marketing',
          personality: ['Énergique', 'Narratif', 'Ambitieux'],
          activity: '"Si on montre les progrès quotidiens, l’histoire est forte."',
          description: 'Vega structure la narration externe des expériences.',
        },
      ],
    },
    technology: {
      h1: 'Technologie derrière Aethos_io',
      sections: [
        {
          title: 'Système multi-agent',
          bullets: [
            'Registre agent orienté rôles et relations',
            'Couche comportementale planning + pensée + décision',
            'Moteur de dialogue contextuel',
            'Story/Artifact engine pour la continuité narrative',
          ],
          paragraph:
            'Le noyau est développé en FastAPI avec des modules séparés (agents, simulation, événements, mémoire, LLM) pour une évolution incrémentale.',
        },
        {
          title: 'LLM local',
          bullets: [
            'Support Ollama local (Phi-3, TinyLlama, Mistral)',
            'Paramètres configurables (temperature, top_p, repeat penalty)',
            'Fallback robuste si modèle indisponible',
            'Contraintes de longueur pour un rendu lisible',
          ],
          paragraph:
            'Le design local-first évite les dépendances coûteuses et permet des itérations rapides sur machine standard.',
        },
        {
          title: 'Simulation et rendu',
          bullets: [
            'React + TypeScript + Zustand pour l’interface',
            'Phaser pour le monde pixel et les déplacements agents',
            'Pathfinding EasyStar',
            'Panels glass pour exposer l’état interne',
          ],
          paragraph:
            'Le frontend et le backend communiquent via API locale pour garder une boucle de debug claire et reproductible.',
        },
      ],
    },
    useCases: {
      h1: 'Applications possibles des simulations multi-agents',
      intro: 'Aethos_io sert de sandbox concret pour la recherche, le produit, la pédagogie et la créativité.',
      sections: [
        {
          title: 'Sandbox de recherche IA',
          body: 'Tester l’impact des prompts, de la mémoire et de la topologie sociale sur la qualité collaborative émergente.',
        },
        {
          title: 'Simulation de collaboration',
          body: 'Observer les points de friction entre rôles avant d’industrialiser des workflows d’orchestration.',
        },
        {
          title: 'Pédagogie',
          body: 'Expliquer les systèmes multi-agents par l’observation directe plutôt que par des abstractions.',
        },
        {
          title: 'Brainstorming créatif',
          body: 'Utiliser la diversité des rôles agents pour générer, challenger et affiner des idées de produit.',
        },
      ],
    },
    roadmap: {
      h1: 'Roadmap Aethos_io',
      intro:
        'La roadmap équilibre réalisme de simulation, profondeur d’interaction et utilité recherche, sans casser l’architecture existante.',
      phases: [
        {
          title: 'Phase 1 — Cœur vivant',
          body: 'Stabiliser routines, boucle cognitive et fidélité des mouvements pour un bureau crédible en mode spectateur.',
        },
        {
          title: 'Phase 2 — Direction utilisateur',
          body: 'Étendre les contrôles directeur, la gestion des réunions et les interventions projet.',
        },
        {
          title: 'Phase 3 — Production d’artefacts',
          body: 'Générer des livrables projet plus riches: concepts, roadmap, stratégies de lancement.',
        },
        {
          title: 'Phase 4 — Instrumentation recherche',
          body: 'Ajouter métriques comportementales et exports de session pour l’analyse comparative.',
        },
      ],
    },
    research: {
      h1: 'Recherche derrière les systèmes multi-agents',
      intro:
        'Aethos_io s’inspire des travaux sur les generative agents, l’émergence comportementale et l’orchestration orientée rôles.',
      sections: [
        {
          title: 'Fondations generative agents',
          body: 'Le principe clé: mémoire + réflexion + planification produisent des comportements perçus comme crédibles.',
        },
        {
          title: 'Collaboration émergente',
          body: 'Les relations sociales, la proximité et la temporalité influencent autant les résultats que la qualité du modèle.',
        },
        {
          title: 'Sandboxes IA appliqués',
          body: 'Les environnements interactifs accélèrent l’itération et révèlent plus tôt les limites d’un design agentique.',
        },
      ],
      papersTitle: 'Papiers de référence',
      papers: [
        {
          title: 'Generative Agents: Interactive Simulacra of Human Behavior',
          url: 'https://arxiv.org/abs/2304.03442',
          venue: 'UIST 2023',
        },
        {
          title: 'CAMEL: Communicative Agents for “Mind” Exploration',
          url: 'https://arxiv.org/abs/2303.17760',
          venue: 'arXiv',
        },
        {
          title: 'MetaGPT: Meta Programming for Multi-Agent Collaborative Framework',
          url: 'https://arxiv.org/abs/2308.00352',
          venue: 'ICLR 2024 Workshop',
        },
      ],
    },
    blog: {
      h1: 'Expériences autour des agents IA',
      intro: 'Journal d’itérations sur la crédibilité conversationnelle, les comportements et la dynamique visuelle.',
      posts: [
        {
          title: 'Construire une simulation de bureau multi-agent',
          excerpt: 'Passer d’un dashboard à un monde vivant avec boucles de comportement et mouvements crédibles.',
        },
        {
          title: 'Rendre les dialogues agents crédibles',
          excerpt: 'Pourquoi les réponses courtes, la pensée interne et la probabilité de parole changent tout.',
        },
        {
          title: 'Pixel worlds pour l’expérimentation IA',
          excerpt: 'Comment un bureau top-down rend visibles proximité sociale, friction et convergence.',
        },
        {
          title: 'Du dialogue à l’artefact projet',
          excerpt: 'Coupler moteur narratif et générateur d’artefacts pour une progression produit lisible.',
        },
      ],
    },
  },
}
