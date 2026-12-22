# BIM core

Domain package for architectural objects and building metadata. It must remain independent of UI components and must not own CAD-kernel geometry algorithms.

Planned modules:
- units and dimension validation
- levels and grids
- wall/slab/column/beam/roof/opening entities
- rooms and spatial calculations
- material/classification metadata
- serialization and schema migrations

All geometry creation must be delegated to the pinned CAD foundation through an adapter.
