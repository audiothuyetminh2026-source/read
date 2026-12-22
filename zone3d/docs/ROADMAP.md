# Development roadmap

## M0 — Foundation (current)
- [x] Create isolated development branch.
- [x] Define architecture and package boundaries.
- [ ] Pin and import complete Chili3D upstream source.
- [ ] Install dependencies and run upstream checks/build.

## M1 — Desktop shell
- [ ] Windows 10 x64 desktop host.
- [ ] Secure preload/API boundary.
- [ ] Project open/save and crash-safe recovery.
- [ ] Installer and portable development build.

## M2 — Architecture/BIM MVP
- [ ] Levels and grids.
- [ ] Parametric walls with openings.
- [ ] Slabs, columns and beams.
- [ ] Doors and windows hosted by walls.
- [ ] Rooms, areas and schedules.
- [ ] Undo/redo and persistence tests.

## M3 — Interior design
- [ ] Materials and finishes.
- [ ] Furniture/library placement.
- [ ] Room layout and dimensions.
- [ ] Basic quantity takeoff.

## M4 — AI and MCP
- [ ] Local provider adapter (OpenAI-compatible local endpoint).
- [ ] Cloud provider adapter with user-managed credentials.
- [ ] CAD-aware command planner and confirmation layer.
- [ ] MCP tools for project inspection and safe modeling actions.
- [ ] Audit log and project-scoped permissions.

## M5 — Exchange and release
- [ ] STEP/STL/IGES import/export validation.
- [ ] DXF import/export validation.
- [ ] DWG via a legally and technically verified converter/SDK.
- [ ] Windows packaging and regression suite.
- [ ] Performance pass for 16 GB RAM baseline.

A roadmap checkbox is only marked complete after code and automated tests exist.
