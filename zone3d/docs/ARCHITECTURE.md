# Architecture

## Principles
1. Upstream-first: keep Chili3D's modeling kernel, scene graph, parametric engine and data exchange as the CAD foundation.
2. Additive domain layer: architecture/BIM concepts must not fork or duplicate the geometric kernel.
3. Units: store canonical lengths in millimetres; convert only at UI and file boundaries.
4. Deterministic model operations: AI and MCP call the same validated command services as the UI.
5. Safe by default: no arbitrary code execution from prompts; validate dimensions, references and file paths.
6. Offline-capable: core modeling and local AI adapters must not require a cloud connection.

## Proposed layers
- Desktop shell: Electron host, secure preload bridge, renderer and updater.
- CAD foundation: pinned Chili3D upstream packages (core, three, ui, builder, parametric, wasm, web and ai as applicable).
- BIM domain: levels, spaces, walls, slabs, openings, doors, windows, columns, beams, roofs and stairs.
- Application services: transactions, constraints, snapping, quantities, project persistence and validation.
- AI orchestration: local/cloud provider adapters, prompt context, tool routing and confirmation policy.
- MCP boundary: typed tools that invoke application services, with project-scoped access and explicit confirmation for destructive actions.
- Exchange: STEP, STL, IGES, DXF and DWG through verified upstream or external converters; never claim format support until round-trip tests pass.

## BIM object contract
Each object should carry:
- Stable ID and type.
- Level/storey association.
- Geometry reference.
- SI-compatible dimensions and display units.
- Material and classification metadata.
- Parametric dependencies and provenance.
- Validation issues and source operation.

## Initial architectural primitives
- Wall: baseline, height, thickness, justification, material and openings.
- Slab: closed boundary, thickness, elevation and material.
- Column/beam: profile, axis/path, dimensions and material.
- Roof: footprint, slope definition, overhang and covering.
- Door/window: hosted opening, dimensions, sill/head heights and family metadata.
- Room/space: boundary, level, name, number and calculated area/volume.

## Quality gates
- Unit tests for geometry/domain calculations.
- Integration tests for create/edit/delete and undo/redo.
- Round-trip tests for each claimed exchange format.
- Windows 10 x64 packaging smoke test.
- Performance tests on 16 GB RAM hardware.
