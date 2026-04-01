# Database Architecture (Hybrid Design)

## 1. Overview
The My-Quran system utilizes a hybrid database approach to balance structured user data with complex linguistic relationships.

- **PostgreSQL (Relational)**: Stores user accounts, personal reflections, and the 4-quadrant task board.
- **Neo4j (Graph)**: Manages the Quranic text, linguistic roots, and "Tarateel" search relationships.

---

## 2. Relational Schema (PostgreSQL)

### A. Users & Authentication
Stores core user identity.
| Table | Columns |
| :--- | :--- |
| `users` | `id (UUID)`, `email (String)`, `password_hash (Text)`, `created_at (Timestamp)` |

### B. Reflections (Sjood Fikri)
Stores private, distraction-free insights.
| Table | Columns |
| :--- | :--- |
| `reflections` | `id (UUID)`, `user_id (FK)`, `ayah_id (UUID)`, `pure_thought (Text)`, `snoozed_until (Timestamp)` |

### C. Action Board (4-Quadrants)
Stores the practical application tasks.
| Table | Columns |
| :--- | :--- |
| `tasks` | `id (UUID)`, `user_id (FK)`, `ayah_id (UUID)`, `quadrant (Enum)`, `content (Text)`, `status (Enum)` |

---

## 3. Graph Schema (Neo4j)

### A. Nodes
- `(:Surah)`: `{id, name, total_verses}`
- `(:Ayah)`: `{id, index, text_uthmani}`
- `(:Root)`: `{id, value (e.g., 'ع ل م')}`
- `(:Word)`: `{id, text, pos_in_ayah}`

### B. Relationships
- `(:Surah)-[:HAS_AYAH]->(:Ayah)`
- `(:Ayah)-[:CONTAINS]->(:Word)`
- `(:Word)-[:DERIVED_FROM]->(:Root)`

---

## 4. Engineering Rules

### Treasure Unlocking Logic
- **Condition**: A "Treasure" task can only be saved if the user has at least one "Achieved" task in the `Command`, `Prohibition`, or `Penalty` quadrants for that same Ayah/Root.

### Linguistic Integrity
- **Rule**: The `text_uthmani` field in the `Ayah` node is Read-Only and must match the official Uthmanic character codes exactly.
