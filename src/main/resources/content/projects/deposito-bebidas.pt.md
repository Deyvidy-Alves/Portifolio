---
slug: deposito-bebidas
title: Sistema de gestão para depósito de bebidas
status: planned
track: real
summary: Reconstrução de um sistema desktop em JavaFX para Electron, React e SQLite, com caminho para SaaS. Status em reconstrução.
stack:
  - Electron
  - React
  - SQLite
order: 6
---

## Problema

Um depósito de bebidas operava com um sistema desktop construído em JavaFX. Com o tempo, o sistema
ficou difícil de manter, dependente de uma máquina específica e sem caminho claro para evoluir para
múltiplos pontos de venda ou acesso remoto.

## Decisão e arquitetura pretendida

A reconstrução usa Electron com React para o front-end e SQLite como banco local, mantendo o
funcionamento offline enquanto abre caminho para SaaS.

- Electron como shell desktop multiplataforma, sem dependência de JVM.
- React para a interface de gestão: pedidos, estoque e relatórios.
- SQLite como banco local, com sincronização prevista para uma versão em nuvem.
- Arquitetura pensada para escalar para múltiplas unidades sem mudança radical.

## Status

Em reconstrução. O sistema antigo ainda está em operação; esta seção descreve a arquitetura
planejada para a versão nova.
