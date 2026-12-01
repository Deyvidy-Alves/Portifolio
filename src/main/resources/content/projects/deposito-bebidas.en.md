---
slug: deposito-bebidas
title: Management system for a beverage distributor
status: planned
track: real
summary: "Rebuilding a JavaFX desktop system to Electron, React and SQLite, with a path to SaaS. Being rebuilt."
stack:
  - Electron
  - React
  - SQLite
order: 6
---

## Problem

A beverage distributor ran on a JavaFX desktop system. Over time it became hard to maintain,
tied to a single machine and with no clear path to multiple points of sale or remote access.

## Decision and intended architecture

The rebuild uses Electron with React for the frontend and SQLite as a local database, keeping
offline operation while opening a path to SaaS.

- Electron as a cross-platform desktop shell, with no JVM dependency.
- React for the management interface: orders, inventory and reports.
- SQLite as the local database, with sync planned for a cloud version.
- Architecture designed to scale to multiple units without a major rewrite.

## Status

Being rebuilt. The old system is still running; this section describes the planned architecture
for the new version.
