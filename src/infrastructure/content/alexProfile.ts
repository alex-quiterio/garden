import type { Profile } from "@domain/profile";
import type { ProfileSource } from "@application/composePage";

export const gh = (repo: string) => `https://github.com/alex-quiterio/${repo}`;
export const personalEmail = "alexandre@pm.me";

export const alexProfile: Profile = {
  name: "alex quiterio",
  role: "Staff Engineer · Distributed Systems & AI",
  greeting: "ola! i'm alex.",
  tagline: "staff engineer, wondering",
  headline: "Staff engineer in distributed systems and AI, for software that runs real-world operations.",
  place: "Amsterdam",
  timeZone: "Europe/Amsterdam",
  intro: [
    "I've been building software since 2008: event-driven platforms that run physical operations, and the agent pipelines, guardrails and review loops that make AI-written software safe to ship. On the side I write consensus protocols, compilers and a drone simulator from scratch, to learn where systems break.",
    "Underneath that I keep wondering. I keep a notebook of 900+ notes on mind, ecology, power and meaning, and I'm drawn to emergence: how simple local rules become flocks, networks and communities. I try to live by active hope, in Joanna Macy's sense: act as if the good outcome is possible, and tend the small things that make it likelier. Away from the screen I'm learning stone, wood and soil, as slowly as the screen work is fast, with a pull toward rural Portugal.",
  ],
  actions: {
    primary: { label: "get in touch", url: `mailto:${personalEmail}?subject=hello%20alex` },
    secondary: [
      { label: "selected work", url: "#work" },
      { label: "linkedin", url: "https://www.linkedin.com/in/alexandrequiterio/" },
      { label: "github", url: "https://github.com/alex-quiterio" },
    ],
  },
  stats: [
    { value: "steward", label: "of the core platform the company runs on" },
    { value: "millions", label: "of monthly users on a marketplace I helped split into services" },
    { value: "minutes", label: "to ship what used to take hours" },
    { value: "early", label: "engineer who built the team that followed" },
  ],
  facts: ["amsterdam · CET", "typescript · rust · python", "distributed systems · ai engineering"],
  sections: [
    {
      id: "impact",
      title: "what i bring",
      intro: "The work I'm hired for, and what a team gets on day one.",
      entries: [
        {
          title: "AI that ships, not demos",
          meta: "agents · skills · MCP · evals",
          body: "I design the factory around the model: agents and skills wired into real workflows, with review loops, tests, cost ledgers and a way to roll back. The result is AI-produced software a team can put in production.",
          points: ["agent pipelines from issue to reviewed PR", "promoting a range of AI agents across teams, each matched to the job", "human review gates and a per-token cost ledger"],
        },
        {
          title: "systems that hold when things fail",
          meta: "event-driven · DDD · Temporal · PostgreSQL",
          body: "I've broken a monolith into team-owned services and architected an event-driven platform that runs physical operations. On the side I write consensus protocols myself, so I know where they break and how to keep a system's promises when a node lies or a network splits.",
          points: ["a marketplace monolith split into team-owned services", "the order and collection model a logistics network runs on", "deploys that take minutes, not hours"],
        },
        {
          title: "a pull toward autonomy",
          meta: "personal work · Rust · simulation",
          body: "On my own time I built beeline, a drone simulator with path planning, optic-flow navigation and collision prevention. It's where I'm heading: problems where software has to decide on its own, quickly and safely.",
          points: ["A* planning in 3D airspace", "PX4-style collision prevention", "deterministic simulation for testing"],
        },
        {
          title: "technical leadership",
          meta: "staff engineer",
          body: "Technical steward of the core platform, and a reviewer on much of what ships to it. I design the interview loop and onboarding, run architecture workshops and pairing, and raise engineers who outgrow their roles.",
          points: ["led a cross-functional marketplace team", "mentored engineers into senior roles", "designed the hiring loop and onboarding"],
        },
      ],
    },
    {
      id: "work",
      title: "selected work",
      intro: "Built from first principles, each one to understand a hard problem properly.",
      layout: "cards",
      entries: [
        {
          title: "baikonur",
          meta: "personal AI factory",
          body: "Label a GitHub issue and an agent crew triages it, writes a flight plan for you to edit, then builds it and lands a draft PR.",
          points: [
            "every step is a durable Temporal workflow",
            "agents run without credentials",
            "every token spent goes in a ledger",
          ],
          tags: ["TypeScript", "Temporal", "agents"],
        },
        {
          title: "beeline",
          url: gh("beeline"),
          meta: "autonomous drone simulator",
          body: "An autonomous drone flying over a noir city, with planning, navigation and collision avoidance built from scratch.",
          points: ["A* path planning", "bee-inspired optic-flow navigation", "PX4-style collision prevention"],
          tags: ["Rust", "autonomy", "simulation"],
        },
        {
          title: "blockchain-rs",
          url: gh("blockchain-rs"),
          meta: "a cryptocurrency from first principles",
          body: "A full node with a web UI that explains every block it accepts.",
          points: [
            "proof of work and proof of stake",
            "RANDAO beacons and Merkle proofs",
            "gossiping peers, mempool limits, replay protection",
          ],
          tags: ["Rust", "consensus", "p2p"],
        },
        {
          title: "byzantine-quorums",
          url: gh("byzantine-quorums"),
          meta: "Byzantine fault-tolerant replication",
          body: "Five servers walk into a bar and one of them is lying. A replicated mobile-operator system whose servers vote on every answer.",
          points: ["replicated across five servers", "servers vote on every answer", "keeps answering with a lying replica"],
          tags: ["Java", "distributed systems"],
        },
        {
          title: "peekaboo",
          url: gh("peekaboo"),
          meta: "home network security audit",
          body: "A read-only look at what your router and ISP can see. It scores what it can measure and names the three most useful fixes.",
          points: ["read-only by design", "explainable scoring", "plain-language fixes"],
          tags: ["Rust", "security"],
        },
        {
          title: "oikos",
          url: "https://alex-quiterio.github.io/oikos/",
          meta: "live · the household accounts of living places",
          body: "Explorable maps of how energy, nitrogen, phosphorus and seeds move through eleven ecosystems, from a cork oak montado to a deep-sea vent.",
          points: [
            "scenarios and a health bar that watches a web fail",
            "keystone analysis set against what the literature claims",
            "every flow tagged documented, likely, debated or unknown",
          ],
          tags: ["TypeScript", "ecology", "systems"],
        },
      ],
    },
    {
      id: "experience",
      title: "experience",
      entries: [
        {
          title: "Staff Engineer, Seenons",
          meta: "2022 – now · Amsterdam · climate tech",
          body: "Technical steward of the core platform behind a circular economy for business waste, connecting businesses with specialised waste collectors.",
          points: [
            "designed the event-driven order and collection model every transaction flows through",
            "one monorepo and one CI pipeline, so deploys take minutes, not hours",
            "audit-ready CSRD and impact reporting, reconciled against EU waste codes",
            "hardened partner APIs with WAF rules and least-privilege IAM",
          ],
        },
        {
          title: "Senior Software Engineer, Seenons",
          meta: "2021 – 2022 · Amsterdam",
          body: "Joined early and built the engineering team from its first hires.",
          points: ["led the migration to NestJS and TypeScript: a smaller codebase that does more", "made tests a gate in CI, and production bugs dropped with it"],
        },
        {
          title: "Senior Software Engineer, Catawiki",
          meta: "2016 – 2021 · Amsterdam · marketplace",
          body: "Online auction marketplace for special objects, with millions of monthly users across dozens of countries.",
          points: [
            "helped break the monolith into team-owned services for orders, shipping, fulfilment and feedback",
            "built the template every new service starts from, with CI and coverage gates by default",
            "led a cross-functional team on core marketplace features",
            "mentored engineers who went on to senior roles",
          ],
        },
      ],
    },
    {
      id: "toolbox",
      title: "toolbox",
      intro: "Chosen for the problem, not the fashion.",
      entries: [
        { title: "languages", meta: "TypeScript · Rust · Python · Ruby · SQL · C++ · Java", body: "Product and platform in TypeScript, systems work in Rust, services in Python and Ruby." },
        { title: "platforms", meta: "NestJS · React · Rails · FastAPI · PostgreSQL · MongoDB", body: "The frameworks and stores behind a marketplace with millions of users and a climate-tech platform." },
        { title: "cloud", meta: "AWS · GCP · Kubernetes · Pulumi", body: "Infrastructure as code, least-privilege IAM and observability from the first deploy." },
        { title: "AI", meta: "coding agents · multi-agent · skills · MCP", body: "Agentic workflows with human review gates, team-wide skills and plugins, cost-accounted LLM tooling, and helping teams put different AI agents to work." },
        { title: "architecture", meta: "DDD · layered · local-first", body: "Domain-driven layers with lint rules that enforce the direction of dependencies. This site is built that way." },
      ],
    },
    {
      id: "principles",
      title: "how i work",
      entries: [
        { title: "make the invisible visible", body: "Show what the router can see, what the block contains, what the agent did. Trust follows sight." },
        { title: "small enough to read", body: "A Lisp you can read in one sitting, a protocol you can hold in your head. What fits in a head can be fixed." },
        { title: "guardrails before speed", body: "Speed is what you get after the review loops, the tests and the way back are in place." },
        { title: "data stays with the person", body: "Default to the device, ask before the network, and collect nothing the product does not need." },
        { title: "tend, don't just ship", body: "Software is a garden: it wants weeding, pruning and patience long after launch." },
      ],
    },
    {
      id: "projects",
      title: "more projects",
      inMenu: false,
      intro: "Smaller things, mostly open, each built to understand something.",
      entries: [
        {
          title: "wayfarer's atlas",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/",
          meta: "TypeScript · canvas · live",
          body: "My notebook of 900+ notes drawn as a fantasy continent, with seven realms, regions kept by a keeper, roads that read across them and question marks at sea where the notes point past themselves. It also teaches back: lands stay under fog until you read them, a keeper asks what you remember before each note opens, and you can write the sentence that bridges two distant ideas.",
        },
        {
          title: "mood-tracker",
          url: gh("mood-tracker"),
          meta: "Expo · React Native · TypeScript",
          body: "A private Android app for three mood check-ins a day, habits you want to grow or balance, and urges you can ride out with a two-minute breath. Everything stays on the phone, with no backend and no keys, and each week becomes a reflection prompt for an AI assistant, voiced as Lao Tzu, Rumi or one of thirteen others. English and European Portuguese.",
        },
        {
          title: "hearth",
          url: gh("hearth"),
          meta: "TypeScript · Bun · agent SDK",
          body: "A local dashboard over my notes vault for the inner and relational work I keep returning to, with an AI agent in a side panel. It stores nothing itself: it reads the vault, lets the same agent skills I run in the terminal write back, and opens on a candle that paces the breath, with an ember from the logs to sit with.",
        },
        {
          title: "lock-guard",
          url: gh("lock-guard"),
          meta: "Swift · AppKit",
          body: "A menu bar shield for macOS that tells you if someone touched your Mac while the screen was locked. It watches the idle counter and the lock screen's wrong-password log, ignores you walking away or coming back, and on unlock says something like: input at 14:15, two wrong passwords.",
        },
      ],
    },
    {
      id: "writing",
      title: "writing",
      inMenu: false,
      entries: [
        {
          title: "transmissions on Substack",
          url: "https://substack.com/@arielquixote",
          body: "Essays and field notes, written when something has finished growing.",
        },
      ],
    },
    {
      id: "wondering",
      title: "wondering",
      intro: "Open questions from my notebook, the ones its notes point toward but do not answer yet. Each links to its place on the map.",
      epigraph: { text: "Attention is the beginning of devotion.", author: "Mary Oliver", source: "Upstream" },
      entries: [
        {
          title: "is a codebase a viable system?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/software-as-a-living-system",
          meta: "cybernetics · software",
          body: "Cybernetics and software architecture sit in different domains. Does Beer's viable system model describe an organisation's code, and what does Ashby's law of requisite variety say about where team and service boundaries belong?",
        },
        {
          title: "do machines ever have a lack?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/machine-subjects",
          meta: "agents · psychoanalysis",
          body: "Does a long-running agent's model of its overseers ever reorganise its values, not just its actions, beyond what training asked for? Memory and multi-agent systems are where I would watch.",
        },
        {
          title: "which weeds are doing a job?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/weeds-that-work",
          meta: "land · practice",
          body: "List the ten commonest weeds on my plot, say what each one does, and weed only the ones that fail.",
        },
        {
          title: "what does the next puddle say?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/a-puddle-as-my-first-wave-tank",
          meta: "water · practice",
          body: "The physics is the same from a kitchen glass to the Arctic Sea. Drop a pebble, blow across it, sketch the ripples, and say which is the wave and which is the swell.",
        },
        {
          title: "what is colonial inhabitation at home?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/decolonial-ecology-at-home",
          meta: "ecology · Portugal",
          body: "What does it look like in Portugal's interior, emptied toward Lisbon and planted with eucalyptus for pulp, and in Dutch waste shipped to poorer ports?",
        },
        {
          title: "what comes after sufficiency?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/after-sufficiency",
          meta: "economics",
          body: "Sobriété, money as a claim on the future, and rent seeking as net energy plateaus all point at post-growth economics. My notebook has no note on it yet.",
        },
      ],
    },
    {
      id: "interests",
      title: "beyond work",
      inMenu: false,
      entries: [
        { title: "volunteer engineer, FoodCoop Amsterdam", meta: "2018 – 2021", body: "Built the coop's Rails system alongside two other volunteers: inventory for thousands of products and role-based access for hundreds of members." },
        { title: "maths tutor, Academia do Futuro", meta: "2014 – 2016 · Lisbon", body: "Free tutoring for children at risk of leaving school." },
        {
          title: "emergence",
          body: "How simple local rules become flocks, networks and communities. Seven rules fit on a line each, and none of them mentions the pattern it produces.",
          formulas: [
            { name: "flocking (boids)", expr: "v ← v + a·cohesion + b·separation + c·alignment", note: "Each bird looks only at its ~7 nearest neighbours." },
            { name: "game of life", expr: "survive if n ∈ {2, 3}, born if n = 3", note: "n counts live neighbours. Everything else dies or stays empty." },
            { name: "rule 110", expr: "sₜ₊₁(i) = f( sₜ(i−1), sₜ(i), sₜ(i+1) )", note: "One byte of rule, and it can compute anything." },
            { name: "chaos from one line", expr: "xₙ₊₁ = r · xₙ · (1 − xₙ)", note: "Steady for small r, chaotic past r ≈ 3.57." },
            { name: "segregation (Schelling)", expr: "move if like / neighbours < τ", note: "A mild τ ≈ 1/3 already sorts a whole city." },
            { name: "synchrony (Kuramoto)", expr: "dθᵢ/dt = ωᵢ + (K/N) · Σⱼ sin(θⱼ − θᵢ)", note: "Fireflies lock in step once K passes a threshold." },
            { name: "rich get richer", expr: "P(link to i) ∝ kᵢ", note: "Hubs grow, and the degrees follow P(k) ~ k⁻³." },
          ],
        },
        { title: "music as code", url: "https://soundcloud.com/ariel-quixote", body: "Songs as short programs that loop, build and fall away." },
        { title: "making with hands", body: "Learning stone, wood and soil as slowly as the screen work is fast, with a pull toward rural Portugal." },
        { title: "active hope", url: "https://www.activehope.info/", meta: "Joanna Macy & Chris Johnstone · Active Hope (2012, revised 2022)", body: "Choosing to act as if the good outcome is possible, and tending the small things that make it likelier. The idea comes from Joanna Macy, who wrote Active Hope with Chris Johnstone: hope as something you do, not something you wait to feel." },
      ],
    },
  ],
  links: [
    { label: "linkedin", url: "https://www.linkedin.com/in/alexandrequiterio/" },
    { label: "github", url: "https://github.com/alex-quiterio" },
    { label: "substack", url: "https://substack.com/@arielquixote" },
    { label: "soundcloud", url: "https://soundcloud.com/ariel-quixote" },
    { label: "x", url: "https://x.com/ariel_quixote" },
    { label: "email", url: `mailto:${personalEmail}` },
  ],
  closingNote:
    "This garden follows the sky over Amsterdam. Move the hour or the season above and the hill, the tree and the light change with it.",
};

export const alexProfileSource: ProfileSource = { load: () => alexProfile };
