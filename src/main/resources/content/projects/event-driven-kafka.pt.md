---
slug: event-driven-kafka
title: Pipeline orientado a eventos com Spring Boot e Kafka
status: published
track: study
summary: Estudo de arquitetura para um pipeline assíncrono com outbox pattern, consumidores idempotentes, retry com dead-letter e observabilidade end-to-end.
stack:
  - Java
  - Spring Boot
  - Kafka
  - PostgreSQL
order: 1
---

## Problema

Como garantir que um evento publicado no Kafka seja entregue exatamente uma vez, mesmo em caso de
falha do produtor, restart do consumidor ou reprocessamento de mensagens?

## Decisões e trade-offs

### Outbox pattern

O produtor grava o evento na tabela de outbox no mesmo commit que a operação de negócio. Um processo
separado lê o outbox e publica no Kafka. Isso elimina o "dual write" e garante que a publicação
aconteça se e somente se a operação de negócio foi commitada.

Trade-off: latência maior (o relay precisa de um ciclo de polling) e um componente extra para operar.

### Consumidores idempotentes

Cada mensagem carrega um ID único. O consumidor verifica se já processou aquele ID antes de agir.
No PostgreSQL, um índice único na tabela de eventos processados garante isso sem lock de aplicação.

Trade-off: o consumidor precisa de uma checagem extra por mensagem e a tabela de IDs cresce.

### Retry com dead-letter

Falhas de processamento reencaminham a mensagem para um tópico de retry com backoff exponencial.
Após N tentativas, a mensagem vai para o dead-letter topic, onde fica disponível para inspeção e
reprocessamento manual.

Trade-off: mensagens no dead-letter precisam de atenção operacional; sem monitoramento, acumulam
silenciosamente.

### Observabilidade

Spans de trace propagados via cabeçalhos do Kafka. Datadog conecta produtor, consumidor e retries
num trace único, mostrando a latência de cada etapa.
