(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  /* ---- menu mobile ---- */
  function menu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var panel = document.querySelector('[data-menu]');
    if (!toggle || !panel) return;
    toggle.addEventListener('click', function () {
      var open = panel.hasAttribute('hidden');
      if (open) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
      toggle.setAttribute('aria-expanded', String(open));
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        panel.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---- htmx 1.x ---- */
  function htmxErrors() {
    document.body.addEventListener('htmx:beforeSwap', function (e) {
      var status = e.detail.xhr.status;
      if (status === 422 || status === 429 || status === 503) {
        e.detail.shouldSwap = true;
        e.detail.isError = false;
      }
    });
  }

  function htmxFocus() {
    document.body.addEventListener('htmx:afterSwap', function (e) {
      var panel = e.target.closest('#contact-panel') || e.target;
      var target = panel.querySelector('[data-autofocus]');
      if (target) target.focus();
    });
  }

  /* ---- alternador de idioma preserva a ancora ---- */
  function langToggle() {
    var link = document.querySelector('[data-lang-switch]');
    if (!link) return;
    link.addEventListener('click', function () {
      if (location.hash) link.setAttribute('href', link.dataset.langSwitch + location.hash);
    });
  }

  /* ---- stagger via data-i ---- */
  function stagger() {
    document.querySelectorAll('[data-i]').forEach(function (el) {
      el.style.setProperty('--i', el.dataset.i);
    });
  }

  /* ---- revelacao no scroll ---- */
  function reveals() {
    var items = document.querySelectorAll('.reveal, .fade-up, .line-mask');
    if (!('IntersectionObserver' in window) || reduced) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- glow dos cards segue o cursor ---- */
  function cardGlow() {
    if (reduced) return;
    document.querySelectorAll('.card-glow').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---- tilt 3D em cards de caso ---- */
  function cardTilt() {
    if (reduced || window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.case-card').forEach(function (card) {
      card.style.transformStyle = 'preserve-3d';
      card.style.willChange = 'transform';
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var cx = (e.clientX - r.left) / r.width - 0.5;
        var cy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(700px) rotateY(' + (cx * 7) + 'deg) rotateX(' + (-cy * 5) + 'deg)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transition = 'transform 400ms cubic-bezier(0.22,1,0.36,1)';
        card.style.transform = '';
        setTimeout(function () { card.style.transition = ''; }, 400);
      });
    });
  }

  /* ---- botao magnetico ---- */
  function magnetic() {
    if (reduced || window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.18;
        var y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.transition = 'transform 220ms cubic-bezier(0.22,1,0.36,1)';
        btn.style.transform = '';
        setTimeout(function () { btn.style.transition = ''; }, 220);
      });
    });
  }

  /* ---- contadores ---- */
  function counters() {
    var els = document.querySelectorAll('[data-count-to]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduced) {
      els.forEach(function (el) { el.textContent = el.dataset.countTo + (el.dataset.countSuffix || ''); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target;
        var to = parseFloat(el.dataset.countTo);
        var from = parseFloat(el.dataset.countFrom || '0');
        var suffix = el.dataset.countSuffix || '';
        var start = null, dur = 1200;
        function step(ts) {
          if (start === null) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = from + (to - from) * eased;
          el.textContent = (to % 1 === 0 ? Math.round(val) : val.toFixed(0)) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---- nav: fundo ao rolar + secao ativa ---- */
  function nav() {
    var bar = document.querySelector('.nav-bar');
    var links = Array.prototype.slice.call(document.querySelectorAll('[data-spy]'));
    var sections = links.map(function (l) { return document.querySelector(l.getAttribute('href').replace(/^.*#/, '#')); });
    function onScroll() {
      if (bar) bar.classList.toggle('scrolled', window.scrollY > 8);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if ('IntersectionObserver' in window && sections.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (l) { l.classList.remove('active'); });
          var active = links.find(function (l) { return l.getAttribute('href').indexOf('#' + en.target.id) !== -1; });
          if (active) active.classList.add('active');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { if (s) io.observe(s); });
    }
  }

  /* ---- halo do fundo acompanha o scroll ---- */
  function halo() {
    if (reduced) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY * 0.06, 220);
        document.documentElement.style.setProperty('--halo-y', y.toFixed(0) + 'px');
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---- timelines que se desenham ---- */
  function timeline() {
    var rails = Array.prototype.slice.call(document.querySelectorAll('[data-timeline]'));
    if (!rails.length) return;
    rails.forEach(function (rail) {
      var nodes = Array.prototype.slice.call(rail.querySelectorAll('.timeline-node'));
      if (reduced) {
        rail.style.setProperty('--draw', '1');
        nodes.forEach(function (n) { n.classList.add('is-active'); });
        return;
      }
      function onScroll() {
        var r = rail.getBoundingClientRect();
        var vh = window.innerHeight;
        var p = (vh * 0.65 - r.top) / r.height;
        p = Math.max(0, Math.min(1, p));
        rail.style.setProperty('--draw', p.toFixed(3));
        nodes.forEach(function (n) {
          var nr = n.getBoundingClientRect();
          n.classList.toggle('is-active', nr.top < vh * 0.66);
        });
      }
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    });
  }

  /* ---- visualizacao de arquitetura 3D (canvas 2.5D + GSAP motion) ---- */
  function archViz() {
    if (typeof gsap === 'undefined') return;

    var canvas = document.querySelector('[data-arch]');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mobile = window.matchMedia('(max-width: 640px)').matches;

    /* -- nos em espaco 3D normalizado -- */
    var allNodes = [
      /*  id            label               x      y      z      r   main  */
      /* -- entry ring (front arc, y-top) -- */
      { id: 'client',   label: 'Cliente',        x: -2.0, y: -1.6, z:  1.3, r:  9, main: false },
      { id: 'nginx',    label: 'Nginx',           x:  0.0, y: -2.0, z:  2.3, r: 12, main: true  },
      { id: 'gateway',  label: 'Spring Gateway',  x:  1.3, y: -0.8, z:  1.7, r: 13, main: true  },
      /* -- core (true center) -- */
      { id: 'spring1',  label: 'Spring Boot',     x:  0.0, y:  0.0, z:  0.0, r: 18, main: true  },
      { id: 'security', label: 'Spring Security', x: -1.3, y: -0.8, z:  1.7, r:  9, main: false },
      /* -- messaging ring (sides, same y plane as core) -- */
      { id: 'kafka',    label: 'Kafka',           x:  2.2, y:  0.7, z:  0.0, r: 14, main: true  },
      { id: 'camel',    label: 'Apache Camel',    x: -2.2, y:  0.7, z:  0.0, r:  9, main: false },
      /* -- worker (back-center) -- */
      { id: 'worker',   label: 'Worker',          x:  0.0, y:  1.6, z: -1.3, r: 10, main: false },
      /* -- persistence arc (back arc, y-bottom) -- */
      { id: 'postgres', label: 'PostgreSQL',      x: -1.7, y:  2.2, z: -1.8, r: 14, main: true  },
      { id: 'redis',    label: 'Redis',           x:  1.7, y:  2.2, z: -1.8, r: 13, main: true  },
      { id: 'minio',    label: 'MinIO',           x:  0.0, y:  2.2, z: -2.5, r:  9, main: false },
      /* -- observability (deep back, spread) -- */
      { id: 'datadog',  label: 'Datadog',         x: -2.0, y:  2.2, z: -0.7, r:  9, main: false },
      { id: 'nestjs',   label: 'NestJS',          x:  2.0, y:  2.2, z: -0.7, r:  9, main: false },
    ];

    /* -- Phase 2: estado por no (nascimento, hover, pulso) -- */
    allNodes.forEach(function(n) {
      n.state = { scale: reduced ? 1 : 0, opacity: reduced ? 1 : 0, glow: 0, pulseMagnitude: 1.0 };
    });

    /* -- arestas: [idxA, idxB, tipo] -- */
    var allEdgesDef = [
      [0, 1, 'passive'], [1, 2, 'active'], [2, 3, 'active'], [2, 4, 'passive'],
      [3, 5, 'active'],  [3, 6, 'passive'], [4, 5, 'passive'], [5, 7, 'active'],
      [6, 7, 'passive'], [7, 8, 'active'], [7, 9, 'active'], [7, 10, 'passive'],
      [8, 11, 'passive'], [9, 11, 'passive'], [10, 12, 'passive'],
    ];

    /* -- Phase 1 & 4: estado por aresta -- */
    var allEdgeStates = allEdgesDef.map(function() { return { opacity: reduced ? 1 : 0 }; });

    var requestPath = [0, 1, 2, 3, 5, 7, 8, 9];
    var mobileNodeIds = ['nginx','gateway','spring1','kafka','worker','postgres','redis'];

    var nodes = mobile
      ? allNodes.filter(function(n) { return mobileNodeIds.indexOf(n.id) !== -1; })
      : allNodes;

    function buildEdges() {
      var idxMap = {};
      nodes.forEach(function(n, i) { idxMap[n.id] = i; });
      var result = [];
      allEdgesDef.forEach(function(e, ei) {
        var a = idxMap[allNodes[e[0]].id];
        var b = idxMap[allNodes[e[1]].id];
        if (a !== undefined && b !== undefined) result.push([a, b, e[2], allEdgeStates[ei]]);
      });
      return result;
    }
    var edges = buildEdges();

    var W = 0, H = 0, cx = 0, cy = 0;
    var rotY = 0.3, rotX = 0.25;
    var targetRotY = rotY, targetRotX = rotX;
    var autoRotSpeed = (2 * Math.PI) / (20 * 60);
    var autoRotating = true;
    var autoRotTimer = null;
    var isDragging = false, dragPrevX = 0, dragPrevY = 0, dragDist = 0;
    var velY = 0, velX = 0;
    var zoomFactor = 1.5;
    var pointer = { x: -1, y: -1 };
    var hoveredNode = -1;
    var clickedNodeId = -1;
    var packets = [];
    var pulses = {};
    var DIST = 9.0;
    var FOV = 320;
    var bgOffset = 0;
    var bgGradient = null;

    var tooltip = { text: '', x: 0, y: 0, alpha: 0 };
    var TOOLTIPS = {
      nginx:    'Reverse proxy, TLS termination',
      gateway:  'Request routing & auth check',
      spring1:  'Core business logic, REST API',
      security: 'JWT + Spring Security filter chain',
      kafka:    'Async event bus, 3 partitions',
      camel:    'Integration router, 8 routes',
      worker:   'Async consumer, batch processor',
      postgres: 'Primary store, JSONB + JDBC',
      redis:    'Cache in-memory, ~10 ms latency',
      minio:    'Binary/document object storage',
      datadog:  'Metrics, traces, APM',
      nestjs:   'Secondary API, TypeScript',
      client:   'HTTP/2, TLS 1.3',
    };

    /* -- cores por categoria [R, G, B] -- */
    var NODE_COLORS = {
      client:   [96,  165, 250],  /* infra: blue */
      nginx:    [96,  165, 250],  /* infra: blue */
      gateway:  [157, 123, 255],  /* app: violet */
      spring1:  [167, 139, 250],  /* app hub: violet bright */
      security: [157, 123, 255],  /* app: violet */
      kafka:    [94,  225, 209],  /* msg: cyan */
      camel:    [94,  225, 209],  /* msg: cyan */
      worker:   [94,  225, 209],  /* msg: cyan */
      postgres: [74,  222, 128],  /* data: green */
      redis:    [74,  222, 128],  /* data: green */
      minio:    [74,  222, 128],  /* data: green */
      datadog:  [251, 146,  60],  /* obs: orange */
      nestjs:   [96,  165, 250],  /* infra: blue */
    };

    /* -- direcao do label por no: [dx, dy] (componentes normalizados) -- */
    var LABEL_OFFSETS = {
      client:   [-1,  -0.5],
      nginx:    [ 0,  -1  ],
      gateway:  [ 1,   0  ],
      spring1:  [-1,   0  ],
      security: [-1,   0  ],
      kafka:    [ 1,   0  ],
      camel:    [-1,   0  ],
      worker:   [ 1,   0.5],
      postgres: [-1,   0  ],
      redis:    [ 1,   0  ],
      minio:    [ 0,   1  ],
      datadog:  [-1,   0  ],
      nestjs:   [ 1,   0  ],
    };

    /* -- projecao 3D -- */
    function rotY3d(x, z, a) { return { x: x * Math.cos(a) + z * Math.sin(a), z: -x * Math.sin(a) + z * Math.cos(a) }; }
    function rotX3d(y, z, a) { return { y: y * Math.cos(a) - z * Math.sin(a), z: y * Math.sin(a) + z * Math.cos(a) }; }
    function project(n) {
      var rx = rotY3d(n.x, n.z, rotY);
      var rx2 = rotX3d(n.y, rx.z, rotX);
      var d = rx2.z + DIST;
      var sc = FOV * zoomFactor / Math.max(d, 0.5);
      return { sx: cx + rx.x * sc, sy: (cy + H * 0.03) + rx2.y * sc, sz: rx2.z, d: d };
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height; cx = W / 2; cy = H / 2;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      FOV = Math.min(480, Math.min(W, H) * (mobile ? 0.75 : 0.65));
      buildBgGradient();
    }

    /* -- Phase 5: dados dos nos para o painel -- */
    var NODE_DATA = {
      spring1:  { title: 'Spring Boot',      desc: 'Core de negócio e REST API. Roteamento, rate limiting e segurança de endpoints.', stack: ['Java 21','Spring Boot','REST'], caseLink: '/casos/pipeline-midia', caseText: 'Pipeline de mídia →' },
      postgres: { title: 'PostgreSQL',       desc: 'Banco primário com transações ACID, suporte a JSONB e segurança por linha.', stack: ['PostgreSQL','SQL','JDBC'], caseLink: '/casos/disco-cheio', caseText: 'Crise de disco cheio →' },
      redis:    { title: 'Redis',            desc: 'Cache e fila. Rate limit counters, agendamento de jobs e status em tempo real.', stack: ['Redis','Pub/Sub','Cache'], caseLink: null, caseText: null },
      kafka:    { title: 'Kafka',            desc: 'Event streaming. Desacopla serviços e garante entrega com 3 partições.', stack: ['Kafka','Event Sourcing','Avro'], caseLink: '/casos/pipeline-midia', caseText: 'Pipeline de mídia →' },
      gateway:  { title: 'Spring Gateway',   desc: 'Roteamento e verificação de autenticação JWT. Ponto único de entrada.', stack: ['Spring Cloud Gateway','JWT'], caseLink: null, caseText: null },
      nginx:    { title: 'Nginx',            desc: 'Reverse proxy com terminação TLS e balanceamento de carga na borda.', stack: ['Nginx','TLS 1.3','HTTP/2'], caseLink: null, caseText: null },
      worker:   { title: 'Worker',           desc: 'Consumidor assíncrono para processamento em batch e pipelines de longa duração.', stack: ['Java','Kafka Consumer','Batch'], caseLink: '/casos/pipeline-midia', caseText: 'Pipeline de mídia →' },
      security: { title: 'Spring Security',  desc: 'Cadeia de filtros JWT e autorização baseada em papéis e escopos.', stack: ['Spring Security','JWT','OAuth2'], caseLink: null, caseText: null },
      camel:    { title: 'Apache Camel',     desc: 'Roteador de integração com 8 rotas configuradas para transformação de dados.', stack: ['Apache Camel','EIP','Routes'], caseLink: null, caseText: null },
      minio:    { title: 'MinIO',            desc: 'Armazenamento de objetos binários e documentos. API compatível com S3.', stack: ['MinIO','S3 API','Object Storage'], caseLink: null, caseText: null },
      datadog:  { title: 'Datadog',          desc: 'Métricas, traces distribuídos e APM. Alertas de produção em tempo real.', stack: ['Datadog','APM','Traces'], caseLink: null, caseText: null },
      nestjs:   { title: 'NestJS',           desc: 'API secundária em TypeScript para integrações com parceiros externos.', stack: ['NestJS','TypeScript','REST'], caseLink: null, caseText: null },
      client:   { title: 'Cliente',          desc: 'Conexão via HTTP/2 com TLS 1.3. Ponto de origem dos requests externos.', stack: ['HTTP/2','TLS 1.3'], caseLink: null, caseText: null },
    };

    /* -- Phase 5: painel lateral -- */
    var panelOpen = false;
    var techPanel = (function() {
      var el = document.createElement('div');
      el.id = 'techPanel';
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('role', 'complementary');
      el.setAttribute('aria-label', 'Detalhes do componente');

      var closeBtn = document.createElement('button');
      closeBtn.className = 'tech-panel-close';
      closeBtn.textContent = '×';
      closeBtn.setAttribute('aria-label', 'Fechar painel');
      closeBtn.addEventListener('click', closePanel);

      var titleEl = document.createElement('h3');
      titleEl.id = 'techPanelTitle';
      titleEl.className = 'tech-panel-title';

      var descEl = document.createElement('p');
      descEl.id = 'techPanelDesc';
      descEl.className = 'tech-panel-desc';

      var stackEl = document.createElement('div');
      stackEl.id = 'techPanelStack';
      stackEl.className = 'tech-panel-stack';

      var linkEl = document.createElement('a');
      linkEl.id = 'techPanelLink';
      linkEl.className = 'tech-panel-link';

      el.appendChild(closeBtn);
      el.appendChild(titleEl);
      el.appendChild(descEl);
      el.appendChild(stackEl);
      el.appendChild(linkEl);
      document.body.appendChild(el);
      gsap.set(el, { xPercent: 100, opacity: 0 });
      return el;
    })();

    function openPanel(node) {
      var data = NODE_DATA[node.id];
      if (!data) return;

      document.getElementById('techPanelTitle').textContent = data.title;
      document.getElementById('techPanelDesc').textContent = data.desc;

      var stackEl = document.getElementById('techPanelStack');
      while (stackEl.firstChild) stackEl.removeChild(stackEl.firstChild);
      data.stack.forEach(function(tech) {
        var badge = document.createElement('span');
        badge.className = 'tech-badge';
        badge.textContent = tech;
        stackEl.appendChild(badge);
      });

      var linkEl = document.getElementById('techPanelLink');
      if (data.caseLink) {
        linkEl.textContent = data.caseText;
        linkEl.href = data.caseLink;
        linkEl.style.display = '';
      } else {
        linkEl.style.display = 'none';
      }

      techPanel.setAttribute('aria-hidden', 'false');
      techPanel.classList.add('is-open');
      panelOpen = true;

      if (reduced) {
        gsap.set(techPanel, { xPercent: 0, opacity: 1 });
      } else {
        gsap.to(techPanel, { xPercent: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
      }
    }

    function closePanel() {
      panelOpen = false;
      techPanel.classList.remove('is-open');
      techPanel.setAttribute('aria-hidden', 'true');
      if (reduced) {
        gsap.set(techPanel, { xPercent: 100, opacity: 0 });
      } else {
        gsap.to(techPanel, { xPercent: 100, opacity: 0, duration: 0.3, ease: 'power2.in' });
      }
      if (clickedNodeId >= 0) {
        resetHighlight();
        clickedNodeId = -1;
      }
    }

    /* -- Phase 6: mapeamento de destinos e BFS -- */
    var destinations = {
      spring1: 'postgres', postgres: 'redis', redis: 'client',
      kafka: 'spring1', client: 'spring1', nginx: 'gateway',
      gateway: 'spring1', security: 'spring1', camel: 'worker',
      worker: 'postgres', minio: 'worker', datadog: 'spring1', nestjs: 'spring1',
    };

    function bfs(startId, endId) {
      var adj = {};
      nodes.forEach(function(n) { adj[n.id] = []; });
      edges.forEach(function(e) {
        var aId = nodes[e[0]].id, bId = nodes[e[1]].id;
        if (adj[aId]) adj[aId].push(bId);
        if (adj[bId]) adj[bId].push(aId);
      });
      if (!adj[startId] || !adj[endId]) return null;
      var queue = [[startId]];
      var visited = {}; visited[startId] = true;
      while (queue.length) {
        var path = queue.shift();
        var cur = path[path.length - 1];
        if (cur === endId) return path;
        (adj[cur] || []).forEach(function(next) {
          if (!visited[next]) { visited[next] = true; queue.push(path.concat(next)); }
        });
      }
      return null;
    }

    function highlightPath(nodeIdx) {
      var node = nodes[nodeIdx];
      if (!node) return;
      var dest = destinations[node.id];
      if (!dest) return;
      var path = bfs(node.id, dest);
      if (!path) return;
      var pathSet = {};
      path.forEach(function(id) { pathSet[id] = true; });

      edges.forEach(function(e) {
        var onPath = pathSet[nodes[e[0]].id] && pathSet[nodes[e[1]].id];
        if (reduced) { e[3].opacity = onPath ? 1.0 : 0.15; }
        else { gsap.to(e[3], { opacity: onPath ? 1.0 : 0.15, duration: 0.4 }); }
      });
      nodes.forEach(function(n) {
        var onPath = !!pathSet[n.id];
        if (reduced) { n.state.opacity = onPath ? 1.0 : 0.25; n.state.glow = onPath ? 1.2 : 0; }
        else {
          gsap.killTweensOf(n.state, 'opacity,glow');
          gsap.to(n.state, { opacity: onPath ? 1.0 : 0.25, glow: onPath ? 1.2 : 0, duration: 0.4 });
        }
      });
    }

    function resetHighlight() {
      nodes.forEach(function(n) {
        if (reduced) { n.state.opacity = 1; n.state.glow = 0; n.state.scale = 1; }
        else { gsap.killTweensOf(n.state, 'opacity,glow,scale'); gsap.to(n.state, { opacity: 1, glow: 0, scale: 1, duration: 0.3 }); }
      });
      edges.forEach(function(e) {
        if (reduced) { e[3].opacity = 1; }
        else { gsap.to(e[3], { opacity: 1, duration: 0.3 }); }
      });
    }

    /* -- Phase 4: hover com GSAP -- */
    function applyHover(newIdx) {
      if (newIdx === hoveredNode) return;
      hoveredNode = newIdx;

      /* em modo reduced: mudanca instantanea e redesenho */
      if (reduced) {
        if (newIdx >= 0) {
          nodes.forEach(function(n, i) {
            n.state.opacity = i === newIdx ? 1.0 : 0.4;
            n.state.glow = i === newIdx ? 1.5 : 0;
          });
          edges.forEach(function(e) {
            e[3].opacity = (e[0] === newIdx || e[1] === newIdx) ? 1.0 : 0.15;
          });
        } else {
          nodes.forEach(function(n) { n.state.opacity = 1; n.state.glow = 0; });
          edges.forEach(function(e) { e[3].opacity = 1; });
        }
        drawScene();
        return;
      }

      /* nao sobreescrever destaque de caminho ativo */
      if (clickedNodeId >= 0) return;

      if (newIdx >= 0) {
        var connSet = {};
        edges.forEach(function(e) {
          if (e[0] === newIdx) connSet[e[1]] = true;
          if (e[1] === newIdx) connSet[e[0]] = true;
        });
        nodes.forEach(function(n, i) {
          gsap.killTweensOf(n.state, 'scale,opacity,glow');
          if (i === newIdx) {
            gsap.to(n.state, { glow: 1.5, scale: 1.15, opacity: 1.0, duration: 0.3, ease: 'power2.out' });
          } else {
            gsap.to(n.state, { glow: 0, scale: 1.0, opacity: connSet[i] ? 0.65 : 0.3, duration: 0.3 });
          }
        });
        edges.forEach(function(e) {
          gsap.to(e[3], { opacity: (e[0] === newIdx || e[1] === newIdx) ? 1.0 : 0.15, duration: 0.3 });
        });
      } else {
        nodes.forEach(function(n) {
          gsap.killTweensOf(n.state, 'scale,opacity,glow');
          gsap.to(n.state, { glow: 0, scale: 1.0, opacity: 1.0, duration: 0.3 });
        });
        edges.forEach(function(e) { gsap.to(e[3], { opacity: 1.0, duration: 0.3 }); });
      }
    }

    /* -- spawnear pacote -- */
    function spawnPacket(pathNodes) {
      if (!pathNodes) {
        var actives = edges.filter(function(e) { return e[2] === 'active'; });
        if (!actives.length) return;
        var e = actives[(Math.random() * actives.length) | 0];
        packets.push({ a: e[0], b: e[1], t: 0, speed: 0.004 + Math.random() * 0.004, path: null, pi: 0, full: false, history: [] });
      } else {
        var pathIdx = pathNodes.map(function(id) {
          return nodes.findIndex(function(n) { return n.id === id; });
        }).filter(function(i) { return i !== -1; });
        if (pathIdx.length < 2) return;
        packets.push({ a: pathIdx[0], b: pathIdx[1], t: 0, speed: 0.0045, path: pathIdx, pi: 0, full: true, history: [] });
      }
    }

    function buildBgGradient() {
      if (!ctx) return;
      bgGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.65);
      bgGradient.addColorStop(0,   'rgba(157,123,255,0.07)');
      bgGradient.addColorStop(0.55,'rgba(94,225,209,0.025)');
      bgGradient.addColorStop(1,   'rgba(0,0,0,0)');
    }

    function drawBackground(offset) {
      /* radial aura */
      if (bgGradient) {
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, W, H);
      }
      /* animated grid */
      var sp = mobile ? 36 : 50;
      var ox = offset % sp;
      ctx.save();
      ctx.strokeStyle = 'rgba(157,123,255,0.055)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (var gx = ox - sp; gx <= W + sp; gx += sp) {
        ctx.moveTo(gx, 0); ctx.lineTo(gx, H);
      }
      for (var gy = 0; gy <= H; gy += sp) {
        ctx.moveTo(0, gy); ctx.lineTo(W, gy);
      }
      ctx.stroke();
      /* intersection dots (desktop only) */
      if (!mobile) {
        ctx.fillStyle = 'rgba(157,123,255,0.14)';
        for (var dx = ox - sp; dx <= W + sp; dx += sp) {
          for (var dy = 0; dy <= H; dy += sp) {
            ctx.fillRect(dx - 1, dy - 1, 2, 2);
          }
        }
      }
      ctx.restore();
    }

    /* -- drawScene principal -- */
    function drawScene() {
      ctx.clearRect(0, 0, W, H);
      drawBackground(bgOffset);

      var projected = nodes.map(function(n) { return project(n); });
      var order = nodes.map(function(_, i) { return i; });
      order.sort(function(a, b) { return projected[b].sz - projected[a].sz; });

      /* glow de chegada (pulso de pacotes) */
      var glowMap = {};
      Object.keys(pulses).forEach(function(ni) {
        glowMap[ni] = Math.max(glowMap[ni] || 0, 1 - pulses[ni].t);
      });

      var allZ = projected.map(function(p) { return p.sz; });
      var minZ = Math.min.apply(null, allZ), maxZ = Math.max.apply(null, allZ);
      var zRange = maxZ - minZ || 1;

      /* -- arestas com glow nas ativas -- */
      edges.forEach(function(e) {
        var pa = projected[e[0]], pb = projected[e[1]];
        var szMid = (projected[e[0]].sz + projected[e[1]].sz) / 2;
        var fogRaw = 1 - (szMid - minZ) / zRange;
        var fog = Math.max(0.05, Math.pow(fogRaw, 1.1));
        var alpha = fog * e[3].opacity;

        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);

        if (e[2] === 'active') {
          if (!mobile) {
            ctx.shadowColor = 'rgba(94,225,209,' + (alpha * 0.7).toFixed(3) + ')';
            ctx.shadowBlur = 8;
          }
          ctx.lineWidth = 1.7;
          ctx.strokeStyle = 'rgba(94,225,209,' + (alpha * 0.95).toFixed(3) + ')';
          ctx.stroke();
          if (!mobile) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }
        } else {
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = 'rgba(238,235,245,' + (alpha * 0.18).toFixed(4) + ')';
          ctx.stroke();
        }
      });

      /* -- Phase 1: pacotes com trilha luminosa -- */
      packets.forEach(function(pk) {
        var pa = projected[pk.a], pb = projected[pk.b];
        var t = pk.t;
        var px2 = pa.sx + (pb.sx - pa.sx) * t;
        var py2 = pa.sy + (pb.sy - pa.sy) * t;

        pk.history.push({ x: px2, y: py2 });
        if (pk.history.length > 28) pk.history.shift();

        var pz = nodes[pk.a].z + (nodes[pk.b].z - nodes[pk.a].z) * t;
        var rpk = rotY3d(0, pz, rotY);
        var rpkX = rotX3d(0, rpk.z, rotX);
        var fog = Math.max(0.3, 1 - (rpkX.z - minZ) / zRange * 0.6);

        /* trilha com fade exponencial */
        if (!reduced && pk.history.length > 1) {
          for (var hi = 1; hi < pk.history.length; hi++) {
            var ratio = hi / pk.history.length;
            var trailAlpha = fog * Math.pow(ratio, 1.2) * 0.95;
            ctx.beginPath();
            ctx.moveTo(pk.history[hi - 1].x, pk.history[hi - 1].y);
            ctx.lineTo(pk.history[hi].x, pk.history[hi].y);
            ctx.lineWidth = 1.0 + ratio * 2.8;
            ctx.strokeStyle = 'rgba(94,225,209,' + trailAlpha.toFixed(3) + ')';
            ctx.stroke();
          }
        }

        /* ponto do pacote */
        ctx.beginPath();
        ctx.arc(px2, py2, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(94,225,209,' + fog.toFixed(2) + ')';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px2, py2, 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(94,225,209,' + (fog * 0.22).toFixed(3) + ')';
        ctx.fill();
      });

      /* -- nos (ordem z, longe primeiro) -- */
      order.forEach(function(i) {
        var n = nodes[i];
        var p = projected[i];
        var ns = n.state;
        var landingGlow = glowMap[i] || 0;
        var totalGlow = ns.glow + landingGlow;

        var fogRaw = 1 - (p.sz - minZ) / zRange;
        var fog = Math.max(0.08, Math.pow(fogRaw, 1.3));

        var pulseFactor = 1 + (ns.pulseMagnitude - 1) * 0.6;
        var r = n.r * (0.6 + fog * 0.4) * (mobile ? 0.85 : 1) * ns.scale * pulseFactor;
        if (r <= 0.5) return;

        var finalAlpha = ns.opacity * fog;
        if (finalAlpha < 0.03) return;

        var rgb = NODE_COLORS[n.id] || [157, 123, 255];
        var R = rgb[0], G = rgb[1], B = rgb[2];
        var cs = 'rgba(' + R + ',' + G + ',' + B + ',';
        var isHub = n.id === 'spring1';

        /* 1. anel externo decorativo (apenas hub e destaque) */
        if (isHub || totalGlow > 0.3) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + (isHub ? 8 : 4), 0, Math.PI * 2);
          ctx.strokeStyle = cs + (finalAlpha * (isHub ? 0.55 : totalGlow * 0.3)).toFixed(3) + ')';
          ctx.lineWidth = isHub ? 1.5 : 0.8;
          ctx.stroke();
        }

        /* 1b. aneis de sonar pulsantes (apenas spring1) */
        if (isHub && !mobile) {
          for (var ri = 0; ri < 3; ri++) {
            var sPhase = ((currentTs / 2800) + ri * 0.333) % 1.0;
            var sRadius = r * 1.3 + sPhase * r * 4.5;
            var sAlpha = (1 - sPhase) * 0.55 * finalAlpha;
            if (sAlpha > 0.015) {
              ctx.beginPath();
              ctx.arc(p.sx, p.sy, sRadius, 0, Math.PI * 2);
              ctx.strokeStyle = cs + sAlpha.toFixed(3) + ')';
              ctx.lineWidth = 1.4 * (1 - sPhase);
              ctx.stroke();
            }
          }
        }

        /* 2. preenchimento interno (glass morphism) */
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r - 0.5, 0, Math.PI * 2);
        ctx.fillStyle = cs + (finalAlpha * (isHub ? 0.32 : 0.18)).toFixed(3) + ')';
        ctx.fill();

        /* 3. anel principal com glow (shadow GPU-acelerado) */
        var glowBlur = (isHub ? 32 : 14) + totalGlow * 24;
        if (!mobile) {
          ctx.shadowColor = cs + Math.min(1, finalAlpha * 2.0).toFixed(2) + ')';
          ctx.shadowBlur = glowBlur;
        }
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.strokeStyle = cs + Math.min(1, finalAlpha * 1.6).toFixed(3) + ')';
        ctx.lineWidth = isHub ? 2.2 : 1.6;
        ctx.stroke();
        if (!mobile) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

        /* 4. ponto central de brilho */
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r * (isHub ? 0.25 : 0.2), 0, Math.PI * 2);
        ctx.fillStyle = cs + (finalAlpha * 0.85).toFixed(3) + ')';
        ctx.fill();

        /* rotulos */
        if (mobile) return;
        if (fog < 0.2 || ns.opacity < 0.35) return;

        var off = LABEL_OFFSETS[n.id] || [1, 0];
        var offLen = Math.sqrt(off[0] * off[0] + off[1] * off[1]) || 1;
        var labelDist = r + (isHub ? 11 : 7);
        var lx = p.sx + (off[0] / offLen) * labelDist;
        var ly = p.sy + (off[1] / offLen) * labelDist;

        var fontSize = isHub ? 13 : (n.main ? 12 : 11);
        ctx.font = fontSize + 'px "JetBrains Mono", monospace';
        var labelText = n.label;
        var textW = ctx.measureText(labelText).width;

        var alignX = off[0] < -0.3 ? 'right' : (off[0] > 0.3 ? 'left' : 'center');
        var alignY = off[1] < -0.3 ? 'bottom' : (off[1] > 0.3 ? 'top' : 'middle');
        ctx.textAlign = alignX;
        ctx.textBaseline = alignY;

        /* caixa de fundo para legibilidade */
        var bx = alignX === 'right' ? lx - textW : (alignX === 'center' ? lx - textW * 0.5 : lx);
        var by = alignY === 'bottom' ? ly - fontSize : (alignY === 'middle' ? ly - fontSize * 0.5 : ly);
        ctx.fillStyle = 'rgba(8,7,16,0.82)';
        ctx.fillRect(bx - 3, by - 2, textW + 6, fontSize + 4);

        var labelAlpha = Math.min(1, i === hoveredNode ? fog + 0.3 : fog * 0.95);
        ctx.fillStyle = cs + labelAlpha.toFixed(2) + ')';
        ctx.fillText(labelText, lx, ly);

        /* resetar estado de texto */
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      });

      /* -- tooltip (canvas) -- */
      if (tooltip.alpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = tooltip.alpha;
        var pad = 8;
        ctx.font = '11px "JetBrains Mono", monospace';
        var tw = ctx.measureText(tooltip.text).width;
        var th2 = 18;
        var tx = Math.min(tooltip.x + 12, W - tw - pad * 2 - 2);
        var ty = tooltip.y - th2 - 4;
        ctx.fillStyle = 'rgba(18,16,28,0.92)';
        ctx.beginPath();
        ctx.roundRect(tx - pad, ty - pad / 2, tw + pad * 2, th2 + pad, 4);
        ctx.fill();
        ctx.fillStyle = '#5EE1D1';
        ctx.fillText(tooltip.text, tx, ty + th2 / 2 + 3);
        ctx.restore();
      }
    }

    /* -- RAF loop -- */
    var running = false;
    var lastSpawn = 0, lastFullPath = 0;
    var currentTs = 0;

    function frame(ts) {
      if (!running) return;
      currentTs = ts;

      if (autoRotating && !reduced) {
        rotY += autoRotSpeed; targetRotY = rotY;
        var targetTilt = 0.22 + 0.09 * Math.sin(ts * 0.00032);
        rotX += (targetTilt - rotX) * 0.012;
        velY = 0; velX = 0;
      } else if (isDragging) {
        rotY += (targetRotY - rotY) * 0.35;
        rotX += (targetRotX - rotX) * 0.35;
        rotX = Math.max(-0.7, Math.min(1.0, rotX));
      } else {
        velY *= 0.90; velX *= 0.90;
        rotY += velY; rotX += velX;
        rotX = Math.max(-0.7, Math.min(1.0, rotX));
        targetRotY = rotY; targetRotX = rotX;
      }

      if (ts - lastSpawn > (mobile ? 900 : 200) && packets.length < (mobile ? 5 : 22) && !reduced) {
        spawnPacket(null); lastSpawn = ts;
      }
      if (!mobile && ts - lastFullPath > 8000 && packets.length < 6 && !reduced) {
        spawnPacket(requestPath.map(function(i) { return allNodes[i].id; }));
        lastFullPath = ts;
      }

      var nextPkts = [];
      packets.forEach(function(pk) {
        pk.t += pk.speed;
        if (pk.t >= 1) {
          pulses[pk.b] = { t: 0 };
          if (pk.path && pk.pi + 1 < pk.path.length - 1) {
            pk.pi++; pk.a = pk.path[pk.pi]; pk.b = pk.path[pk.pi + 1]; pk.t = 0; pk.history = [];
            nextPkts.push(pk);
          }
        } else { nextPkts.push(pk); }
      });
      packets = nextPkts;

      Object.keys(pulses).forEach(function(k) {
        pulses[k].t += 0.04;
        if (pulses[k].t >= 1) delete pulses[k];
      });

      var targetAlpha = hoveredNode >= 0 && TOOLTIPS[nodes[hoveredNode] && nodes[hoveredNode].id] ? 1 : 0;
      tooltip.alpha += (targetAlpha - tooltip.alpha) * 0.12;

      if (!reduced) bgOffset = (bgOffset + 0.3) % (mobile ? 36 : 50);
      drawScene();
      requestAnimationFrame(frame);
    }

    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
    function stop()  { running = false; }

    resize();

    /* -- Phase 7: entrada com scroll -- */
    var container = document.getElementById('archContainer');
    if (container && window.ScrollTrigger && !reduced) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.set(container, { scale: 0.9 });
      ScrollTrigger.create({
        trigger: container,
        start: 'top 85%',
        once: true,
        onEnter: function() { gsap.to(container, { scale: 1, duration: 0.6, ease: 'power2.out' }); },
      });
    }

    /* -- Phase 2: nascimento sequencial dos nos -- */
    var birthDelay = (container && window.ScrollTrigger && !reduced) ? 0.4 : 0;
    if (reduced) {
      allNodes.forEach(function(n) { n.state.scale = 1; n.state.opacity = 1; });
      allEdgeStates.forEach(function(es) { es.opacity = 1; });
      drawScene();
    } else {
      nodes.forEach(function(n, i) {
        gsap.to(n.state, {
          scale: 1, opacity: 1,
          duration: 0.55,
          delay: birthDelay + i * (mobile ? 0.18 : 0.09),
          ease: 'back.out(1.3)',
        });
      });
      var edgeDelay = birthDelay + (nodes.length - 1) * (mobile ? 0.18 : 0.09) + 0.55;
      gsap.to(allEdgeStates, { opacity: 1, duration: 0.4, delay: edgeDelay, stagger: 0.025 });
    }

    /* -- Phase 3: pulsacao dos nos principais -- */
    if (!reduced) {
      var pulseIds = ['spring1', 'gateway', 'kafka', 'postgres', 'redis'];
      allNodes.forEach(function(n, ni) {
        if (pulseIds.indexOf(n.id) !== -1) {
          var dur = 1.6 + (ni % 3) * 0.5;
          var delay2 = (ni % 5) * 0.4;
          gsap.to(n.state, { pulseMagnitude: 0.9, duration: dur, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: delay2 });
        }
      });
    }

    /* -- resize -- */
    window.addEventListener('resize', function() {
      mobile = window.matchMedia('(max-width: 640px)').matches;
      nodes = mobile ? allNodes.filter(function(n) { return mobileNodeIds.indexOf(n.id) !== -1; }) : allNodes;
      edges = buildEdges();
      packets = [];
      hoveredNode = -1;
      resize();
      /* restaurar estados de aresta apos rebuild */
      allEdgeStates.forEach(function(es) { es.opacity = 1; });
      if (reduced) drawScene();
    });

    /* -- helpers de auto-rotacao -- */
    function scheduleAutoRot(delay) {
      if (autoRotTimer) clearTimeout(autoRotTimer);
      autoRotTimer = setTimeout(function() { autoRotTimer = null; autoRotating = true; }, delay);
    }
    function cancelAutoRot() {
      if (autoRotTimer) { clearTimeout(autoRotTimer); autoRotTimer = null; }
      autoRotating = false;
    }

    /* -- eventos de pointer -- */
    canvas.addEventListener('pointerdown', function(e) {
      if (reduced || e.button !== 0) return;
      cancelAutoRot();
      isDragging = true;
      dragPrevX = e.clientX; dragPrevY = e.clientY; dragDist = 0;
      velY = 0; velX = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    });

    canvas.addEventListener('pointermove', function(e) {
      var rect = canvas.getBoundingClientRect();
      var mx = e.clientX - rect.left;
      var my = e.clientY - rect.top;
      pointer.x = mx; pointer.y = my;

      if (isDragging && !reduced) {
        var dx = e.clientX - dragPrevX;
        var dy = e.clientY - dragPrevY;
        dragDist += Math.abs(dx) + Math.abs(dy);
        var sens = 0.006;
        velY = dx * sens; velX = dy * sens;
        targetRotY += velY; targetRotX += velX;
        targetRotX = Math.max(-0.7, Math.min(1.0, targetRotX));
        dragPrevX = e.clientX; dragPrevY = e.clientY;
      }

      var projected = nodes.map(function(n) { return project(n); });
      var best = -1, bestD = 999;
      projected.forEach(function(p, i) {
        var hitR = Math.max(nodes[i].r * nodes[i].state.scale * 1.4 + 10, 24);
        var d = Math.hypot(p.sx - mx, p.sy - my);
        if (d < hitR && d < bestD) { best = i; bestD = d; }
      });
      applyHover(best);
      if (best >= 0 && TOOLTIPS[nodes[best].id]) {
        tooltip.text = TOOLTIPS[nodes[best].id];
        tooltip.x = projected[best].sx;
        tooltip.y = projected[best].sy;
      }
    });

    canvas.addEventListener('pointerup', function(e) {
      if (!isDragging) return;
      isDragging = false;
      canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'grab';
      scheduleAutoRot(2500);
    });

    canvas.addEventListener('pointercancel', function(e) {
      isDragging = false;
      canvas.style.cursor = 'grab';
      scheduleAutoRot(2000);
    });

    canvas.addEventListener('pointerleave', function() {
      pointer.x = -1; pointer.y = -1;
      applyHover(-1);
      if (!isDragging) scheduleAutoRot(2000);
    });

    canvas.addEventListener('wheel', function(e) {
      e.preventDefault();
      var delta = e.deltaY < 0 ? 0.08 : -0.08;
      zoomFactor = Math.max(0.5, Math.min(2.2, zoomFactor + delta));
    }, { passive: false });

    /* -- click: painel + destaque de caminho -- */
    canvas.addEventListener('click', function() {
      if (dragDist > 6) return;
      if (hoveredNode >= 0) {
        if (clickedNodeId === hoveredNode) {
          closePanel();
        } else {
          clickedNodeId = hoveredNode;
          openPanel(nodes[hoveredNode]);
          highlightPath(hoveredNode);
        }
      } else if (panelOpen) {
        closePanel();
      }
    });

    /* -- toque: tap para destacar, tap novamente para desselecionar -- */
    canvas.addEventListener('touchstart', function(e) {
      var touch = e.touches[0];
      var rect = canvas.getBoundingClientRect();
      var mx = touch.clientX - rect.left;
      var my = touch.clientY - rect.top;
      var projected = nodes.map(function(n) { return project(n); });
      var best = -1, bestD = 999;
      projected.forEach(function(p, i) {
        var d = Math.hypot(p.sx - mx, p.sy - my);
        if (d < 52 && d < bestD) { best = i; bestD = d; }
      });
      if (best >= 0) {
        hoveredNode = best;
        if (clickedNodeId === best) {
          closePanel(); applyHover(-1);
        } else {
          clickedNodeId = best;
          openPanel(nodes[best]);
          highlightPath(best);
        }
      } else if (panelOpen) {
        closePanel(); applyHover(-1);
      }
    }, { passive: true });

    canvas.addEventListener('wheel', function(e) {
      if (!running || reduced) return;
      DIST = Math.max(3.5, Math.min(8, DIST + e.deltaY * 0.004));
    }, { passive: true });

    if (reduced) return;

    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(en) {
        if (en.isIntersecting && !document.hidden) start();
        else stop();
      });
    }, { threshold: 0.05 });
    io.observe(canvas);
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) stop();
      else if (canvas.getBoundingClientRect().top < window.innerHeight) start();
    });
  }

  /* ---- explorador de stack ---- */
  function stackExplorer() {
    var explorer = document.getElementById('stack-explorer');
    if (!explorer) return;
    var btns = Array.prototype.slice.call(explorer.querySelectorAll('.stack-filter-btn'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.case-card'));
    var noResults = document.getElementById('no-results');

    btns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        btns.forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.dataset.filter;
        var anyVisible = false;
        cards.forEach(function(card) {
          var stack = (card.dataset.stack || '').split(',');
          var match = filter === 'all' || stack.indexOf(filter) !== -1;
          card.style.display = match ? '' : 'none';
          if (match) anyVisible = true;
        });
        if (noResults) noResults.classList.toggle('hidden', anyVisible);
      });
    });
  }

  /* ---- barra de progresso de leitura ---- */
  function readingProgress() {
    var bar = document.getElementById('reading-progress');
    if (!bar) return;
    function update() {
      var total = document.documentElement.scrollHeight - window.innerHeight;
      var pct = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---- indice lateral (TOC) ---- */
  function stickyToc() {
    var toc = document.getElementById('toc');
    if (!toc) return;
    var tocLinks = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var headings = tocLinks.map(function(a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    if (!headings.length) return;

    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(en) {
        if (!en.isIntersecting) return;
        tocLinks.forEach(function(a) { a.classList.remove('toc-active'); });
        var active = tocLinks.find(function(a) { return a.getAttribute('href') === '#' + en.target.id; });
        if (active) active.classList.add('toc-active');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    headings.forEach(function(h) { io.observe(h); });
  }

  /* ---- paleta de comandos (Ctrl/Cmd + K) ---- */
  function commandPalette() {
    var modal = document.getElementById('cmd-palette');
    if (!modal) return;
    var input = modal.querySelector('[data-cmd-input]');
    var list  = modal.querySelector('[data-cmd-list]');
    var items = [];
    var activeIdx = -1;

    function buildItems() {
      items = Array.prototype.slice.call(list.querySelectorAll('[data-cmd-item]'));
    }

    function open() {
      modal.removeAttribute('hidden');
      modal.setAttribute('aria-modal', 'true');
      input.value = '';
      filterItems('');
      input.focus();
    }

    function close() {
      modal.setAttribute('hidden', '');
      modal.removeAttribute('aria-modal');
      activeIdx = -1;
      items.forEach(function(i) { i.classList.remove('cmd-active'); });
    }

    function filterItems(q) {
      var lower = q.toLowerCase();
      var anyVisible = false;
      buildItems();
      items.forEach(function(it) {
        var text = (it.textContent || '').toLowerCase();
        var match = !lower || text.indexOf(lower) !== -1;
        it.style.display = match ? '' : 'none';
        if (match) anyVisible = true;
      });
      activeIdx = -1;
      items.forEach(function(i) { i.classList.remove('cmd-active'); });
    }

    function setActive(idx) {
      items.forEach(function(i) { i.classList.remove('cmd-active'); });
      activeIdx = idx;
      if (idx >= 0 && items[idx]) {
        items[idx].classList.add('cmd-active');
        items[idx].scrollIntoView({ block: 'nearest' });
      }
    }

    function navigate(dir) {
      var visible = items.filter(function(i) { return i.style.display !== 'none'; });
      if (!visible.length) return;
      var cur = visible.indexOf(items[activeIdx] || null);
      var next = (cur + dir + visible.length) % visible.length;
      setActive(items.indexOf(visible[next]));
    }

    function executeActive() {
      if (activeIdx >= 0 && items[activeIdx]) {
        var link = items[activeIdx].querySelector('a') || items[activeIdx];
        if (link.href) { close(); location.href = link.href; }
        else { link.click(); close(); }
      }
    }

    /* trap de foco */
    function trapFocus(e) {
      if (!modal.contains(e.target)) { e.preventDefault(); input.focus(); }
    }

    document.addEventListener('keydown', function(e) {
      var ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 'k') {
        e.preventDefault();
        if (modal.hasAttribute('hidden')) { open(); document.addEventListener('focusin', trapFocus); }
        else { close(); document.removeEventListener('focusin', trapFocus); }
        return;
      }
      if (modal.hasAttribute('hidden')) return;
      if (e.key === 'Escape') { close(); document.removeEventListener('focusin', trapFocus); }
      if (e.key === 'ArrowDown') { e.preventDefault(); navigate(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); navigate(-1); }
      if (e.key === 'Enter') { executeActive(); }
    });

    if (input) {
      input.addEventListener('input', function() { filterItems(input.value); });
    }

    list.addEventListener('click', function(e) {
      var item = e.target.closest('[data-cmd-item]');
      if (item) {
        var link = item.querySelector('a') || item;
        if (link.href) { close(); location.href = link.href; }
      }
    });

    list.addEventListener('pointermove', function(e) {
      var item = e.target.closest('[data-cmd-item]');
      if (item) setActive(items.indexOf(item));
    });

    /* fechar ao clicar no backdrop */
    modal.addEventListener('click', function(e) {
      if (e.target === modal) { close(); document.removeEventListener('focusin', trapFocus); }
    });

    buildItems();
  }

  /* ---- view transitions (fade suave entre paginas) ---- */
  function viewTransitions() {
    if (!document.startViewTransition || reduced) return;
    document.addEventListener('click', function(e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var url;
      try { url = new URL(link.href); } catch(e2) { return; }
      if (url.origin !== location.origin) return;
      if (link.target === '_blank') return;
      if (link.href.indexOf('#') !== -1 && url.pathname === location.pathname) return;
      e.preventDefault();
      var href = link.href;
      document.startViewTransition(function() {
        location.href = href;
        return new Promise(function() {});
      });
    });
  }

  ready(function () {
    menu();
    htmxErrors();
    htmxFocus();
    langToggle();
    stagger();
    reveals();
    cardGlow();
    cardTilt();
    magnetic();
    counters();
    nav();
    halo();
    timeline();
    archViz();
    stackExplorer();
    readingProgress();
    stickyToc();
    commandPalette();
    viewTransitions();
  });
})();
