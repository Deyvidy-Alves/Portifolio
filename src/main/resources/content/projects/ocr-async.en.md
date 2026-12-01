---
slug: ocr-async
title: Async OCR for print clippings
status: published
track: real
summary: Newspaper and magazine clippings needed to go through OCR before entering the platform. I built a Redis job queue with polling status and role-based access control.
stack:
  - NestJS
  - Redis
  - Python
  - PostgreSQL
order: 3
---

## Problem

Print clippings needed to go through OCR before becoming available on the platform. The process was
synchronous and blocked the request while OCR ran, which made the experience slow and unreliable
for larger files.

## Decision and stack

I separated triggering from processing.

- Redis job queue: the request registers the job and returns immediately with an ID.
- Python worker consumes the queue and runs the OCR, writing the result to PostgreSQL.
- The client polls status by ID until the job completes or fails.
- Role-based access control (RBAC) in the NestJS API, so only authorized users can submit and
  query clippings.

## Result

OCR moved out of the critical request path. Larger files started processing without timeouts and
the system became more predictable for users.
