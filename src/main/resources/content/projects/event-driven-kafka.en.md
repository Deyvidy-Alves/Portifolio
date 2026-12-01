---
slug: event-driven-kafka
title: Event-driven pipeline with Spring Boot and Kafka
status: published
track: study
summary: Architecture study for an async pipeline with outbox pattern, idempotent consumers, dead-letter retry and end-to-end observability.
stack:
  - Java
  - Spring Boot
  - Kafka
  - PostgreSQL
order: 1
---

## Problem

How do you guarantee that an event published to Kafka is delivered exactly once, even when the
producer fails, the consumer restarts, or messages are reprocessed?

## Decisions and trade-offs

### Outbox pattern

The producer writes the event to the outbox table in the same commit as the business operation. A
separate process reads the outbox and publishes to Kafka. This eliminates the dual write problem
and guarantees that publication happens if and only if the business operation was committed.

Trade-off: higher latency (the relay needs a polling cycle) and an extra component to operate.

### Idempotent consumers

Each message carries a unique ID. The consumer checks whether it has already processed that ID
before acting. In PostgreSQL, a unique index on the processed events table ensures this without
application-level locking.

Trade-off: the consumer needs an extra check per message and the ID table grows over time.

### Retry with dead-letter

Processing failures forward the message to a retry topic with exponential backoff. After N
attempts, the message goes to the dead-letter topic, where it is available for inspection and
manual reprocessing.

Trade-off: messages in the dead-letter topic need operational attention; without monitoring,
they accumulate silently.

### Observability

Trace spans propagated via Kafka message headers. Datadog connects producer, consumer and retries
in a single trace, showing the latency of each step.
