# DevTask Hub — Engineering Sprint & Release Orchestrator (End-Term Project)

**Student:** Medeu Seidali  
**Live App:** [https://YOUR-VERCEL-APP.vercel.app](https://YOUR-VERCEL-APP.vercel.app)  
**GitHub Repo:** [https://github.com/Medeu06/devtask-hub-endterm](https://github.com/Medeu06/devtask-hub-endterm)

---

## Project Description

**DevTask Hub (Sprint & Release Orchestrator)** is an installable Progressive Web App (PWA) for engineering teams to manage software tasks, plan release sprints, and allocate engineering capacity across active deployments.

### Core Capabilities
1. **Tasks Catalog (Primary Resource — 120 Records):** API-level search, 5 functional filters (`category`, `status`, `priority`, `assignee`, `sprintId`), multi-field sorting (`newest`, `title`, `estimatedHours`, `priority`), configurable pagination (`6`, `9`, `12`, `18` items per page), debounced search input, URL query parameter synchronization (`useSearchParams`), and stale-request protection.
2. **Releases & Sprints Manager (Secondary Resource — Full CRUD):** Create, read, update, and delete software release cycles with form validation, capacity hour budgets, target dates, and persistent storage across reloads.
3. **Sprint Allocation & Readiness Engine (Custom Business Feature):** Connects **Tasks** and **Sprints**. Assigning a task to a sprint validates remaining capacity hours, transitions task status automatically, calculates capacity load and delivery risk score, and logs an allocation record visible in both the Sprint Board, Task Details, and Analytics Dashboard.
4. **Firebase Authentication & User-Isolated Personalization:** Email/Password registration (with strict complexity validation: 8+ chars, number, special character), Google Sign-In, protected routes (`/dashboard`, `/profile`), and user-specific persistent bookmarks with personal notes and allocation history isolated per Firebase `uid`.
5. **PWA & Offline Support:** Web App Manifest (`manifest.json`), Service Worker (`public/sw.js`) with Cache-First and Network-First caching strategies, update banner, live Online/Offline indicator, and dedicated `/offline` fallback page.

---

## Environment Variables

Create a `.env.local` file in the root directory based on `.env.example`:

| Variable | Description |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID |
| `VITE_CACHE_TTL_MS` | Client cache TTL in milliseconds (default `60000`) |
| `VITE_API_DELAY` | Simulated async API latency in ms (default `220`) |

---

## API & Data Architecture (`src/services/`)

All persistence and data transformations are isolated inside `src/services/` (zero direct `localStorage` access in UI components):

- **`tasksApi.js` (Resource 1 — Tasks):**
  - `getTasks({ q, category, status, priority, assignee, sprintId, sortBy, page, pageSize })`: Asynchronous Promise-based query engine performing API-level filtering, sorting, and pagination over 120 initial tasks + persisted mutations.
  - `getTaskById(id)`: Fetches individual task details separately with 9 domain fields.
  - `createTask`, `updateTask`, `deleteTask`, `resetAllTasks`: Full CRUD with automatic cache invalidation.
- **`sprintsApi.js` (Resource 2 — Releases/Sprints & Resource 3 — Sprint Allocations):**
  - `getSprints()`, `createSprint()`, `updateSprint()`, `deleteSprint()`: Full CRUD for release cycles.
  - `assignTaskToSprint({ taskId, sprintId, roleNote })` & `unassignTaskFromSprint(taskId)`: Custom business workflow validating capacity hours, updating task assignment & status, computing risk score, and storing allocation records.
- **`userProfileService.js` (Personalized User State):**
  - Isolates bookmarks, personal task notes, and allocation activity per authenticated Firebase `uid` (while keeping temporary guest preferences separate).

---

## State Management & Custom Hooks

- **Redux Toolkit (`src/store/`):** `configureStore` with 3 slices (`tasksSlice`, `sprintsSlice`, `workspaceSlice`), `createAsyncThunk` operations, and memoized `createSelector` analytics.
- **Custom Hooks (`src/hooks/`):**
  - `useDebounce`: Delays rapid search input updates.
  - `useTaskCatalog`: Manages URL query sync, debounced search, pagination, and Redux `fetchTasks` dispatching.
  - `useSprintOrchestrator`: Encapsulates sprint CRUD, task-to-sprint allocation workflows, and user bookmark notes.
  - `usePWA`: Handles Service Worker lifecycle, update prompts, installation prompt, and online/offline events.

---

## Setup & Local Run

```bash
git clone [https://github.com/Medeu06/devtask-hub-endterm.git](https://github.com/Medeu06/devtask-hub-endterm.git)
cd devtask-hub-endterm
cp .env.example .env.local
npm install
npm run dev
