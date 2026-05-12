# FitForge — Design Documentation

This directory contains the complete software design for **FitForge**, a privacy-first React Native fitness app for iOS and Android.

## Documents

| File | Contents |
|------|----------|
| [SOFTWARE_DESIGN.md](./SOFTWARE_DESIGN.md) | Vision, architecture, feature specs, data storage decision, AI design, security |
| [DATA_MODEL.md](./DATA_MODEL.md) | SQLite schema, Google Drive file layout, exercise catalog schema, sync strategy |
| [UI_FLOWS.md](./UI_FLOWS.md) | Navigation structure, screen inventory, user journey flows |
| [TECH_STACK.md](./TECH_STACK.md) | Technology choices with rationale and alternatives considered |
| [ROADMAP.md](./ROADMAP.md) | Phased build plan with milestones and acceptance criteria |

## Quick Answers

**Google Drive vs backend server?** → See [Data Storage Decision](./SOFTWARE_DESIGN.md#data-storage-decision) in SOFTWARE_DESIGN.md. Short answer: local-first with optional Google Drive sync is the right starting architecture for a privacy-sensitive health app. A backend is introduced in Phase 3 only for opt-in community features.

**What stack?** → React Native (bare workflow), Expo SDK modules, SQLite, Zustand, React Navigation. See [TECH_STACK.md](./TECH_STACK.md).

**Where do I start building?** → Follow [ROADMAP.md](./ROADMAP.md) Phase 1.
