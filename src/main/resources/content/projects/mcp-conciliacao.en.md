---
slug: mcp-conciliacao
title: Financial reconciliation MCP server
status: published
track: study
summary: An MCP server in Java and Spring Boot to reconcile entries between a bank statement and an internal system, exposed as a tool for agents.
stack:
  - Java 21
  - Spring Boot
  - PostgreSQL
  - MCP
order: 2
---

## Problem

Bank reconciliation tends to be manual, repetitive work: someone cross-checks the statement and the
internal system entry by entry, looking for what matches and what is left pending.

## Architecture decision

The idea is to expose reconciliation as an MCP server, so an agent can request the reconciliation of
a period and get back the matched pairs, the pending ones and the discrepancies.

- Core in Java 21 and Spring Boot, with the reconciliation domain isolated from the entry ports.
- Layered matching rules, each one an independently testable strategy.
- PostgreSQL holding statements, entries and the result of each run, so every reconciliation is
  reproducible and auditable.
- The MCP layer as a thin adapter, with no business logic inside the protocol.

## Result

In progress. There is no production result to report yet; what is described here is the intended
architecture, not a delivered system.
