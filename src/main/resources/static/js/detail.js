(function () {
  'use strict';

  /* -- diagramas SVG por caso -- */
  var DIAGRAMS = {
    'pipeline-midia': {
      nodes: [
        { id: 'fontes', label: 'Fontes (50+)', x: 60, y: 40 },
        { id: 'camel',  label: 'Apache Camel', x: 230, y: 40 },
        { id: 'kafka',  label: 'Kafka',         x: 400, y: 40, main: true },
        { id: 'worker', label: 'Workers',       x: 400, y: 140 },
        { id: 'pg',     label: 'PostgreSQL',    x: 230, y: 140, main: true },
        { id: 'redis',  label: 'Redis',         x: 60, y: 140 },
      ],
      edges: [
        ['fontes','camel','active'], ['camel','kafka','active'],
        ['kafka','worker','active'], ['worker','pg','active'],
        ['pg','redis','passive'],    ['redis','fontes','passive'],
      ],
      metric: { label: '6 → 50+ fontes/dia', color: '#9D7BFF' },
    },
    'disco-cheio': {
      nodes: [
        { id: 'cron',   label: 'Cron Job',      x: 60, y: 40 },
        { id: 'scan',   label: 'Scanner',       x: 230, y: 40 },
        { id: 'minio',  label: 'MinIO',         x: 400, y: 40, main: true },
        { id: 'pg',     label: 'PostgreSQL',    x: 230, y: 140, main: true },
        { id: 'notify', label: 'Notify',        x: 60, y: 140 },
      ],
      edges: [
        ['cron','scan','active'], ['scan','minio','active'],
        ['scan','pg','active'], ['pg','notify','passive'],
      ],
      metric: { label: '-19 GB recuperados', color: '#5EE1D1' },
    },
    'mcp-conciliacao': {
      nodes: [
        { id: 'externo', label: 'BaaS externo', x: 60, y: 40 },
        { id: 'camel',   label: 'Camel Router',  x: 230, y: 40, main: true },
        { id: 'kafka',   label: 'Kafka',          x: 400, y: 40 },
        { id: 'worker',  label: 'Conciliador',   x: 400, y: 140, main: true },
        { id: 'pg',      label: 'SQL Server',     x: 230, y: 140 },
        { id: 'dd',      label: 'Datadog',        x: 60, y: 140 },
      ],
      edges: [
        ['externo','camel','active'], ['camel','kafka','active'],
        ['kafka','worker','active'], ['worker','pg','active'],
        ['pg','dd','passive'], ['camel','dd','passive'],
      ],
    },
    'conciliacao-baas': {
      nodes: [
        { id: 'baas',    label: 'BaaS',          x: 60, y: 40 },
        { id: 'gateway', label: 'Spring Gateway', x: 230, y: 40, main: true },
        { id: 'kafka',   label: 'Kafka',          x: 400, y: 40 },
        { id: 'worker',  label: 'Worker',         x: 400, y: 140 },
        { id: 'pg',      label: 'PostgreSQL',     x: 230, y: 140, main: true },
        { id: 'redis',   label: 'Redis',          x: 60, y: 140 },
      ],
      edges: [
        ['baas','gateway','active'], ['gateway','kafka','active'],
        ['kafka','worker','active'], ['worker','pg','active'],
        ['gateway','redis','passive'], ['redis','baas','passive'],
      ],
    },
    'event-driven-kafka': {
      nodes: [
        { id: 'prod',    label: 'Producer',      x: 60, y: 40 },
        { id: 'kafka',   label: 'Kafka',         x: 230, y: 40, main: true },
        { id: 'cons1',   label: 'Consumer A',    x: 400, y: 20 },
        { id: 'cons2',   label: 'Consumer B',    x: 400, y: 80 },
        { id: 'pg',      label: 'PostgreSQL',    x: 230, y: 140, main: true },
      ],
      edges: [
        ['prod','kafka','active'], ['kafka','cons1','active'],
        ['kafka','cons2','active'], ['cons1','pg','passive'],
        ['cons2','pg','passive'],
      ],
      tradeoff: 'At-least-once delivery exige idempotencia no consumer',
    },
    'api-multitenant': {
      nodes: [
        { id: 'client',  label: 'Cliente',       x: 60, y: 40 },
        { id: 'gateway', label: 'Gateway',       x: 230, y: 40, main: true },
        { id: 'tenant',  label: 'TenantResolver', x: 400, y: 40 },
        { id: 'schema',  label: 'DB Schema',     x: 400, y: 140, main: true },
        { id: 'cache',   label: 'Redis',         x: 230, y: 140 },
      ],
      edges: [
        ['client','gateway','active'], ['gateway','tenant','active'],
        ['tenant','schema','active'], ['gateway','cache','passive'],
        ['cache','client','passive'],
      ],
      tradeoff: 'Schema-per-tenant isola dados, aumenta custo de migracoes',
    },
    'ocr-async': {
      nodes: [
        { id: 'upload',  label: 'Upload API',    x: 60, y: 40 },
        { id: 'minio',   label: 'MinIO',         x: 230, y: 40, main: true },
        { id: 'kafka',   label: 'Kafka',         x: 400, y: 40 },
        { id: 'ocr',     label: 'OCR Worker',    x: 400, y: 140, main: true },
        { id: 'pg',      label: 'PostgreSQL',    x: 230, y: 140 },
        { id: 'notify',  label: 'Webhook',       x: 60, y: 140 },
      ],
      edges: [
        ['upload','minio','active'], ['upload','kafka','active'],
        ['kafka','ocr','active'], ['ocr','pg','active'],
        ['pg','notify','passive'], ['minio','ocr','passive'],
      ],
    },
    'lojas-condominio': {
      nodes: [
        { id: 'app',     label: 'App React',     x: 60, y: 40 },
        { id: 'api',     label: 'Spring Boot',   x: 230, y: 40, main: true },
        { id: 'auth',    label: 'Auth/JWT',      x: 400, y: 40 },
        { id: 'pg',      label: 'PostgreSQL',    x: 230, y: 140, main: true },
        { id: 'mail',    label: 'E-mail',        x: 60, y: 140 },
      ],
      edges: [
        ['app','api','active'], ['api','auth','passive'],
        ['auth','api','passive'], ['api','pg','active'],
        ['api','mail','passive'],
      ],
    },
    'deposito-bebidas': {
      nodes: [
        { id: 'pdv',     label: 'PDV',           x: 60, y: 40 },
        { id: 'api',     label: 'Spring Boot',   x: 230, y: 40, main: true },
        { id: 'estoque', label: 'Estoque',       x: 400, y: 40, main: true },
        { id: 'pg',      label: 'PostgreSQL',    x: 230, y: 140 },
        { id: 'relat',   label: 'Relatorios',    x: 60, y: 140 },
      ],
      edges: [
        ['pdv','api','active'], ['api','estoque','active'],
        ['estoque','pg','active'], ['pg','relat','passive'],
        ['api','pg','passive'],
      ],
    },
  };

  /* -- renderizar diagrama SVG -- */
  function renderDiagram(container, slug) {
    var def = DIAGRAMS[slug];
    if (!def) {
      container.innerHTML = '<p class="font-mono text-[12px] text-ink-3">Diagrama indisponivel para este caso.</p>';
      return;
    }

    var W = 480, H = 190;
    var ACCENT = '#9D7BFF', CYAN = '#5EE1D1';
    var r = 22;

    /* calcular posicoes por id */
    var byId = {};
    def.nodes.forEach(function(n) { byId[n.id] = n; });

    var svgParts = ['<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" style="width:100%;max-height:200px">'];
    svgParts.push('<defs>');
    svgParts.push('<marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">');
    svgParts.push('<path d="M0,0 L0,6 L6,3 z" fill="' + CYAN + '" opacity="0.7"/>');
    svgParts.push('</marker>');
    svgParts.push('</defs>');

    /* arestas */
    def.edges.forEach(function(e) {
      var a = byId[e[0]], b = byId[e[1]];
      if (!a || !b) return;
      var color = e[2] === 'active' ? 'rgba(94,225,209,0.6)' : 'rgba(238,235,245,0.1)';
      var marker = e[2] === 'active' ? ' marker-end="url(#arr)"' : '';
      svgParts.push('<line x1="' + (a.x + r) + '" y1="' + (a.y + r) + '" x2="' + (b.x + r) + '" y2="' + (b.y + r) + '" stroke="' + color + '" stroke-width="1.2"' + marker + '/>');
    });

    /* nos */
    def.nodes.forEach(function(n) {
      var fill = n.main ? 'rgba(157,123,255,0.18)' : 'rgba(163,159,184,0.08)';
      var stroke = n.main ? ACCENT : 'rgba(238,235,245,0.18)';
      svgParts.push('<rect x="' + n.x + '" y="' + n.y + '" width="' + (r * 2) + '" height="' + (r * 2) + '" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>');
      svgParts.push('<text x="' + (n.x + r) + '" y="' + (n.y + r + 4) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="' + (n.main ? ACCENT : 'rgba(163,159,184,0.8)') + '">' + escapeHtml(n.label) + '</text>');
    });

    /* metrica ou trade-off */
    if (def.metric) {
      svgParts.push('<text x="8" y="' + (H - 6) + '" font-family="JetBrains Mono, monospace" font-size="10" fill="' + (def.metric.color || ACCENT) + '" opacity="0.8">' + escapeHtml(def.metric.label) + '</text>');
    }
    if (def.tradeoff) {
      svgParts.push('<text x="8" y="' + (H - 6) + '" font-family="JetBrains Mono, monospace" font-size="9" fill="rgba(163,159,184,0.6)">' + escapeHtml(def.tradeoff) + '</text>');
    }

    svgParts.push('</svg>');
    container.innerHTML = svgParts.join('');
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* -- TOC dinamico a partir dos headings -- */
  function buildToc() {
    var tocList = document.getElementById('toc-list');
    if (!tocList) return;
    var prose = document.querySelector('.prose-content');
    if (!prose) return;
    var headings = Array.prototype.slice.call(prose.querySelectorAll('h2, h3'));
    if (!headings.length) return;

    headings.forEach(function(h, i) {
      if (!h.id) h.id = 'section-' + i;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.className = 'toc-link' + (h.tagName === 'H3' ? ' pl-3' : '');
      a.textContent = h.textContent;
      li.appendChild(a);
      tocList.appendChild(li);
    });
  }

  /* -- diagrama: detectar slug do data-slug -- */
  function initDiagram() {
    var container = document.querySelector('.case-diagram');
    if (!container) return;
    var slug = container.dataset.slug || '';
    renderDiagram(container, slug);
  }

  /* -- paleta de comandos: itens da pagina de caso -- */
  function setupCmdItems() {
    var list = document.querySelector('[data-cmd-list]');
    if (!list) return;
    var prose = document.querySelector('.prose-content');
    if (!prose) return;
    var headings = Array.prototype.slice.call(prose.querySelectorAll('h2'));
    headings.forEach(function(h) {
      if (!h.id) return;
      var li = document.createElement('li');
      li.setAttribute('data-cmd-item', '');
      li.setAttribute('role', 'option');
      li.innerHTML = '<span class="cmd-icon" aria-hidden="true">#</span><a href="#' + h.id + '">' + escapeHtml(h.textContent) + '</a>';
      list.appendChild(li);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildToc();
    initDiagram();
    setupCmdItems();
  });
})();
