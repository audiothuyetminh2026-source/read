# MASTER PROMPT — AI MUSE PREMIUM WINDOWS

Build a production-oriented Windows desktop application named AI Muse Premium using Tauri 2, React, TypeScript, Rust and SQLite.

Product goal: a premium multi-agent command center where separately configured AI agents communicate through real provider APIs, receive tasks, report results and maintain an auditable conversation history.

Visual direction:
- Premium dark navy interface, not a generic chat clone.
- Background #0B1220, panels #172338, borders #26364E.
- Cyan primary #0EA5E9, emerald success #10B981, violet agent accent #A855F7, gold authority #F5C542, red error #EF4444.
- Rounded panels, subtle depth, restrained motion, crisp typography.
- Use the supplied SVG icon library and keep icons recolorable through currentColor.

Main navigation:
Dashboard, Rooms, Agents, Tasks, Activity, Settings.

Conversation workspace:
- Room header with connection health and pin control.
- Message timeline with agent avatar, role, timestamp, mention, reply, attachment and delivery state.
- Composer with multiline input, @agent suggestions, attach, send and keyboard shortcuts.
- Right-side roster showing online/working/idle/error states and active tasks.
- Compact always-on-top mode for a small desktop widget.

Agent management:
- Create, edit, disable and test agents.
- Fields: display name, role, provider, API base URL, model, avatar, accent color, system instruction, permissions and enabled state.
- Never expose API secrets to the webview. Store secrets using Windows Credential Manager through Rust-side commands.

API integration:
- Build a provider adapter interface; do not hardcode one vendor's request schema into the UI.
- Support configurable provider endpoint, authentication, model and request mapping.
- Support streaming responses when the provider supports it.
- Normalize responses and errors.
- Do not fabricate replies, connection status or delivery receipts.
- Persist outbound messages before sending; provide retry and cancel controls.

Agent orchestration:
- Route messages to explicitly selected agents or @mentions.
- Support task assignment, progress, result, approval and failure states.
- Maintain an event log for all agent actions.
- Enforce permissions before any external side effect or tool execution.
- Prevent infinite agent-to-agent loops with hop limits, budgets, timeouts and duplicate detection.

Storage:
- SQLite for agents, providers, rooms, room members, messages, attachments metadata, tasks and audit events.
- Store attachment bytes in an application data directory.
- Add schema migrations and repository tests.

Deliverables:
1. Working source project.
2. Windows development instructions.
3. Release build and installer instructions.
4. Icon manifest and asset preview.
5. Seed demo data clearly marked as demo.
6. Unit tests for routing, permissions and message state transitions.

Build incrementally. First implement the UI shell and local demo data, then secure provider configuration, then one real API adapter, then multi-agent routing and task orchestration. Clearly label any unimplemented feature. Do not create decorative buttons that do nothing.
