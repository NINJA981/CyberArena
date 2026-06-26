# CyberArena

**Interactive cyber attack simulation engine** — import an application architecture, build a virtual enterprise network, and watch autonomous Red Team and Blue Team agents battle in real time.

> Import → Build Virtual Network → Run Simulation → Observe → Replay → Learn

[![Repository](https://img.shields.io/badge/GitHub-NINJA981%2FCyberArena-181717?logo=github)](https://github.com/NINJA981/CyberArena)

---

## What CyberArena Is (and Isn't)

| CyberArena **is** | CyberArena **is not** |
|---|---|
| A deterministic simulation engine with a live network graph | A vulnerability scanner |
| A digital twin of your app topology | An AI wrapper that replaces logic with LLM calls |
| A training and demo platform for attack paths | A static PDF security report |

Traditional tools answer: *What CVEs exist?*

CyberArena answers: *How would an attacker chain weaknesses together, propagate through the system, and how do defensive actions change the outcome?*

---

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Browser (React 19)"]
        Landing["Landing Page /"]
        Console["Mission Console /console"]
        UI["Network Graph · Agent Feed · Timeline · Analytics"]
    end

    subgraph Engine["Simulation Engine (Client-Side)"]
        Store["simStore — reactive state"]
        Script["scenario.ts — scripted attack timeline"]
        Metrics["CRS · threat level · win/loss metrics"]
    end

    subgraph Server["TanStack Start Server Functions"]
        Scaffold["scaffolder.ts — write arena files"]
        Scan["scanner.ts — SAST rule evaluation"]
    end

    subgraph Workspace["Arena Workspace"]
        Files["arena/{template}/ — per-node config files"]
    end

    subgraph AI["AI Referee (Optional)"]
        Gemini["Gemini 2.5 Flash — post-mortem report"]
    end

    Landing --> Console
    Console --> UI
    UI --> Store
    Store --> Script
    Store --> Metrics
    Console --> Scaffold
    Console --> Scan
    Scaffold --> Files
    Scan --> Files
    Scan --> Store
    Store -.->|"after simulation"| Gemini
```

---

## System Layers

```mermaid
graph LR
    subgraph Presentation
        A[Landing Page]
        B[Console UI]
        C[shadcn/ui + Tailwind v4]
    end

    subgraph Application
        D[TanStack Router]
        E[useSimulation hook]
        F[Server Functions]
    end

    subgraph Domain
        G[Simulation Store]
        H[Scenario Script]
        I[SAST Scanner]
        J[File Scaffolder]
    end

    subgraph Data
        K[In-Memory Sim State]
        L[Arena File Workspace]
    end

    A --> D
    B --> E
    E --> G
    G --> H
    F --> I
    F --> J
    I --> L
    J --> L
    G --> K
```

---

## Core Workflow

```mermaid
sequenceDiagram
    actor User
    participant Console as Mission Console
    participant Scaffold as Scaffolder
    participant Scanner as SAST Scanner
    participant Engine as Simulation Engine
    participant AI as AI Referee

    User->>Console: Select architecture template
    Console->>Scaffold: scaffoldWorkspaceFiles(templateId)
    Scaffold->>Scaffold: Write vulnerable config files to arena/
    Console->>Scanner: scanCodebase()
    Scanner->>Scanner: Evaluate each node file against security rules
    Scanner->>Engine: Update node risk/health + scanResults
    User->>Console: Start simulation
    loop Every frame (requestAnimationFrame)
        Engine->>Engine: Advance tSec, apply script steps
        Engine->>Engine: Check protections + scan results (block attacks)
        Engine->>Engine: Recompute CRS metrics
    end
    User->>Console: Pause / scrub timeline / toggle node protections
    User->>Console: Generate AI Report (optional)
    Console->>AI: Summarize logs + timeline + scan findings
    AI->>Console: Markdown incident report
```

---

## How the Simulation Works

### 1. Digital Twin Topology

CyberArena does **not** execute real attacks. It builds a virtual enterprise network representing a typical application stack:

```
Internet → Firewall → Load Balancer → Web Servers → API Gateway → Auth → Database → Internal Services
```

Each node carries:

- **Hostname, OS, services, owner**
- **Risk score** (0–100) and **health** (0–100)
- **Status**: `healthy` → `attacking` → `compromised` → `recovering`
- **Active protections** (WAF, rate limiting, isolation, etc.)

Three architecture templates are supported:

| Template | Stack |
|---|---|
| `mern` | MongoDB, Express, React, Node.js |
| `next-supabase` | Next.js + Supabase |
| `django-postgres` | Django + PostgreSQL |

### 2. Arena Workspace & SAST Scanner

When a template is selected, server functions scaffold intentionally vulnerable configuration files into `arena/{template}/`. Each file maps to a network node (e.g. `client_app_1.jsx` → `web1`, `mongo.conf` → `db1`).

The **SAST scanner** reads these files and evaluates them against deterministic rules:

- Open ingress (`0.0.0.0/0 ALLOW`) → network exposure
- Unrestricted SSH on firewall configs → perimeter weakness
- Missing input sanitization in React components → XSS/SQLi vectors
- Hardcoded credentials in auth files → credential theft

Scan results directly affect simulation outcomes: **secured files deflect Red Team exploits** even if the scripted attack would otherwise succeed.

### 3. Rule-Based Red vs Blue Teams

The simulation engine runs a pre-authored script (`Operation Glass Door`) — a ~90-second attack narrative with timed events:

**Red Team progression:**
```
Recon → Scan → Identify weakness → Exploit → Privilege escalation → Lateral movement → Exfiltration
```

**Blue Team progression:**
```
Detect → Investigate → Contain → Patch → Recover → Monitor
```

Before each attack event, the engine checks:

1. **Code security** — is the mapped arena file patched?
2. **Active protections** — did the user enable WAF, rate limiting, isolation, or secret rotation on that node?

Blocked attacks appear in the agent feed and timeline as Blue Team containment events.

### 4. Metrics (Engine-Calculated, Not AI)

| Metric | Description |
|---|---|
| **CRS** (Cyber Resilience Score) | 0–100 composite score from risk and compromised nodes |
| **Attack / Defense %** | Success rates for Red and Blue agent actions |
| **Assets Protected / Nodes Lost** | Live count of healthy vs compromised nodes |
| **Avg Response Time** | Seconds between Red action and Blue response |
| **Threat Level** | Low → Elevated → High → Critical |
| **Winner** | Red Team, Blue Team, or Contested |

### 5. AI Referee (Optional, Post-Simulation Only)

AI is used **sparingly** — maximum one call after simulation to generate a markdown incident report. The simulation itself is fully deterministic. Without a Gemini API key, a built-in fallback report is generated.

---

## Console Layout

The mission console (`/console`) is a mission-control-style grid:

```
┌──────────┬──────────────┬─────────────────────┬──────────────┐
│          │   TopBar (controls, metrics, speed)              │
│ Sidebar  ├──────────────┼─────────────────────┼──────────────┤
│ (tabs)   │ File Explorer│  Network Topology   │  Agent Feed  │
│          │  (arena/)    │  (interactive graph)│              │
│          │              │                     │ Summary Panel│
│          ├──────────────┴─────────────────────┴──────────────┤
│          │              Timeline (scrub + replay)           │
└──────────┴──────────────────────────────────────────────────┘
```

**Sidebar tabs:** Simulation · Network · Agents · Timeline · Analytics · Reports · Settings

Click any node to open the **Node Control Modal** and toggle active protections (WAF, rate limiting, isolation, etc.) mid-simulation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [TanStack Start](https://tanstack.com/start) (React 19 + SSR) |
| Routing | TanStack Router (file-based routes) |
| Styling | Tailwind CSS v4, shadcn/ui, Framer Motion |
| Charts | Recharts |
| Server | Nitro (Vercel preset) |
| Build | Vite 8 |
| AI (optional) | Google Gemini 2.5 Flash |

---

## Project Structure

```
cyberarena-live/
├── arena/                          # Scaffolder output (per-template workspace files)
│   └── mern/                       # Example: MERN stack vulnerable configs
├── src/
│   ├── components/
│   │   ├── cyberarena/             # Console UI (graph, feed, timeline, views)
│   │   ├── landing/                # Marketing landing page sections
│   │   └── ui/                     # shadcn/ui primitives
│   ├── lib/simulation/
│   │   ├── store.ts                # Simulation engine + state management
│   │   ├── scenario.ts             # Attack script + initial topology
│   │   ├── templates.ts            # Architecture template definitions
│   │   ├── scaffolder.ts           # Server fn: write arena files
│   │   ├── scanner.ts              # Server fn: SAST rule evaluation
│   │   ├── types.ts                # Domain types
│   │   └── useSimulation.ts        # React subscription hook
│   ├── routes/
│   │   ├── index.tsx               # Landing page (/)
│   │   └── console.tsx             # Mission console (/console)
│   ├── server.ts                   # SSR entry + error handling
│   └── styles.css                  # Global styles + design tokens
├── .env.example                    # Environment variable template
├── vite.config.ts                  # Vite + TanStack Start + Nitro (Vercel)
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** 10+

### Install & Run

```bash
git clone https://github.com/NINJA981/CyberArena.git
cd CyberArena
npm install
npm run dev
```

Open [http://localhost:8080](http://localhost:8080) for the landing page, or go directly to [http://localhost:8080/console](http://localhost:8080/console) for the simulation.

### Environment Variables

Copy the example env file and optionally add a Gemini key:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `VITE_GEMINI_API_KEY` | No | Enables AI Referee post-mortem reports. Can also be set at runtime in Settings. |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server on port 8080 |
| `npm run build` | Production build (Nitro + Vercel output) |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |

---

## Deployment

CyberArena is configured for **Vercel** via the Nitro preset:

```bash
npm run build
```

On Vercel, the arena workspace writes to `/tmp/arena/{template}` (serverless-safe). Locally, files are written to `./arena/{template}`.

---

## Node State Machine

```mermaid
stateDiagram-v2
    [*] --> healthy
    healthy --> attacking : Red Team targets node
    attacking --> compromised : Exploit succeeds (no protection)
    attacking --> healthy : Attack blocked
    compromised --> recovering : Blue Team recovery action
    recovering --> healthy : Recovery complete
    compromised --> compromised : Further lateral movement
```

---

## Design Principles

1. **The simulation is the product** — the network graph is the hero UI element.
2. **Deterministic engine first** — AI assists narration, not core logic.
3. **Every visible element has a purpose** — no decorative KPIs or fake analytics.
4. **Mission control aesthetic** — professional, minimal, purposeful (inspired by Palantir, Linear, Grafana).

---

## Roadmap (MVP → Future)

- [x] Virtual enterprise topology with live state transitions
- [x] Rule-based Red/Blue team simulation script
- [x] SAST scanner tied to per-node workspace files
- [x] Mid-simulation protection toggles
- [x] Timeline scrub and replay
- [x] Optional AI post-mortem reports
- [ ] GitHub repository import (auto-detect stack)
- [ ] ZIP upload and architecture inference
- [ ] Persistent simulation history (PostgreSQL)
- [ ] Multi-scenario library

---

## License

This project is open source. See repository settings for license details.

---

<p align="center">
  <strong>CyberArena</strong> — Understand attack paths, not just vulnerabilities.
</p>
