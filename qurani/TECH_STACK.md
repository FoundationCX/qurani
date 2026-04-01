# My-Quran: MVP Tech Stack & Rationale

This document outlines the technical decisions and architecture of the "Qurani" MVP, focusing on a "fast and light" development experience while maintaining the spiritual "Zen Mode" vision.

## 1. Unified Architecture
We transitioned from a multi-service architecture (React + Firebase + PostgreSQL + Neo4j) to a **Unified Next.js 16 + SQLite** stack.

### 2. The Tech Stack
| Component | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | **Next.js 16 (App Router)** | **Why?** It combines frontend and backend. By using Server Components and Server Actions, we talk directly to the database without needing a separate API layer or Express server. |
| **Database** | **SQLite (Better-Sqlite3)** | **Why?** Replaced PostgreSQL/Neo4j to eliminate local resource overhead. SQLite is a zero-config, single-file DB that's extremely fast for the ~6k verses of the Quran. |
| **ORM** | **Drizzle ORM** | **Why?** We swapped Supabase/Prisma for Drizzle. It's the lightest TypeScript ORM, providing full type-safety with zero runtime performance penalty. |
| **Typography** | **KFGQPC Uthmanic** | **Why?** Strict adherence to the authentic Uthmanic script for the "Tarateel" (Root Analysis) methodology. |

---

## 3. Key Design Decisions

### Consolidating Data (Postgres & Neo4j -> SQLite JSON)
Instead of two databases (Relational + Graph), we consolidated all linguistic roots into a **JSON column** within SQLite. This mimics the "Tarateel Engine" search requirements using native `json_each` functions, making the stack much easier to maintain and deploy.

### Strictly Uthmani
We removed all translation and interpretation logic. The "Zen Mode" focuses on the direct, energetic impact of the original Quranic text ("Sjood Fikri"). This reduces UI bloat and enforces the spiritual methodology.

### Zero-Docker Development
By using SQLite instead of cloud-hosted or containerized databases, the entire project is self-contained. It can be cloned and run instantly with `npm run dev` without needing to install or manage background services.

---

## 4. Feature Implementation
- **ZenReader**: Vertical scroll with Uthmanic font and word-by-word hover detection.
- **Sjood Fikri (Focus Mode)**: Integrated Server Actions to save personal insights and task quadrants.
- **Tarateel Engine**: Pre-seeded word-by-word root data for Surah Al-Fatiha, searchable via SQLite JSON functions.
