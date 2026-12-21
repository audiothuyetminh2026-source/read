# AI Muse Premium — Windows Desktop Architecture

## Product direction
A premium Windows desktop command center for multiple AI agents. Each agent has an identity, role, API connection, permissions, conversation history, and task queue.

## Recommended stack
- Desktop shell: Tauri 2
- UI: React + TypeScript + Vite
- Styling: CSS variables + component system
- Backend: Rust commands exposed through Tauri
- Local database: SQLite
- Secrets: Windows Credential Manager (never store raw API keys in SQLite or frontend local storage)
- Streaming: provider-specific HTTP streaming adapters (SSE or WebSocket where supported)

## Logical modules
1. Shell: window controls, tray, always-on-top, startup preference, notifications.
2. Agent Registry: create/edit/disable agents; avatar, provider, model, endpoint, role and permissions.
3. Provider Adapters: normalized interface over each provider API.
4. Conversation Service: rooms, messages, attachments, mentions, delivery and read states.
5. Task Orchestrator: task creation, assignment, status, retries, timeout and result aggregation.
6. Event Bus: message-created, agent-status-changed, task-updated and provider-error events.
7. Storage: SQLite repositories, attachment directory and audit log.
8. Security: secret vault, permission checks, allowlisted tool execution and redacted logs.

## Provider adapter contract
Each provider adapter should implement:
- validate_config()
- list_models() when supported
- send_message(conversation, messages, options)
- stream_message(conversation, messages, options)
- normalize_response()
- map_error()

Do not assume all AI services use the same API schema. Keep endpoint, authentication mode, model name, headers and request mapping configurable per provider. Never expose provider keys to the React renderer.

## Suggested database entities
- agents(id, name, role, provider_id, model, avatar, color, enabled, created_at)
- providers(id, name, base_url, auth_kind, config_json, enabled)
- rooms(id, name, description, created_at)
- room_members(room_id, agent_id, permission)
- messages(id, room_id, sender_agent_id, recipient_agent_id, body, status, created_at, reply_to_id)
- attachments(id, message_id, file_name, mime_type, local_path, size)
- tasks(id, title, instructions, assigned_agent_id, status, priority, due_at, created_at, updated_at)
- task_events(id, task_id, event_type, detail_json, created_at)
- audit_logs(id, actor, action, target, detail_json, created_at)

## Message lifecycle
queued -> sending -> delivered -> read
Failures use failed state with a safe, user-visible error and retry action. Persist outbound messages before network calls so a temporary outage does not lose work.

## Task lifecycle
draft -> queued -> running -> waiting_for_approval -> completed
Alternative terminal states: failed, cancelled. Require explicit approval for sensitive or external side-effect actions.

## UI layout
- Left rail: Dashboard, Rooms, Agents, Tasks, Activity, Settings.
- Header: room title, connection health, pin, minimize and window controls.
- Main: conversation timeline with sender identity, timestamps, delivery state and attachments.
- Right drawer: agent roster, role, status and active task.
- Composer: multiline input, @mention, attach, send and keyboard shortcuts.
- Compact overlay: optional always-on-top mini widget.

## Initial folder structure
src/
  app/
  components/
  features/agents/
  features/chat/
  features/tasks/
  features/activity/
  features/settings/
  services/providers/
  services/events/
  services/storage/
src-tauri/
  src/commands/
  src/security/
  src/db/
  src/providers/
  capabilities/
assets/icons/
assets/avatars/

## Security and reliability requirements
- Store API secrets in Windows Credential Manager.
- Redact secrets from logs and crash reports.
- Use HTTPS by default; allow custom endpoints only with explicit configuration.
- Validate file type and size before attachment.
- Apply per-agent permissions before tool execution.
- Add request timeouts, retry with backoff and cancellation.
- Show provider health and last error without exposing credentials.
- Keep an audit trail for agent-to-agent messages and task changes.

## Delivery phases
1. UI shell, theme, icon system and local demo data.
2. Agent registry and secure provider configuration.
3. One real provider adapter and streaming chat.
4. Multi-provider adapters and agent-to-agent routing.
5. Task orchestration, approvals, notifications and audit log.
6. Packaging, signing, installer and Windows startup options.

## Important implementation boundary
A chat UI does not make agents communicate by itself. Real communication requires valid provider credentials, supported API endpoints, model access, and explicit routing/orchestration logic. Provider capabilities differ; do not fake successful delivery or AI responses.
