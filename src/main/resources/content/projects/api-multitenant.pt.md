---
slug: api-multitenant
title: API multitenant com isolamento por schema
status: published
track: study
summary: Estudo de arquitetura para uma API REST com multi-tenancy via schema PostgreSQL, autenticação JWT, rate limiting por tenant e pipeline de CI com testes de isolamento.
stack:
  - Java
  - Spring Boot
  - PostgreSQL
  - Docker
order: 3
---

## Problema

Como construir uma API REST que atenda múltiplos clientes (tenants) com dados completamente isolados,
sem que a adição de um tenant novo exija mudanças no código ou downtime da aplicação?

## Decisões e trade-offs

### Isolamento por schema PostgreSQL

Cada tenant tem um schema separado no mesmo banco de dados. O Spring Boot resolve o schema correto
a partir do JWT do request, configurando o `search_path` da conexão antes de cada operação.

Trade-off: o banco cresce em número de schemas, não em tamanho de tabelas. Migrações precisam
ser aplicadas em todos os schemas, o que requer uma estratégia de rollout cuidadosa.

### Autenticação e resolução de tenant via JWT

O token JWT carrega o identificador do tenant (`tenant_id`). Um filtro de servlet extrai esse
valor antes do controller e configura o contexto de tenant para o request atual.

Trade-off: o tenant fica fixo no token, o que simplifica o roteamento mas exige reemissão de
token se o tenant mudar.

### Rate limiting por tenant

Cada tenant tem uma cota de requisições por minuto configurável. O rate limiter usa uma estrutura
em memória (Bucket4j) com a chave `tenant_id`, sem coordenação distribuída.

Trade-off: funciona bem para uma instância única; para múltiplas réplicas, o estado precisaria
ser centralizado (Redis ou equivalente).

### Testes de isolamento no CI

O pipeline de CI sobe dois containers de banco com schemas separados e verifica que dados de um
tenant não aparecem nas queries do outro. Isso garante que uma mudança de código não quebre o
isolamento.
