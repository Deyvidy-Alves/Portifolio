---
slug: disco-cheio
title: Ending full-disk outages in production
status: published
track: real
summary: A full disk kept bringing the database down in production. Hash deduplication, automated cleanup and auto-restart stabilized usage and reclaimed about 19 GB.
stack:
  - PostgreSQL
  - Linux
  - cron
  - systemd
order: 2
---

## Problem

In production, the disk kept filling up and bringing the database down. Each incident needed manual
intervention, and the buildup of duplicated media and PDFs kept growing.

## Decision and stack

I went after cause and symptom at the same time.

- Media deduplication by MD5 hash, avoiding writing the same file more than once.
- PDF deduplication with partial unique indexes in PostgreSQL, blocking duplicates at the source.
- Automated storage cleanup via cron, removing what no longer needed to exist.
- Service auto-restart via systemd, so a one-off failure would not turn into a manual incident.

## Result

Disk usage stabilized and the full-disk outages stopped. Storage cleanup reclaimed about 19 GB, and
the database stopped going down for that reason.
