// Single source of truth for portfolio content. Edit here, not in components.

export const profile = {
  name: "Maruf Nadaf",
  role: "Computer Science undergraduate",
  headline: "I build AI systems, real-time data pipelines and quantitative models.",
  summary:
    "B.Tech CSE student (2027) and freelance Research Software Engineer at Nanjing University's School of Astronomy and Space Science. I like problems where data arrives fast, uncertainty is high and the model has to be right.",
  location: "Pune, India",
  status: "Open to internships and graduate roles",
  email: "maruffnadaf@gmail.com",
  links: {
    github: "https://github.com/MarufxAlchemist",
    linkedin: "https://www.linkedin.com/in/maruf-nadaf/",
    resume: "/resume.pdf",
  },
};

export type DemoKind = "alerts" | "risk" | "exchange";

export interface Project {
  id: string;
  index: string;
  title: string;
  tagline: string;
  date: string;
  category: string;
  points: string[];
  stack: string[];
  metrics: { value: string; label: string }[];
  links: { label: string; href: string }[];
  demo: DemoKind;
}

export const projects: Project[] = [
  {
    id: "astrosentinel",
    index: "01",
    title: "AstroSentinel",
    tagline: "Cosmic alert system for multi-messenger astronomy",
    date: "Jul 2026",
    category: "AI · Real-time systems",
    points: [
      "Ingests, processes and visualises astronomical alerts (GRBs, gravitational waves, FRBs, neutrinos, Einstein Probe) in real time.",
      "LLM-powered correlation engine built on Google Gemini links related events through temporal and metadata analysis and writes correlation summaries.",
      "Microservice architecture with REST APIs, historical data pipelines, event normalisation, deduplication and an interactive dashboard.",
    ],
    stack: ["FastAPI", "Apache Kafka", "PostgreSQL", "Docker", "WebSockets", "Gemini", "React", "TypeScript", "Express.js"],
    metrics: [
      { value: "5", label: "alert streams" },
      { value: "LLM", label: "correlation engine" },
      { value: "Live", label: "WebSocket dashboard" },
    ],
    // TODO: replace with the AstroSentinel repository URL.
    links: [{ label: "GitHub", href: "https://github.com/MarufxAlchemist" }],
    demo: "alerts",
  },
  {
    id: "systemic-risk",
    index: "02",
    title: "Systemic Risk Engine",
    tagline: "Regime-switching Monte Carlo simulation for Indian equities",
    date: "Apr 2026",
    category: "Quantitative finance · ML",
    points: [
      "Combines 3-state Hidden Markov Model regime detection, eigenvector-centrality contagion propagation and 5,000-path GBM Monte Carlo.",
      "Computes 95% VaR and CVaR across 10 Indian equities.",
      "Fuses FinBERT transformer sentiment into live µ/σ overrides; ships as a Docker Compose pipeline with HuggingFace volume caching.",
    ],
    stack: ["Python", "HMM", "NumPy", "Pandas", "FinBERT", "HuggingFace", "Docker Compose"],
    metrics: [
      { value: "5,000", label: "simulated paths" },
      { value: "3", label: "market regimes" },
      { value: "95%", label: "VaR / CVaR" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/MarufxAlchemist/Regime-Switching-Monte-Carlo-Simulation" },
    ],
    demo: "risk",
  },
  {
    id: "loreshire",
    index: "03",
    title: "Loreshire",
    tagline: "Peer-to-peer book exchange platform",
    date: "Jul 2025",
    category: "Full-stack web",
    points: [
      "Full-stack platform with authentication, book listings and real-time chat that has carried 1,000+ messages.",
      "Responsive dashboard and profile management.",
      "Deployed on Vercel with GitHub-based CI/CD for reliable releases.",
    ],
    stack: ["Next.js", "React", "Firebase", "Vercel", "CI/CD"],
    metrics: [
      { value: "1,000+", label: "real-time messages" },
      { value: "P2P", label: "exchange model" },
      { value: "CI/CD", label: "on Vercel" },
    ],
    // TODO: replace with the Loreshire repository and live site URLs.
    links: [{ label: "GitHub", href: "https://github.com/MarufxAlchemist" }],
    demo: "exchange",
  },
];

export interface TimelineEntry {
  period: string;
  title: string;
  org: string;
  kind: "work" | "education";
  points?: string[];
}

export const timeline: TimelineEntry[] = [
  {
    period: "Apr 2026 — Present",
    title: "Research Software Engineer (Freelance)",
    org: "School of Astronomy and Space Science, Nanjing University",
    kind: "work",
    points: [
      "Developing AstroSentinel, an AI-powered real-time astronomy platform (FastAPI, Kafka, PostgreSQL, Docker, React).",
      "Built an LLM-powered correlation engine with Google Gemini for automated event analysis.",
      "Engineer APIs, data pipelines and real-time processing; weekly technical meetings with researchers.",
    ],
  },
  {
    period: "2023 — 2027",
    title: "B.Tech, Computer Science and Engineering",
    org: "Padmabhooshan Vasantraodada Patil Institute of Technology",
    kind: "education",
  },
  {
    period: "2021 — 2023",
    title: "Higher Secondary Certificate",
    org: "Modern College of Arts, Science and Commerce",
    kind: "education",
  },
];

export interface JourneyStop {
  badge: string;
  short: string;
  place: string;
  role: string;
  period: string;
  kind: "Work" | "Education" | "Milestone";
  text: string;
  tags?: string[];
}

/** Newest first; the Journey page stacks these with the newest on top. */
export const journey: JourneyStop[] = [
  {
    badge: "Now",
    short: "NJU",
    place: "Nanjing University",
    role: "Research Software Engineer (Freelance)",
    period: "Apr 2026 — Present",
    kind: "Work",
    text: "At the School of Astronomy and Space Science I build AstroSentinel, an AI-powered real-time platform for multi-messenger alerts, including an LLM correlation engine on Google Gemini. I engineer the APIs, data pipelines and real-time processing, and meet the researchers every week.",
    tags: ["FastAPI", "Kafka", "PostgreSQL", "Docker", "React", "Gemini"],
  },
  {
    badge: "2026",
    short: "UIDAI",
    place: "UIDAI Data Hackathon",
    role: "Selected individual participant",
    period: "2026",
    kind: "Milestone",
    text: "Selected as an individual participant in a national-level data hackathon.",
    tags: ["Data analysis"],
  },
  {
    badge: "2024",
    short: "SIH",
    place: "Smart India Hackathon (internal round)",
    role: "First runner-up · team lead",
    period: "2024",
    kind: "Milestone",
    text: "Led a team of six to first runner-up at the institution-level round of Smart India Hackathon.",
    tags: ["Leadership", "Teamwork"],
  },
  {
    badge: "2023",
    short: "PVPIT",
    place: "Padmabhooshan Vasantraodada Patil Institute of Technology",
    role: "B.Tech, Computer Science and Engineering",
    period: "2023 — 2027",
    kind: "Education",
    text: "Undergraduate degree in Computer Science and Engineering, alongside projects in quantitative finance, AI and full-stack web.",
  },
  {
    badge: "2021",
    short: "MCASC",
    place: "Modern College of Arts, Science and Commerce",
    role: "Higher Secondary Certificate",
    period: "2021 — 2023",
    kind: "Education",
    text: "Higher Secondary Certificate, the step before engineering.",
  },
];

export const achievements = [
  { title: "UIDAI Data Hackathon 2026", detail: "Selected individual participant in a national-level data hackathon" },
  { title: "Smart India Hackathon 2024 (internal)", detail: "First runner-up at institution level; led a team of 6" },
  { title: "C++ Bootcamp", detail: "8th rank in a Codeforces problem-solving contest" },
  { title: "NVIDIA DLI", detail: "Getting Started with AI on Jetson Nano" },
  { title: "Google Data Analytics", detail: "Programming Foundations certification" },
  { title: "Forage × Accenture", detail: "Data Analytics and Visualization job simulation" },
];

export const skills = [
  { group: "Languages", items: ["Python", "SQL", "C++", "TypeScript"] },
  { group: "AI / ML", items: ["LLMs", "PyTorch", "TensorFlow", "Scikit-learn", "HuggingFace", "Pandas", "NumPy", "Matplotlib"] },
  { group: "Backend & Data", items: ["FastAPI", "Apache Kafka", "Node.js", "PostgreSQL", "MongoDB", "MySQL"] },
  { group: "Frontend", items: ["React 18", "Next.js", "TypeScript", "Tailwind CSS"] },
  { group: "Cloud & Tools", items: ["Docker", "AWS", "GCP", "Git", "Tableau"] },
];
