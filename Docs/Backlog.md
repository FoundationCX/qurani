# Development Backlog - My-Quran

This backlog provides a prioritized roadmap for the technical implementation of the My-Quran platform.

---

## Sprint 0: Infrastructure & DevOps (Week 1)
*Goal: Establish a production-ready development environment.*

| Task ID | Component | Task Description | Priority |
| :--- | :--- | :--- | :--- |
| `S0.1` | DevOps | Initialize Git repository with `main` and `develop` branches. | High |
| `S0.2` | DevOps | Configure CI/CD pipeline (GitHub Actions) for linting and automated deployments. | High |
| `S0.3` | Infrastructure | Provision Staging/Production environments (Vercel + Docker). | Medium |
| `S0.4` | Infrastructure | Set up Environment Variables & Secret Management. | High |
| `S0.5` | Docs | Design System Initial Setup (Typography, Color Tokens in CSS). | Medium |

---

## Sprint 1: Technical Foundation (Weeks 2-3)
*Goal: Core application shell and database connectivity.*

| Task ID | Component | Task Description | Priority |
| :--- | :--- | :--- | :--- |
| `S1.1` | Frontend | Initialize Next.js 15 project with TypeScript & Tailwind CSS. | High |
| `S1.2` | Backend | Configure PostgreSQL (Prisma/Drizzle) & Neo4j drivers. | High |
| `S1.3` | Frontend | Implement Uthmanic Font rendering & responsive Layouts. | High |
| `S1.4` | Auth | Implement User Authentication (Supabase Auth or NextAuth.js). | High |
| `S1.5` | State | Global state setup (Zustand) for Zen Mode & Current Verse tracking. | Medium |

---

## Sprint 2: The Reading & Reflection Experience (Weeks 4-5)
*Goal: Distraction-free reading and personal insights.*

| Task ID | Component | Task Description | Priority |
| :--- | :--- | :--- | :--- |
| `S2.1` | Frontend | Quran Reader UI with lazy-loading verse list. | High |
| `S2.2` | Feature | **Sjood Fikri**: Focus Mode UI (Blank Slate Workspace). | High |
| `S2.3` | API | CRUD endpoints for Personal Reflections (PostgreSQL). | Medium |
| `S2.4` | UI/UX | Implement Side-bar navigation & Surah/Juz filtering. | Medium |
| `S2.5` | Logic | **Consciousness Snooze**: Implementation of the Snooze timer logic. | Medium |

---

## Sprint 3: The Tarateel Linguistic Engine (Weeks 6-7)
*Goal: Root-based search and linguistic connectivity.*

| Task ID | Component | Task Description | Priority |
| :--- | :--- | :--- | :--- |
| `S3.1` | Data | Data Ingestion Script for linguistic dataset (Roots mapping to Ayahs). | High |
| `S3.2` | Graph | Build Neo4j relationships: `(Ayah)-[:CONTAINS]->(Word)-[:DERIVED_FROM]->(Root)`. | High |
| `S3.3` | API | **Tarateel Engine API**: Fetch all verses by Root traversal. | High |
| `S3.4` | Frontend | **Timeline View**: Vertical feed ofverses sharing a root. | Medium |
| `S3.5` | Design | Interactive Word Highlighting (Highlight Root-derived words). | Low |

---

## Sprint 4: Action Board & Governance (Weeks 8-9)
*Goal: Practical application and rule-based progression.*

| Task ID | Component | Task Description | Priority |
| :--- | :--- | :--- | :--- |
| `S4.1` | Feature | **Action Board**: Kanban UI for 4-Quadrant tasks. | High |
| `S4.2` | Logic | **Treasure Unlocking**: Algorithm to check prerequisites for cosmic insights. | High |
| `S4.3` | Feature | **Muhkamat Linker**: Graph-based backlinking for verse anchoring. | Medium |
| `S4.4` | UX | Drag-and-Drop support for converting reflections to tasks. | Medium |
| `S4.5` | Polish | Final application optimization, performance audit, and SEO. | Medium |
