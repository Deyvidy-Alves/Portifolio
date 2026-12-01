---
slug: pipeline-midia
title: Rebuilding the media collection pipeline
status: published
track: real
summary: Daily capture was stuck at 6 sources. I found the root cause and rebuilt the pipeline to pass 50 sources a day.
stack:
  - NestJS
  - Python/Celery
  - PostgreSQL
  - Redis
  - MinIO
  - Docker Compose
order: 1
---

## Problem

Daily media capture was stuck at 6 sources. New sources would not come online and existing ones
failed intermittently, with no single obvious point of failure.

## Decision and stack

I traced it from start to finish and isolated three causes: fragile deduplication, unstable scraping,
and a headless-browser resource leak that brought workers down over the course of the day.

- Rebuilt the pipeline on NestJS for orchestration and Python with Celery for the collection jobs.
- Deterministic deduplication before persisting, with PostgreSQL as the source of truth and Redis
  for the queue and ephemeral job state.
- Object storage on MinIO for the collected artifacts.
- Explicit headless-browser lifecycle, tearing down context and process per job to contain the
  resource leak.
- All on Docker Compose on a Linux VPS.

## Result

Collection went from 6 to more than 50 sources a day, reliably. The pipeline became predictable and
observable, with failures isolated per source instead of taking down the whole process.
