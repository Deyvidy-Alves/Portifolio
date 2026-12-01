---
slug: disco-cheio
title: Fim das quedas por disco cheio em produção
status: published
track: real
summary: O disco cheio derrubava o banco repetidamente. Deduplicação por hash, limpeza automatizada e auto-restart estabilizaram o uso e recuperaram cerca de 19 GB.
stack:
  - PostgreSQL
  - Linux
  - cron
  - systemd
order: 2
---

## Problema

Em produção, o disco enchia e derrubava o banco de dados de forma recorrente. Cada incidente exigia
intervenção manual, e o acúmulo de mídia e PDFs duplicados não parava de crescer.

## Decisão e stack

Ataquei a causa e o sintoma ao mesmo tempo.

- Deduplicação de mídia por hash MD5, evitando gravar o mesmo arquivo mais de uma vez.
- Deduplicação de PDFs com índices únicos parciais no PostgreSQL, impedindo duplicatas na origem.
- Limpeza de armazenamento automatizada via cron, removendo o que não precisava mais existir.
- Auto-restart do serviço via systemd, para que uma falha pontual não virasse um incidente manual.

## Resultado

O uso de disco estabilizou e as quedas por disco cheio pararam. A limpeza de armazenamento recuperou
cerca de 19 GB, e o banco deixou de cair por esse motivo.
