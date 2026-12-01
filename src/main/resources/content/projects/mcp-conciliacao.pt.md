---
slug: mcp-conciliacao
title: Servidor MCP de conciliação financeira
status: published
track: study
summary: Um servidor MCP em Java e Spring Boot para conciliar lançamentos entre extrato e sistema interno, exposto como ferramenta para agentes.
stack:
  - Java 21
  - Spring Boot
  - PostgreSQL
  - MCP
order: 2
---

## Problema

Conciliação bancária costuma ser trabalho manual e repetitivo: alguém cruza extrato e sistema
interno lançamento por lançamento, procurando o que bate e o que ficou pendente.

## Decisão arquitetural

A ideia é expor a conciliação como um servidor MCP, para que um agente peça a reconciliação de um
período e receba de volta os pares conciliados, os pendentes e as divergências.

- Núcleo em Java 21 e Spring Boot, com o domínio de conciliação isolado das portas de entrada.
- Regras de match em camadas, cada uma como uma estratégia testável de forma independente.
- PostgreSQL guardando extratos, lançamentos e o resultado de cada rodada, para que toda
  conciliação seja reproduzível e auditável.
- A camada MCP como um adaptador fino, sem lógica de negócio dentro do protocolo.

## Resultado

Em construção. Ainda não há resultado de produção a relatar; o descrito aqui é a arquitetura
pretendida, não um sistema entregue.
