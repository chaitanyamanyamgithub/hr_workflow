# HR Workflow Designer

> A professional-grade, visual drag-and-drop workflow builder for HR administrators.

![HR Workflow Designer](./public/vite.svg)

---

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🏗️ Architecture Overview

```
src/
├── components/
│   ├── nodes/          # 5 custom React Flow node cards
│   ├── forms/          # Per-type config forms + shared primitives
│   ├── sidebar/        # NodePalette, TemplatesPanel, VersionHistory, ComplexityPanel
│   └── sandbox/        # SimulationPanel, AISuggestionPanel
├── store/
│   └── workflowStore.ts   # Zustand store — single source of truth
├── api/                # fetch wrappers (automations, simulate)
├── mocks/              # MSW handlers + seed data
├── types/              # All TypeScript interfaces
└── utils/              # graphValidation, export, urlState
```

---

## 🧠 Key Design Decisions

### Why Zustand over Context API?
The workflow state mutates constantly — on every drag, drop, connect, and keystroke. React Context
re-renders all consumers on any state change. Zustand's selector-based subscriptions ensure only the
components that actually care about a specific slice of state re-render. This is crucial for a
canvas with potentially 30+ nodes where full re-renders would cause visible lag.

### Why MSW over JSON Server?
MSW intercepts at the network layer using a Service Worker. The application code doesn't know it's
hitting a mock — the same `fetch('/automations')` call works in development (via MSW) and production
(via real API) with **zero code changes**. JSON Server would require different base URLs per environment.

### Graph Validation Approach
Two-phase validation:
1. **Structural** — DFS-based cycle detection (same algorithm as topological sort). Runs in O(V+E).
2. **Semantic** — BFS reachability from Start node to catch orphaned nodes. Required field checks
   per node type using Zod schemas.

Errors are annotated directly onto Zustand node data so the canvas nodes visually show error states.

### Dynamic Forms (AutomatedStepForm)
The `AutomatedStepForm` fetches `/automations` on mount, renders an action selector, then
**dynamically builds param input fields** based on the selected action's `params[]` array.
When the action changes, `useWatch` detects the change and clears stale param values via `setValue`.
This prevents stale data from a different action persisting after a switch.

### Undo/Redo via History Stack
A `history[]` array in Zustand stores deep-cloned snapshots of `{nodes, edges}` before every
mutating operation. `historyIndex` is a cursor — undo moves it back, redo moves it forward.
Capped at 50 entries to prevent unbounded memory growth.

---

## ✅ Implemented Features

- [x] **5 Custom Node Types** — Start, Task, Approval, Automated, End — each with distinct visual design
- [x] **Drag-and-drop canvas** — drop nodes from sidebar with position snapping
- [x] **Edge connection validation** — prevents End→Start, duplicate edges
- [x] **Node config forms** — all 5 types with React Hook Form + Zod validation
- [x] **Dynamic AutomatedStep form** — params change based on selected action (key eval criterion)
- [x] **Mock API** — MSW handles GET /automations and POST /simulate
- [x] **Graph validation** — DFS cycle detection, orphaned nodes, required fields
- [x] **Simulation panel** — step-by-step execution log with live canvas node highlighting
- [x] **Undo/Redo** — full history stack (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z)
- [x] **Version snapshots** — save/restore named snapshots with timestamps
- [x] **Export/Import** — JSON round-trip with versioned format
- [x] **Shareable URL** — btoa encoding of full workflow state in URL params
- [x] **AI Suggestion Panel** — keyword-detected workflow structure suggestions
- [x] **3 Pre-built templates** — Onboarding, Leave Approval, Document Verification
- [x] **Complexity panel** — health score, bottleneck detection, estimated duration
- [x] **Dark/Light mode** toggle
- [x] **Minimap + zoom controls**
- [x] **Keyboard shortcuts** — Delete, Ctrl+Z, Ctrl+Y, Ctrl+S
- [x] **Empty canvas state** with interactive hints
- [x] **Status bar** — node/edge count, history position, error count

---

## 🔮 What I'd Add With More Time

1. **Real Gemini API integration** — replace keyword-based suggestions with actual LLM calls
2. **Conditional branching edges** — label edges with conditions (Approved / Rejected)
3. **Node groups** — group related nodes into a collapsible region
4. **Multi-user collaboration** — CRDT-based real-time co-editing via Liveblocks
5. **Workflow versioning** — Git-like diff view between snapshots
6. **Custom node types** — plugin system allowing users to register new node types
7. **Export to BPMN** — generate standard Business Process Model Notation XML
8. **Drag-to-reorder** nodes in the form panel's metadata list

---

## ⚠️ Known Limitations / Assumptions

- The AI suggestion panel uses keyword-based heuristics (no API key required). With a `VITE_GEMINI_API_KEY` env var, this could call the Gemini API directly.
- Simulation playback is sequential (BFS order) — real workflows may have parallel branches.
- Edge styling uses React Flow's built-in `smoothstep` — custom bezier curves were deprioritized.
- No backend persistence — all state lives in browser memory (lost on refresh, unless URL-shared or exported).

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vite + React + TypeScript |
| Canvas | @xyflow/react v12 |
| State | Zustand with selector subscriptions |
| Forms | React Hook Form + Zod |
| Mock API | MSW v2 (Service Worker) |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
