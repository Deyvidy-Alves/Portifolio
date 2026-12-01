---
slug: pipeline-midia
title: Reconstrução do pipeline de coleta de mídia
status: published
track: real
summary: A captura diária estava presa em 6 fontes. Achei a causa raiz e reconstruí o pipeline para passar de 50 fontes por dia.
stack:
  - NestJS
  - Python/Celery
  - PostgreSQL
  - Redis
  - MinIO
  - Docker Compose
order: 1
---

## Problema

A captura diária de mídia estava travada em 6 fontes. Novas fontes não entravam e as existentes
falhavam de forma intermitente, sem um ponto único de falha óbvio.

## Decisão e stack

Investiguei do início ao fim e isolei três causas: deduplicação frágil, scraping instável e vazamento
de recursos do navegador headless que derrubava os workers ao longo do dia.

- Reconstruí o pipeline sobre NestJS para orquestração e Python com Celery para os jobs de coleta.
- Deduplicação determinística antes de persistir, com PostgreSQL como fonte da verdade e Redis para
  fila e estado efêmero dos jobs.
- Armazenamento de objetos em MinIO para os artefatos coletados.
- Ciclo de vida explícito do navegador headless, encerrando contexto e processo por job para conter
  o vazamento de recursos.
- Tudo em Docker Compose numa VPS Linux.

## Resultado

A coleta passou de 6 para mais de 50 fontes por dia, de forma estável. O pipeline ficou previsível e
observável, com falhas isoladas por fonte em vez de derrubar o processo inteiro.
