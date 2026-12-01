---
slug: conciliacao-baas
title: Conciliação e migração em plataforma bancária
status: published
track: real
summary: Migração de Banking-as-a-Service entre provedores, com microsserviços Java/Spring Boot, Kafka, rotas Apache Camel e pipelines de conciliação sobre SQL Server e PostgreSQL.
stack:
  - Java
  - Spring Boot
  - Kafka
  - Apache Camel
  - Kubernetes
  - Datadog
order: 4
---

## Problema

Uma plataforma de Banking-as-a-Service precisava migrar entre provedores sem interromper as
operações. Isso envolvia reconciliar lançamentos entre sistemas com formatos diferentes, garantir
que nenhuma transação se perdesse e manter a operação visível durante o processo.

## Decisão e stack

A solução foi construída sobre microsserviços com comunicação assíncrona e rotas de integração
configuráveis.

- Microsserviços em Java e Spring Boot, cada um responsável por um domínio do processo financeiro.
- Kafka como barramento de eventos entre os serviços, desacoplando produtores de consumidores.
- Rotas Apache Camel para transformação e roteamento de mensagens entre os formatos dos provedores.
- JDBC sobre SQL Server (origem) e PostgreSQL (destino) para acesso aos dados financeiros.
- Kubernetes para orquestração dos serviços em GCP e AWS.
- Datadog para observabilidade, Jenkins para CI e SonarQube para qualidade de código.

## Resultado

A migração foi concluída sem perda de transações. O pipeline de conciliação identificou e reconciliou
divergências de forma automatizada durante o período de transição.
