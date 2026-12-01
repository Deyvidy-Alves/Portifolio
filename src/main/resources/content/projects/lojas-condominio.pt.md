---
slug: lojas-condominio
title: Sistema para lojas autônomas de condomínio
status: planned
track: real
summary: Lojas autônomas de condomínio funcionam sem operador no local. Estou desenhando o sistema de gestão que sustenta catálogo, checkout por autoatendimento, estoque e repasses.
stack:
  - Java
  - Spring Boot
  - PostgreSQL
  - React
order: 5
---

## Problema

Uma loja autônoma de condomínio funciona sem ninguém no balcão: o morador escolhe, paga pelo totem
ou pelo celular e sai. Para isso funcionar, estoque, pagamentos e repasses precisam estar corretos
sem alguém conferindo prateleira todo dia. O problema operacional é que esses dados ficam dispersos
e a gestão vira planilha manual.

## Decisão e arquitetura pretendida

O sistema é pensado como um back-end multi-loja com dois clientes principais: a interface de
autoatendimento (totem ou celular do morador) e o painel do operador.

- API em Java e Spring Boot organizada por domínio: catálogo, pedidos, estoque e repasses.
- PostgreSQL como fonte da verdade para movimentos de estoque e financeiro.
- Cada baixa e cada repasse registrados como eventos, com rastro completo.
- Interface de compra em React, enxuta, pensada para um totem ou celular.
- Painel do operador com visão consolidada de múltiplas lojas.

## Status

Em construção. Esta seção descreve a arquitetura pretendida, não um sistema entregue.
