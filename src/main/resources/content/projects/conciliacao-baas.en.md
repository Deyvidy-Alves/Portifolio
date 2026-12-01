---
slug: conciliacao-baas
title: Reconciliation and migration on a banking platform
status: published
track: real
summary: Banking-as-a-Service migration between providers, with Java/Spring Boot microservices, Kafka, Apache Camel routes and reconciliation pipelines over SQL Server and PostgreSQL.
stack:
  - Java
  - Spring Boot
  - Kafka
  - Apache Camel
  - Kubernetes
  - Datadog
order: 4
---

## Problem

A Banking-as-a-Service platform needed to migrate between providers without interrupting operations.
That meant reconciling entries between systems with different formats, making sure no transaction
was lost, and keeping the operation visible throughout the process.

## Decision and stack

The solution was built on microservices with asynchronous communication and configurable
integration routes.

- Java and Spring Boot microservices, each responsible for a domain of the financial process.
- Kafka as the event bus between services, decoupling producers from consumers.
- Apache Camel routes for transformation and routing of messages between provider formats.
- JDBC over SQL Server (source) and PostgreSQL (target) for financial data access.
- Kubernetes for service orchestration on GCP and AWS.
- Datadog for observability, Jenkins for CI and SonarQube for code quality.

## Result

The migration completed without transaction loss. The reconciliation pipeline identified and
reconciled discrepancies automatically during the transition period.
