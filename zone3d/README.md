# Zone3D Architecture

A Windows-first architecture, construction and interior-design workspace built on the Chili3D CAD foundation.

## Product goals
- Preserve the upstream Chili3D geometry and parametric modeling core.
- Add architecture tools: walls, slabs, columns, beams, roofs, doors, windows and stairs.
- Add room/level metadata and BIM relationships.
- Add interior objects, materials and room layouts.
- Support local and cloud AI providers behind a provider-neutral interface.
- Expose safe CAD operations through an MCP server.
- Target Windows 10 x64, with a 16 GB RAM baseline.

## Repository layout
- `apps/desktop`: desktop host and packaging.
- `packages/bim-core`: architectural/BIM domain model and validation.
- `packages/ai`: AI provider adapters and CAD-aware workflows.
- `packages/mcp-server`: MCP tools and permission boundaries.
- `docs`: architecture decisions, setup and roadmap.

## Upstream
Base CAD project: https://github.com/xiangechen/chili3d

The upstream project is not vendored in this initial scaffold. Integration must pin a reviewed upstream commit and preserve its license notices. Review AGPL-3.0 obligations (and the separate WASM component license) before distributing modified binaries or offering network access.

## Current status
This branch contains the product architecture and initial package boundaries. It is not yet a runnable CAD application; the next milestone is to bring in and build the complete upstream source before adding BIM features.
