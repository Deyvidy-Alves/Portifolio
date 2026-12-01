# Direção visual

Interface escura, tipográfica e técnica, com profundidade e movimento. A referência é "engenharia com
personalidade": grade visível, glow violeta controlado, grão fino, revelações no scroll e uma
visualização de arquitetura 3D viva no hero. Continua sem cara de agência e sem template de SaaS.

Bilíngue: português em `/` (padrão) e inglês em `/en`, mesmo layout, alternador PT / EN na navegação.

## Princípios

- Hierarquia por tipografia, espaçamento e linhas finas. Profundidade entra por glow e troca de
  superfície, nunca por sombra difusa de card.
- Um único acento (violeta). CTA primário, foco, selos de status, links ativos, pacotes de luz do
  hero e borda que acende nos cards. Ciano (#5EE1D1) reservado para pacotes de dados no canvas e
  estados de sucesso.
- Grade de 12 colunas visível por baixo em pontos-chave. Layout assimétrico, alinhado à mesma
  grade em todas as seções.
- Movimento com intenção: entrada do hero, revelação no scroll, glow que segue o cursor, contadores,
  linha do tempo que se desenha, marquee lento. Nada gratuito, tudo reversível com `prefers-reduced-motion`.
- Proibido: glassmorphism genérico, roxo/azul de SaaS, blobs, mockup de laptop, grade de logos de
  tecnologia, ilustração genérica.

## Paleta

- Fundo base: `#0A0912`
- Superfície: `#12101C`
- Superfície elevada: `#1A1727`
- Linha/borda: `#2A2640`
- Texto principal: `#EEEBF5`
- Texto secundário: `#A39FB8`
- Texto terciário: `#6E6A85`
- Acento violeta: `#9D7BFF` (hover `#B79CFF`, texto sobre acento `#0A0912`)
- Glow violeta: `rgba(157,123,255,0.35)` para bordas e `rgba(157,123,255,0.12)` para halos de card
- Ciano (suporte): `#5EE1D1` para pacotes de dados no canvas e estados de sucesso
- Erro: `#D9705F`
- Todos os pares texto/fundo mantêm contraste mínimo WCAG AA (4.5:1).

## Tipografia

- Títulos (display): **Space Grotesk**, self-hosted, variável. Mais caráter de engenharia que a Inter.
  Hero até 72px em desktop, 40px em mobile, tracking levemente negativo, peso 500–600.
- Texto corrido: Inter Tight, self-hosted. Base 17px, escala 1.25. Largura de leitura máx. 68 caracteres.
- Detalhes técnicos (rótulos, numeração de seção, stack, status): **JetBrains Mono**, 13px, caixa
  baixa, tracking positivo.
- `font-display: swap` em todas. Fontes locais em `static/fonts`, sem CDN.

## Grid e espaçamento

- Container máx. 1200px, 12 colunas, gutter 24px (16px em mobile).
- Escala única de 4px. Tokens de espaçamento usados em todo o site:
  - seção: `py-28` desktop / `py-20` mobile (112 / 80px), separadas por linha fina.
  - bloco interno: múltiplos de 4 (gap 4/6/8/12/16/24).
- Cada seção abre com rótulo mono numerado (`01 / soluções`) alinhado à esquerda, na mesma coluna
  em todas as seções. Sem mais de um vão vertical grande em sequência.
- Hero cabe na primeira dobra (1440×900 e 390×844) sem sobra morta.

## Bordas e superfícies

- Raio: 8px em cards e inputs, 999px só em selos/pills. Sem sombra difusa.
- Cards: borda 1px. Em hover, glow radial violeta segue o cursor (gradiente na posição do mouse por
  variáveis CSS `--mx/--my`) e a borda acende no acento.
- Cards de caso: tilt 3D leve no hover (`perspective(700px) rotateY + rotateX`, máx. ±3.5° e ±2.5°),
  volta com `400ms ease-out`.
- Grade e grão vivem no fundo da página (camadas fixas sob o conteúdo), com um halo violeta que
  acompanha o scroll.

## Componentes

- Botão primário: fundo violeta, texto escuro, 44px mín., ímã leve no hover e seta que desliza.
  Secundário: borda 1px, sem fundo.
- Inputs: fundo superfície, borda 1px, foco com anel de 2px no acento. Label sempre visível. Uma
  mensagem de erro por campo (a mais relevante), em texto, não só cor.
- Navegação: barra fina fixa que ganha fundo e borda ao rolar; indica a seção atual (scrollspy);
  alternador PT / EN à direita; hint `Ctrl+K` em desktop; no mobile, menu simples sem animação pesada.
- Selos de status: mono, borda 1px. "Em construção / In progress" em texto secundário com ponto violeta.
- Marquee de stack: faixa lenta, Java e Spring Boot em destaque; pausa no hover; para com reduced motion.
- Stack explorer: botões pill na listagem de casos; filtrar por tecnologia com HTMX/CSS sem recarga.
  Java e Spring Boot em destaque visual.
- Paleta de comandos: modal acessível com busca, `role="dialog" aria-modal`, trap de foco, `Ctrl+K` /
  `Cmd+K` para abrir, `Esc` para fechar, setas para navegar, `Enter` para executar.
- Barra de progresso de leitura: `2px` no topo, gradiente violeta→ciano, `width` cresce com o scroll.
- TOC lateral: sticky em desktop, destaca a seção atual via IntersectionObserver.

## Catálogo de movimento

Easing padrão: `cubic-bezier(0.22, 1, 0.36, 1)` (out-expo suave). Durações curtas em cor/borda.

| Animação | Duração | Easing | Trigger |
|---|---|---|---|
| `reveal-line` | 600ms | out-expo | scroll / mount |
| `hero-title-line` | 560ms/linha + stagger 90ms | out-expo | load |
| `hero-subtitle` | 520ms | out-expo | load |
| `reveal-scroll` | 640ms + stagger 80ms | out-expo | IntersectionObserver |
| `card-glow-border` | 160ms | ease | hover |
| `card-tilt-3d` | contínuo | — | pointermove |
| `card-tilt-reset` | 400ms | out-expo | pointerleave |
| `btn-magnetic` | contínuo | — | pointermove |
| `btn-magnetic-reset` | 220ms | out-expo | pointerleave |
| `btn-arrow-slide` | 160ms | ease | hover |
| `counter-animate` | 1200ms | cubic (1-pow3) | IntersectionObserver |
| `timeline-draw` | contínuo | linear | scroll |
| `timeline-node-activate` | 200ms | ease | scroll threshold |
| `marquee-loop` | 42s | linear | auto |
| `halo-scroll` | 120ms | linear | scroll |
| `progress-bar` | 80ms | linear | scroll |
| `cmd-backdrop` | 180ms | ease | Ctrl+K |
| `view-transition-out` | 180ms | ease | link click |
| `view-transition-in` | 220ms | ease | navigation |
| `arch-viz-packet` | contínuo, speed 0.004-0.009/frame | — | auto |
| `arch-viz-pulse` | 25 frames | linear | packet arrive |
| `arch-viz-rotation` | 15s/volta | linear | auto |

## Visualização de arquitetura 3D (hero)

Canvas 2D com projeção perspectiva 3D. Sem Three.js.

**Decisão**: projeção perspectiva (`sx = cx + x_rot * FOV / (z_rot + DIST)`) sobre canvas 2D.
Resultado suficientemente convincente para o contexto de portfólio técnico, sem overhead de Three.js.

### Camadas (Z)
| Z | Camada | Nós |
|---|---|---|
| 2.4 | Edge / cliente | Cliente, Nginx |
| 1.4 | Gateway | Spring Gateway |
| 0.4 | Serviços | Spring Boot, Spring Security |
| -0.4 | Mensageria | Kafka, Apache Camel |
| -1.0 | Workers | Worker |
| -1.8 | Dados | PostgreSQL, Redis, MinIO |
| -2.4 | Observabilidade | Datadog, NestJS |

### Interações
- **Rotação automática**: 1 volta em 15s, retoma 2s após pointerleave.
- **Mouse orbit**: `targetRotY = 0.3 + (mx/W - 0.5) * 1.4`, lerp 6% por frame.
- **Hover em nó**: destacar arestas conectadas, tooltip com descrição técnica, fade 12%/frame.
- **Scroll no canvas**: `DIST` (câmera) ajustado por `deltaY * 0.004`, range [3.5, 8].
- **Pacote de requisição**: caminho completo de 8 nós, dispara a cada 8s, percorre a rota canônica.
- **Pulso ao chegar**: glow no nó de destino, decai em 25 frames.

### Profundidade
- Névoa (fog): `fog = max(0.08, 1 - (z - minZ) / zRange * 0.72)` para arestas.
- Rótulos: só se `sz > -1.0 || n.main` e `fog > 0.5`.
- Renderização em ordem Z (longe primeiro), nós principais (Spring Boot, PostgreSQL, Redis) em violeta.

### Mobile
Subset de 7 nós: Nginx, Gateway, Spring Boot, Kafka, Worker, PostgreSQL, Redis.
Sem rótulos. Rotação automática contínua. Menos pacotes (3 max, spawn a cada 1.2s).

### Fallback reduced-motion
Frame estático desenhado uma vez. Sem rotação, sem pacotes, sem pulsos.

## Explorador de stack

Na listagem `/casos`:
- Botões pill filtrando `data-stack` dos cards via JS puro.
- Java e Spring Boot com borda violeta destacada (`stack-featured`).
- `aria-live="polite"` no container para leitores de tela.
- Elemento `#no-results` aparece quando nenhum card é visível.

## Paleta de comandos

- Atalho: `Ctrl+K` (Windows/Linux) / `Cmd+K` (Mac).
- Fechar: `Esc` ou clicar no backdrop.
- Navegação: `↑ ↓` para mover, `Enter` para executar.
- Foco: trap de foco ativo enquanto modal aberta, retorna ao gatilho ao fechar.
- Itens: `role="option"`, lista `role="listbox"`, modal `role="dialog" aria-modal="true"`.
- Busca ao vivo: oculta itens que não correspondem.

## Diagrama por caso

SVG inline gerado por `detail.js` a partir de `DIAGRAMS[slug]`. Nós principais em violeta, arestas
ativas em ciano com marcador de seta. Trade-off ou métrica no rodapé do SVG.

## Regras de reduced-motion

- Canvas: frame estático (sem rotação, sem pacotes, sem pulsos).
- Marquee: `animation: none`, texto visível estático.
- Contadores: valor final direto, sem animação.
- Timeline: linha desenhada 100%, nós ativos imediatamente.
- Cards tilt: desligado.
- Botão magnético: desligado.
- Revelações de scroll: `opacity: 1; transform: none; transition: none`.
- View transitions: desligado (`if (reduced) return`).
- Progress bar: continua (sem animação de movimento, só width).
- Nada fica invisível: todo conteúdo visível por padrão sem JS.

## Orçamento de performance

| Item | Limite | Status |
|---|---|---|
| JS total (gzip) | 120 KB | app.js (~28 KB) + detail.js (~6 KB) |
| CSS (gzip) | 20 KB | Tailwind purge + ~5 KB custom |
| Animações | 60 fps | só `transform` e `opacity` |
| CLS | 0 | contadores com largura reservada |
| Canvas | pausa fora da viewport | IntersectionObserver + visibilitychange |
| `will-change` | pontual | só no canvas e cards de caso |
| `clientWidth` | 1×/frame | resize separado do loop |

## Acessibilidade

- Skip link: primeira tab vai ao `#conteudo`.
- Foco visível: ring 2px violeta em todos os elementos interativos.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<aside>`.
- `aria-live="polite"` no stack explorer.
- Canvas: `role="img"` com `aria-label` descritivo.
- Paleta de comandos: `role="dialog"`, `aria-modal="true"`, trap de foco, label visível.
- Formulário: labels sempre visíveis, `aria-describedby` para erros, `aria-invalid`.
- TOC: `role="listbox"` com `role="option"` por item.
- Breadcrumb: `<nav aria-label="breadcrumb">` com `<ol>`.

## Adaptações registradas (design-taste-frontend sobre Thymeleaf)

A skill `design-taste-frontend` pressupõe o kit HTML estático dela e scripts próprios de verificação.
Aqui o stack é Spring Boot + Thymeleaf + Tailwind. Adaptações aplicadas mantendo o princípio:

- Em vez do kit de layout/motion da skill, o movimento é CSS + JS próprio (um `motion.js` único),
  respeitando os mesmos princípios: entrada do hero uma vez, hover que responde ao ponteiro,
  revelações sem "fade-in em tudo a cada scroll", nada de parallax em texto.
- Em vez dos deals/gates da skill (que operam sobre arquivos estáticos), a verificação é feita com o
  Playwright MCP direto na aplicação servida (duas línguas, dois tamanhos, console, CSP, foco,
  reduced motion).
- Um único acento, uma família de botões, um raio, uma escala tipográfica — como a skill exige.
- CSP com nonce para scripts e estilos inline zero (variáveis CSS definidas via CSSOM com nonce).
