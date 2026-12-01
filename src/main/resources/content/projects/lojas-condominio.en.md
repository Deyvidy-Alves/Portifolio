---
slug: lojas-condominio
title: Management system for autonomous condominium stores
status: planned
track: real
summary: Autonomous condominium stores run without an operator on site. I am designing the management system that handles catalog, self-checkout, inventory and payouts.
stack:
  - Java
  - Spring Boot
  - PostgreSQL
  - React
order: 5
---

## Problem

An autonomous condominium store runs with no one at the counter: the resident picks items, pays at
a kiosk or phone, and leaves. For that to work, inventory, payments and payouts need to be correct
without someone checking the shelves every day. The operational problem is that this data ends up
scattered and management turns into a manual spreadsheet.

## Decision and intended architecture

The system is designed as a multi-store backend with two main clients: the self-service interface
(kiosk or resident's phone) and the operator panel.

- Java and Spring Boot API organized by domain: catalog, orders, inventory and payouts.
- PostgreSQL as the source of truth for inventory and financial movements.
- Each stock deduction and each payout recorded as events, with a full trail.
- Lean React purchase interface, designed for a kiosk or mobile.
- Operator panel with a consolidated view across multiple stores.

## Status

In progress. This section describes the intended architecture, not a delivered system.
