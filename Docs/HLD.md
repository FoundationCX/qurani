# High-Level Design (HLD) - My-Quran

## 1. Executive Summary

**My-Quran** is a digital "Zen Mode" system designed to transform the user's interaction with the Quran from rote reading to a deep, engineering-style reflection and practical application. Based on Dr. Ahmed Emara's psychological and energetic methodology, the platform provides a distraction-free environment ("Sjood Fikri") for individual study, rooted in linguistic root analysis ("Tarateel") and actionable task management.

---

## 2. System Architecture

The system follows a modern, decoupled architecture with a focus on high-performance search and responsive design.

```mermaid
graph TD
    subgraph "Frontend (Web/Mobile)"
        UI[Zen Mode UI - React/Next.js]
        State[State Management - Tanstack Query]
    end

    subgraph "Backend Services"
        API[Node.js/Go API Gateway]
        RootEngine[Tarateel Root Engine]
        ActionService[4-Quadrant Task Service]
    end

    subgraph "Data Layer (Hybrid Architecture)"
        Postgre[(PostgreSQL - User Data & Tasks)]
        Neo4j[(Neo4j - Uthmanic Roots & Relationships)]
    end

    UI <--> API
    API <--> RootEngine
    API <--> ActionService
    RootEngine <--> Neo4j
    ActionService <--> Postgre
```

---

## 3. Technology Stack

| Component | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | Next.js (React) | High-performance, SEO-friendly, and supports complex interactive UIs. |
| **Styling** | Vanilla CSS / CSS Modules | Maximum control over the "Zen Mode" aesthetic and Uthmanic typography. |
| **Linguistic DB** | Neo4j (Graph DB) | Efficiently handles complex relationships between verses, roots, and linguistic signs. |
| **User Data DB** | PostgreSQL | Ensures ACID compliance for user reflections, tasks, and progress. |
| **API Layer** | Node.js (TypeScript) | Scalable and integrates well with PostgreSQL/Neo4j drivers. |
| **Typography** | KFGQPC Uthmanic Script | The official standard for authentic Uthmanic rendering. |

---

## 4. Key Component Models

### A. Quran Reader & Focus Workspace (Sjood Fikri)
*   **Purpose**: Distraction-free reading and note-taking.
*   **Logic**:
    *   **Lazy Loading**: Verses are fetched on demand as the user scrolls.
    *   **Text Rendering**: Pure Uthmanic script (no interpretations/translations).
    *   **Reflection Isolation**: "Pure Thought" field is stored per-user, per-verse.

### B. Tarateel Root Engine
*   **Purpose**: Collect and visualize all verses sharing the same linguistic root.
*   **Logic**:
    *   **Root Extraction**: Uses a pre-indexed mapping of words to their roots.
    *   **Timeline View**: Displays verses sequentially to help the user derive comprehensive meanings.

### C. 4-Quadrant Action Board (Action Manager)
*   **Purpose**: Convert insights into daily tasks.
*   **Quadrants**:
    1.  **Penalties (Red)**: Negative behaviors to stop immediately.
    2.  **Prohibitions (Orange)**: Warnings to avoid.
    3.  **Commands (Green)**: Positive actions to implement.
    4.  **Treasures (Gold)**: Cosmic laws and deep insights.

---

## 5. Core Business Rules & Algorithms

### BR-01: Treasure Unlocking Mechanism (The Logic of Growth)
> [!IMPORTANT]
> To prevent "information overload" without application, Cosmic Laws (Treasures) are locked until the user acts.

*   **Algorithm**:
    ```pseudo
    IF User.TryAddTreasure(Ayah_ID):
      COUNT CompletedActions = DB.Query(
        SELECT COUNT(*) FROM Tasks 
        WHERE User_ID == CurrentUser 
        AND Ayah_ID == Ayah_ID 
        AND Status == 'Achieved'
      )
      IF CompletedActions > 0:
        SAVE Treasure()
      ELSE:
        RETURN Error("Action Required to Unlock Treasure")
    ```

### BR-02: Consciousness Snooze (The Logic of Readiness)
*   **Mechanism**: Allows users to "Snooze" difficult verses. The verse is hidden from the active view and returns only after a predefined period (e.g., 7-30 days) to allow for consciousness growth.

---

## 6. Design System (Zen Mode)

*   **Palette**: Dark Slate (`#121212`), Off-White (`#F0F0F0`), Muted Gold (`#D4AF37`).
*   **Typography**:
    -   **Primary Quranic**: KFGQPC Uthmanic (Main body).
    -   **Interface**: Cairo or IBM Plex Sans Arabic (Modern, clean).
*   **Aesthetics**: No unnecessary borders, minimal icons, smooth transitions (Fade-in/out for Snooze).

---

## 7. Security & Isolation

*   **Privacy**: All "Personal Reflections" are encrypted at rest. Users have solitary access to their own "Sjood Fikri" logs.
*   **Integrity**: The Uthmanic text table is **Read-Only** to prevent corrupting the visual script codes.

---
