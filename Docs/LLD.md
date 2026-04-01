# Low-Level Design (LLD) - My-Quran

## 1. Database Schema Specifications

### A. PostgreSQL (Relational - User Data & Tasks)
Focuses on ACID-compliant storage for user actions and progress.

#### `users`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, DEFAULT gen_random_uuid() | Unique User ID |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User Email |
| `password_hash` | TEXT | NOT NULL | Hashed Auth |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Account Creation |

#### `reflections` (Sjood Fikri)
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK | Unique ID |
| `user_id` | UUID | FK -> users.id | Owner |
| `ayah_id` | UUID | NOT NULL | Target Verse |
| `pure_thought` | TEXT | NOT NULL | The distraction-free insight |
| `snoozed_until` | TIMESTAMP | NULLABLE | Timer for consciousness growth |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Timestamp |

#### `tasks` (Action Board)
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK | Unique Task ID |
| `user_id` | UUID | FK -> users.id | Owner |
| `ayah_id` | UUID | NOT NULL | Associated Verse |
| `quadrant` | ENUM | (Penalty, Prohibition, Command, Treasure) | 4-Quadrant Category |
| `content` | TEXT | NOT NULL | Actionable behavior |
| `status` | ENUM | (Pending, Achieved) | Progress State |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last modified |

---

### B. Neo4j (Graph - Linguistic Relationships)
Focuses on the "Tarateel" (Root Search) and linguistic structure.

#### Nodes
*   `Surah`: `{id: Integer, name: String, verses: Integer}`
*   `Ayah`: `{id: UUID, index: Integer, text_uthmani: String}`
*   `Root`: `{id: String, value: String (e.g. "زكوا")}`

#### Relationships
*   `(Surah)-[:HAS_AYAH]->(Ayah)`
*   `(Ayah)-[:HAS_ROOT]->(Root)`
*   `(Ayah)-[:PRECEDES]->(Ayah)` (For sequential reading)

---

## 2. API Specifications

### Base URL: `/api/v1`

| Method | Endpoint | Payload | Response | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/quran/surah/:id` | Query: `limit`, `offset` | `{verses: Array}` | Fetch verses with lazy loading. |
| `GET` | `/tarateel/:root` | N/A | `{verses: Array}` | Graph traversal for all verses sharing a root. |
| `POST` | `/reflections` | `{ayah_id, pure_thought}` | `{reflection: Object}` | Store a new insight. |
| `POST` | `/tasks` | `{ayah_id, quadrant, content}`| `{task: Object}` | Create task (See logic below). |
| `PATCH` | `/tasks/:id` | `{status: 'Achieved'}` | `{task: Object}` | Mark task as done to unlock treasures. |

---

## 3. Component Architecture (Next.js)

### Container: `ZenReader`
*   **State**: `currentSurah`, `activeAyah`, `isZenMode`.
*   **Purpose**: Manages the distraction-free environment and scroll position.

### Component: `AyahDisplay`
*   **Props**: `textUthmani`, `index`, `onLongPress`.
*   **Logic**: Uses `KFGQPC Uthmanic` font. Renders hover triggers for root analysis.

### Component: `TarateelTimeline`
*   **State**: `rootVerses` (fetched from Neo4j).
*   **UI**: Vertical list of `AyahDisplay` cards, highlighting the specific root-derived word.

### Component: `ActionBoard`
*   **UI**: 4 Kanban columns (Color-coded).
*   **Features**: Drag and Drop support using `dnd-kit`.

---

## 4. Service Logic (Algorithms)

### Treasure Unlocking Logic
```typescript
async function unlockTreasure(userId: string, ayahId: string) {
  // Check if there is at least one 'Achieved' task for this verse/root
  const completedActions = await db.tasks.count({
    where: {
      user_id: userId,
      ayah_id: ayahId,
      status: 'Achieved',
      quadrant: { in: ['Command', 'Prohibition', 'Penalty'] }
    }
  });

  if (completedActions === 0) {
    throw new Error("Action required to unlock Cosmic Knowledge (Treasure).");
  }
}
```

---

## 5. Caching Strategy (Redis)

> [!TIP]
> Use Redis to cache the "Uthmanic Text" and "Root Mappings" since they are persistent and read-heavy.

*   **Cache Keys**:
    *   `quran:surah:{id}`: Serialized JSON of verses.
    *   `tarateel:root:{value}`: Pre-calculated list of Verse IDs for a given root.
*   **TTL**: Since the Quran text is immutable, the TTL can be effectively "Infinite" or keyed to software version updates.

---

## 6. Error Handling

*   **Linguistic Integrity**: Validation interceptor to ensure `text_uthmani` is never modified.
*   **Privacy**: Row-Level Security (RLS) in PostgreSQL ensures users only see their own `reflections` and `tasks`.

---

## 7. Linguistic Graph Model & Root Search Detail

### A. Graph Structure (Neo4j)
To power the **Tarateel Engine**, the graph moves from "static text" to "connected DNA".

*   **Nodes**:
    *   `(:Ayah)`: Unique container for each verse.
    *   `(:Word)`: Specific instance of a word (e.g., position 4 in Ayah 26).
    *   `(:Root)`: The 3-letter origin (e.g., `ع ل م`).
*   **Relationships**:
    *   `(:Ayah)-[:CONTAINS {index: Int}]->(:Word)`
    *   `(:Word)-[:DERIVED_FROM]->(:Root)`

### B. The "Tarateel" (Root) Query
```cypher
MATCH (clickedWord:Word {id: $wordId})-[:DERIVED_FROM]->(r:Root)
MATCH (r)<-[:DERIVED_FROM]-(relatedWords:Word)<-[:CONTAINS]-(ayahs:Ayah)
RETURN ayahs, relatedWords
ORDER BY ayahs.index ASC
```

---

## 8. Data Ingestion & Pipeline (ETL)

### A. Source Data Requirements
Use a **Word-by-Word Quranic Metadata** source (e.g., Quranic Corpus) providing:
- `AyahID`, `WordText (Uthmani)`, `RootValue`, `WordPosition`.

### B. The Ingestion Process (The "Builder")
A one-time **Batch Import Script** (Python/Node.js) performs the following Cypher logic:

1.  **Root Uniqueness**: `MERGE (r:Root {id: $root_value})`
2.  **Verse Creation**: `MERGE (a:Ayah {id: $ayah_id})`
3.  **Word Creation**: `CREATE (w:Word {text: $word_text, uthmani_code: $word_code})`
4.  **Relationship Mapping**:
    - `CREATE (a)-[:CONTAINS {position: $pos}]->(w)`
    - `CREATE (w)-[:DERIVED_FROM]->(r)`

> [!CAUTION]
> **BR-03 (Uthmanic Character Integrity)**: During ingestion, the script MUST NOT simplify or "normalize" the `uthmani_code`. The **Root** node handles the simplified indexing, while the **Word** node preserves the sacred visual script.
