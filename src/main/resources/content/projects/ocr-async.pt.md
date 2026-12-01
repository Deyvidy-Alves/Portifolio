---
slug: ocr-async
title: OCR assíncrono para recorte de impressos
status: published
track: real
summary: Recortes de jornais e revistas precisavam passar por OCR antes de entrar na plataforma. Montei uma fila de jobs no Redis com status por polling e controle de acesso por papéis.
stack:
  - NestJS
  - Redis
  - Python
  - PostgreSQL
order: 3
---

## Problema

Recortes de impressos precisavam passar por OCR antes de ficar disponíveis na plataforma. O processo
era síncrono e bloqueava a requisição enquanto o OCR rodava, o que tornava a experiência lenta e
instável para arquivos maiores.

## Decisão e stack

Separei o disparo do processamento.

- Fila de jobs no Redis: a requisição registra o job e retorna imediatamente com um ID.
- Worker em Python consome a fila e executa o OCR, gravando o resultado no PostgreSQL.
- O cliente consulta o status pelo ID (polling) até o job concluir ou falhar.
- Controle de acesso por papéis (RBAC) na API em NestJS, para que só usuários autorizados
  possam submeter e consultar recortes.

## Resultado

O processo de OCR saiu do caminho crítico da requisição. Arquivos maiores passaram a ser processados
sem timeout e o sistema ficou mais previsível para os usuários.
