---
slug: api-multitenant
title: Multitenant API with schema isolation
status: published
track: study
summary: Architecture study for a REST API with multi-tenancy via PostgreSQL schemas, JWT authentication, per-tenant rate limiting and a CI pipeline with isolation tests.
stack:
  - Java
  - Spring Boot
  - PostgreSQL
  - Docker
order: 3
---

## Problem

How do you build a REST API that serves multiple tenants with fully isolated data, without requiring
code changes or downtime whenever a new tenant is added?

## Decisions and trade-offs

### PostgreSQL schema isolation

Each tenant gets a separate schema in the same database. Spring Boot resolves the correct schema
from the request's JWT, setting the connection's `search_path` before each operation.

Trade-off: the database grows in number of schemas, not in table size. Migrations must be applied
to every schema, which requires a careful rollout strategy.

### Tenant resolution via JWT

The JWT carries the tenant identifier (`tenant_id`). A servlet filter extracts this value before
the controller runs and sets the tenant context for the current request.

Trade-off: the tenant is fixed in the token, which simplifies routing but requires re-issuing the
token if the tenant changes.

### Per-tenant rate limiting

Each tenant has a configurable requests-per-minute quota. The rate limiter uses an in-memory
structure (Bucket4j) keyed by `tenant_id`, with no distributed coordination.

Trade-off: works well for a single instance; for multiple replicas, state would need to be
centralized (Redis or equivalent).

### Isolation tests in CI

The CI pipeline spins up two database containers with separate schemas and verifies that data from
one tenant does not appear in queries from the other. This ensures a code change cannot break
tenant isolation.
