# MCP server

MCP tools will call the same application services used by the desktop UI.

Initial tool groups:
- project: inspect project, list levels, list elements
- model: create wall/slab/column/beam, place door/window, create room
- query: measure, calculate area/volume, produce quantity summaries
- exchange: import/export supported formats

Safety rules:
- project-scoped access only
- strict schema validation and dimension limits
- read-only tools by default
- explicit user confirmation for destructive or bulk edits
- no arbitrary shell or JavaScript execution
