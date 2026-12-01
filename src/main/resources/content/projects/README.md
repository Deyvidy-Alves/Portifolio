# Projetos

Cada projeto tem um arquivo `.md` por idioma nesta pasta, no formato `slug.pt.md` e `slug.en.md`.
A rota carrega o idioma: `/projetos/{slug}` usa o `.pt.md`, `/en/projetos/{slug}` usa o `.en.md`.
Para adicionar um projeto novo, crie os dois arquivos com front matter YAML e as secoes do corpo.
Nenhum codigo precisa mudar.

## Front matter

O nome do arquivo deve seguir `slug.pt.md` ou `slug.en.md`; o repositorio falha claro se fugir
desse padrao. O `slug` do front matter deve bater com o do nome do arquivo.

```yaml
---
slug: identificador-na-url      # usado em /projetos/{slug}
title: Titulo do projeto
status: planned                 # planned | published
summary: Uma frase que aparece no card e no topo da pagina.
stack:                          # lista nao vazia
  - Java 21
  - Spring Boot
order: 1                        # ordem de exibicao (menor primeiro)
---
```

## Corpo

Use as secoes `Problema`, `Decisao arquitetural` e `Resultado` como `## titulo`. O corpo e
Markdown e vira HTML na pagina de detalhe.

## Regras

- `status: planned` mostra o selo "Em desenvolvimento" no card e nao promete resultado.
- `status: published` libera o link para a pagina completa e entra no `sitemap.xml`.
- O arquivo e validado na inicializacao. Campo obrigatorio ausente ou YAML invalido derruba a
  aplicacao com uma mensagem apontando o arquivo.
