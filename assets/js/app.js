/* From data to decision — Microsoft IQ + Fabric. Plain script, works from file:// */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const CFG = Object.assign({ audience: 'customer' }, window.IQ_CONFIG || {});
  const SELLER = CFG.audience === 'seller';
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const NS = 'http://www.w3.org/2000/svg';
  document.body.classList.add(SELLER ? 'aud-seller' : 'aud-customer');
  if (SELLER && /[?&]view=customer/.test(location.search)) document.body.classList.add('preview-customer');

  const stage = $('#stage');
  const all = $$('.slide');
  const pools = {};
  const later = (pool, fn, ms) => { const id = setTimeout(fn, ms); (pools[pool] = pools[pool] || []).push(id); return id; };
  const clear = pool => { (pools[pool] || []).forEach(clearTimeout); pools[pool] = []; };
  const raf = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* ---------- scaling ---------- */
  function fit() {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();
  stage.addEventListener('scroll', () => { stage.scrollLeft = 0; stage.scrollTop = 0; });

  /* ---------- deck navigation ---------- */
  let curEl = null;
  const previewing = () => document.body.classList.contains('preview-customer');
  const list = () => all.filter(s => !(s.classList.contains('seller-only') && (previewing() || !SELLER)));
  const idx = () => list().indexOf(curEl);

  function buildDots() {
    const d = $('#dots'); d.innerHTML = '';
    list().forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'dot'; b.title = s.dataset.title; b.setAttribute('aria-label', s.dataset.title);
      b.onclick = () => go(i); d.appendChild(b);
    });
  }

  function setHash(id) {
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* file:// quirks */ }
  }

  function go(i) {
    const L = list(); i = Math.max(0, Math.min(L.length - 1, i));
    const next = L[i], was = curEl;
    if (was && was !== next) leave(was);
    all.forEach(s => { s.classList.remove('active', 'past'); s.setAttribute('aria-hidden', 'true'); });
    L.forEach((s, k) => { if (k < i) s.classList.add('past'); });
    next.classList.add('active'); next.setAttribute('aria-hidden', 'false');
    curEl = next; document.body.dataset.slide = next.id;
    $$('.dot').forEach((d, k) => d.classList.toggle('on', k === i));
    $('#crumb').textContent = (i + 1) + ' / ' + L.length + '   ·   ' + next.dataset.title;
    $('#btnPrev').disabled = i === 0; $('#btnNext').disabled = i === L.length - 1;
    $('#btnPrev').style.opacity = i === 0 ? .4 : 1; $('#btnNext').style.opacity = i === L.length - 1 ? .4 : 1;
    updateNotes(); setHash(next.id);
    if (was !== next) enter(next);
  }
  const next = () => go(idx() + 1), prev = () => go(idx() - 1);
  const goId = id => { const i = list().findIndex(s => s.id === id); if (i >= 0) go(i); };

  const hooks = { enter: {}, leave: {} };
  function enter(s) { heroSync(); (hooks.enter[s.id] || (() => {}))(); }
  function leave(s) {
    $$('video', s).forEach(v => v.pause());
    (hooks.leave[s.id] || (() => {}))();
  }

  $$('[data-go="next"]').forEach(b => b.onclick = next);
  $$('[data-goto]').forEach(b => b.onclick = () => goId(b.dataset.goto));
  $('#btnNext').onclick = next; $('#btnPrev').onclick = prev;
  $('#btnFull').onclick = toggleFull;

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }

  /* seller notes + customer preview (elements only exist in the seller build) */
  const drawer = $('#drawer');
  function updateNotes() {
    if (!drawer || !curEl) return;
    const n = $('.notes', curEl);
    $('#drawerBody').innerHTML = n ? n.innerHTML : '<h4>Seller-only slide</h4><p>This slide is not part of the customer build.</p>';
  }
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open); $('#btnNotes').classList.toggle('on', open);
  }
  function setPreview(on) {
    if (!SELLER) return;
    document.body.classList.toggle('preview-customer', on);
    $('#btnPreview').classList.toggle('on', on);
    if (on) setDrawer(false);
    buildDots();
    const L = list(), i = L.indexOf(curEl);
    go(i < 0 ? L.length - 1 : i);
    toast(on ? 'Customer view: seller notes and seller-only slides are hidden' : 'Seller view');
  }
  if (drawer) {
    $('#btnNotes').onclick = () => setDrawer(!drawer.classList.contains('open'));
    $('#drawerX').onclick = () => setDrawer(false);
    $('#btnPreview').onclick = () => setPreview(!previewing());
  }

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target.tagName, k = e.key;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (tag === 'VIDEO' && [' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'm', 'M', 'f', 'F'].includes(k)) return;
    if (tag === 'BUTTON' && (k === ' ' || k === 'Enter')) return;
    if (modalOpen()) { if (k === 'Escape') { closeModals(); e.preventDefault(); } return; }
    let handled = true;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (k === 'Home') go(0);
    else if (k === 'End') go(list().length - 1);
    else if (/^[1-9]$/.test(k)) go(+k - 1);
    else if (k === 'f' || k === 'F') toggleFull();
    else if ((k === 'n' || k === 'N') && drawer) setDrawer(!drawer.classList.contains('open'));
    else if ((k === 'c' || k === 'C') && SELLER) setPreview(!previewing());
    else if (k === 'v' || k === 'V') openLibrary();
    else if (k === 't' || k === 'T') toggleDepth();
    else if (k === 'Escape') {
      if ($('#lightbox').classList.contains('on')) $('#lightbox').classList.remove('on');
      else if (drawer && drawer.classList.contains('open')) setDrawer(false);
      else if (tag === 'VIDEO') e.target.blur();
      else handled = false;
    } else handled = false;
    if (handled) e.preventDefault();
  });

  let tx = 0, ty = 0;
  $('#deck').addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  $('#deck').addEventListener('touchend', e => {
    if (e.target.closest('video,.chap,.answer,.ilist,.drawer,.theatre,.library,input,textarea,select')) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 60) (dx < 0 ? next : prev)();
  }, { passive: true });

  /* contact block */
  if (CFG.presenterName || CFG.email) {
    const html = (CFG.presenterName ? '<b>' + esc(CFG.presenterName) + '</b>' : '') +
      (CFG.presenterTitle ? esc(CFG.presenterTitle) + '<br>' : '') + (CFG.email ? esc(CFG.email) : '');
    $$('.contact').forEach(c => { c.innerHTML = html; c.hidden = false; });
    const fb = $('#teamFb'); if (fb) fb.hidden = true;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- tabs, videos, lightbox, pillars ---------- */
  /* ---------- hero clips + tabs ---------- */
  const modalOpen = () => $('#theatre').classList.contains('on') || $('#library').classList.contains('on');
  function heroSync() {
    $$('.hero video').forEach(v => {
      const pane = v.closest('.pane');
      const live = v.closest('.slide') === curEl && pane && pane.classList.contains('on') && !RM && !modalOpen();
      if (live) v.play().catch(() => {}); else v.pause();
    });
  }
  $$('.panel').forEach(p => {
    const tabs = $$('.tab', p).filter(t => !t.dataset.goto); if (!tabs.length) return;
    tabs.forEach(t => t.onclick = () => {
      tabs.forEach(x => x.classList.toggle('on', x === t));
      $$('.pane', p).forEach(pn => pn.classList.toggle('on', pn.dataset.pane === t.dataset.tab));
      heroSync();
    });
  });

  /* ---------- full demos: theatre + library ---------- */
  const DEMOS = {
    agent: { t: 'Agent-driven development in Fabric', step: 'Step 2 · Build with agents', dur: '2:00', c: 'var(--s2)', d: 'Describe the layers and watch 14 items get built and verified.', src: 'assets/videos/agent-driven-dev.mp4', poster: 'assets/img/poster-agent-driven-dev.jpg',
      ch: [[0, 'Starting point'], [12, 'Open Fabric Copilot'], [30, 'Describe the layers'], [48, '14 items built & verified'], [72, 'PySpark notebook'], [96, 'Variable library'], [110, 'Pipeline']] },
    report: { t: 'Modern reports with Copilot', step: 'Step 3 · Reports', dur: '2:10', c: 'var(--s3)', d: 'A prompt becomes a full dashboard, then a new page, then a new theme.', src: 'assets/videos/modern-report.mp4', poster: 'assets/img/poster-modern-report.jpg',
      ch: [[0, 'New Modern report'], [12, 'Pick a model from OneLake'], [24, 'Prompt → dashboard'], [60, 'Explore visuals'], [76, 'Add a “By city” page'], [98, 'Tweak theme'], [114, 'Publish']] },
    app: { t: 'From report to Fabric App', step: 'Step 3 · Apps', dur: '1:33', c: 'var(--s3)', d: 'An agent turns a read-only report into an app that captures field insights.', src: 'assets/videos/report-to-app.mp4', poster: 'assets/img/poster-report-to-app.jpg',
      ch: [[0, 'Read-only report'], [12, 'App in the workspace'], [36, 'Open in GitHub Copilot'], [50, 'Prompt: add Field Insights'], [62, 'Agent builds & deploys'], [78, 'New page live'], [86, 'Share an insight']] },
    chat: { t: 'Chat with Power BI data in Copilot', step: 'Step 4 · Decide', dur: '3:17', c: 'var(--s4)', d: 'Fabric IQ and Work IQ answer together, then Copilot helps you act.', src: 'assets/videos/chat-with-data.mp4', poster: 'assets/img/poster-chat-with-data.jpg',
      ch: [[0, 'Ask about the report'], [36, 'Drill into markets'], [60, 'Add meeting context'], [96, 'Takeaways & next steps'], [108, 'Cowork prepares follow-ups'], [120, 'Meeting booked'], [144, 'Teams message'], [168, 'Improve the model']] }
  };
  const th = $('#theatre'), thV = $('#thVideo'), lib = $('#library');
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  let thChs = [];
  function openDemo(key) {
    const d = DEMOS[key]; if (!d) return;
    lib.classList.remove('on');
    $('#thTitle').textContent = d.t; $('#thMeta').textContent = d.step + ' · ' + d.dur;
    th.style.setProperty('--c', d.c);
    $('#thChap').innerHTML = d.ch.map(c => '<button class="ch" data-t="' + c[0] + '"><time>' + mmss(c[0]) + '</time>' + esc(c[1]) + '</button>').join('');
    thChs = $$('.ch', th);
    thV.preload = 'auto'; thV.poster = d.poster; thV.src = d.src;
    th.classList.add('on'); heroSync();
    thV.play().catch(() => {});
    $('#thClose').focus();
  }
  function closeTheatre() {
    if (!th.classList.contains('on')) return;
    thV.pause(); thV.removeAttribute('src'); thV.load(); th.classList.remove('on'); heroSync();
  }
  function openLibrary() { closeTheatre(); lib.classList.add('on'); heroSync(); $('#lbClose').focus(); }
  function closeLibrary() { lib.classList.remove('on'); heroSync(); }
  function closeModals() { closeTheatre(); closeLibrary(); }
  $('#lbGrid').innerHTML = Object.keys(DEMOS).map(k => {
    const d = DEMOS[k];
    return '<button class="lbc" data-demo="' + k + '" style="--c:' + d.c + '"><span class="pst"><img src="' + d.poster + '" alt=""><i>' + d.dur + '</i></span><span><span class="st">' + d.step + '</span><h4>' + d.t + '</h4><p>' + d.d + '</p></span></button>';
  }).join('');
  document.addEventListener('click', e => { const b = e.target.closest('[data-demo]'); if (b) openDemo(b.dataset.demo); });
  $$('.hero').forEach(h => h.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openDemo(h.dataset.demo); }
  }));
  $('#thChap').addEventListener('click', e => {
    const c = e.target.closest('.ch'); if (!c) return;
    const t = +c.dataset.t, seek = () => { thV.currentTime = t; thV.play().catch(() => {}); };
    if (thV.readyState < 1) thV.addEventListener('loadedmetadata', seek, { once: true }); else seek();
  });
  thV.addEventListener('timeupdate', () => {
    let a = -1; thChs.forEach((c, i) => { if (+c.dataset.t <= thV.currentTime + .25) a = i; });
    thChs.forEach((c, i) => c.classList.toggle('on', i === a));
  });
  $('#thClose').onclick = closeTheatre; $('#lbClose').onclick = closeLibrary;
  $('#btnDemos').onclick = openLibrary;
  [th, lib].forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));

  /* business / technical depth */
  function setDepth(tech) {
    document.body.classList.toggle('depth-tech', tech); document.body.classList.toggle('depth-biz', !tech);
    const b = $('#btnDepth'); b.textContent = tech ? '◐ Technical' : '◐ Business'; b.classList.toggle('on', tech);
  }
  function toggleDepth() {
    const t = !document.body.classList.contains('depth-tech'); setDepth(t);
    toast(t ? 'Technical view: product names and architecture detail' : 'Business view: outcomes first');
  }
  $('#btnDepth').onclick = toggleDepth; setDepth(false);

  $('#iqThumb').onclick = () => $('#lightbox').classList.add('on');
  $('#lightbox').onclick = () => $('#lightbox').classList.remove('on');
  $$('.pillar').forEach(p => p.onclick = () => {
    const on = p.classList.contains('sel');
    $$('.pillar').forEach(x => x.classList.remove('sel')); if (!on) p.classList.add('sel');
  });

  /* ---------- title particles ---------- */
  const bg = (() => {
    const c = $('#bgcanvas'), x = c.getContext('2d'); c.width = 1600; c.height = 900;
    const hues = ['43,212,189', '106,169,255', '167,139,250', '95,224,179'];
    const P = Array.from({ length: 64 }, () => ({
      x: Math.random() * 1600, y: Math.random() * 900, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: 1.5 + Math.random() * 2.4, c: hues[Math.floor(Math.random() * hues.length)]
    }));
    let id = 0;
    function draw(step) {
      x.clearRect(0, 0, 1600, 900);
      P.forEach(p => {
        if (step) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > 1600) p.vx *= -1; if (p.y < 0 || p.y > 900) p.vy *= -1; }
        x.fillStyle = 'rgba(' + p.c + ',.9)'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill();
      });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
        if (d < 170) { x.strokeStyle = 'rgba(95,224,179,' + (.28 * (1 - d / 170)) + ')'; x.beginPath(); x.moveTo(P[i].x, P[i].y); x.lineTo(P[j].x, P[j].y); x.stroke(); }
      }
    }
    function loop() { draw(true); id = requestAnimationFrame(loop); }
    return { start() { if (RM) draw(false); else if (!id) loop(); }, stop() { cancelAnimationFrame(id); id = 0; } };
  })();
  /* ---------- scenario state ---------- */
  const SCN = window.IQ_SCN || {};
  let scn = SCN.fin ? 'fin' : Object.keys(SCN)[0];

  /* ---------- title: live Copilot teaser ---------- */
  function teaserRun() {
    clear('tz');
    const t = SCN[scn].teaser, q = $('#tzQ'), parts = [['#tzF', t.f], ['#tzW', t.w], ['#tzB', t.b], ['#tzA', t.a]];
    parts.forEach(p => { const n = $(p[0]); n.classList.remove('on'); $('p', n).innerHTML = p[1]; });
    q.textContent = '';
    if (RM) { q.textContent = t.q; parts.forEach(p => $(p[0]).classList.add('on')); return; }
    let i = 0;
    const type = () => { i += 1; q.textContent = t.q.slice(0, i); if (i < t.q.length) later('tz', type, 28); };
    later('tz', type, 500);
    [1900, 3700, 5500, 7300].forEach((ms, k) => later('tz', () => $(parts[k][0]).classList.add('on'), ms));
    later('tz', teaserRun, 14000);
  }
  hooks.enter['s-title'] = () => { bg.start(); teaserRun(); };
  hooks.leave['s-title'] = () => { bg.stop(); clear('tz'); };

  /* ---------- hub story ---------- */
  const STORY = [
    '<b>1 · Unify.</b> Orders from the ERP, customers from the CRM and files from the field land in OneLake: one governed copy.',
    '<b>2 · Build.</b> An AI agent shapes it into Bronze → Silver → Gold and builds the semantic model.',
    '<b>3 · Create.</b> A prompt turns that model into a Modern report and an interactive Fabric App.',
    '<b>4 · Decide.</b> In Microsoft 365 Copilot, Fabric IQ explains the numbers, Work IQ adds the why and Web IQ the outside view.'
  ];
  const STORY0 = 'Press <b>Play the story</b>, or click any step to jump in.';
  const nodes = $$('.node'), packet = $('#packet'), playBtn = $('#playStory');
  function movePacket(i) { const n = nodes[i]; packet.style.left = (n.offsetLeft + n.offsetWidth / 2 - 8) + 'px'; }
  function storyReset() {
    clear('story'); nodes.forEach(n => n.classList.remove('cur', 'done'));
    packet.classList.remove('on'); $('#storyDec').classList.remove('on');
    $('#storyCap').innerHTML = STORY0; playBtn.textContent = '▶ Play the story'; playBtn.dataset.on = '';
  }
  function storyPlay() {
    storyReset(); playBtn.dataset.on = '1'; playBtn.textContent = '■ Stop';
    packet.style.transition = 'none'; packet.style.left = '0px'; packet.classList.add('on');
    void packet.offsetWidth; packet.style.transition = '';
    STORY.forEach((t, i) => later('story', () => {
      nodes.forEach((n, k) => { n.classList.toggle('cur', k === i); n.classList.toggle('done', k < i); });
      movePacket(i); $('#storyCap').innerHTML = t;
    }, i * 3800 + 100));
    later('story', () => {
      nodes.forEach(n => { n.classList.remove('cur'); n.classList.add('done'); });
      packet.classList.remove('on'); $('#storyDec').classList.add('on');
      $('#storyCap').innerHTML = '<b>Decision made.</b> From scattered systems to an action, with trusted numbers, the work context and the outside view behind it.';
      playBtn.textContent = '↻ Replay'; playBtn.dataset.on = '';
    }, STORY.length * 3800 + 100);
  }
  playBtn.onclick = () => playBtn.dataset.on ? storyReset() : storyPlay();
  hooks.leave['s-hub'] = storyReset;

  /* ---------- OneLake ---------- */
  const SRC = [
    { id: 'sap', n: 'SAP & ERP', ic: '🏭', s: 'ERP', m: ['Pipelines', 'Dataflows'] },
    { id: 'd365', n: 'Dynamics 365', ic: '🧩', s: 'CRM / ERP', m: ['Dataverse link'] },
    { id: 'sf', n: 'Salesforce', ic: '☁️', s: 'CRM', m: ['Dataflows'] },
    { id: 'sql', n: 'SQL & Azure SQL', ic: '🗄️', s: 'Databases', m: ['Mirroring'] },
    { id: 'snow', n: 'Snowflake', ic: '❄️', s: 'Cloud warehouse', m: ['Mirroring'] },
    { id: 's3', n: 'Amazon S3 · ADLS', ic: '📦', s: 'Data lakes', m: ['Shortcut'] },
    { id: 'xl', n: 'Excel & SharePoint', ic: '📄', s: 'Files', m: ['Dataflows', 'Shortcut'] },
    { id: 'iot', n: 'IoT & app events', ic: '📡', s: 'Streaming', m: ['Eventstream'] }
  ];
  const lake = $('#lake'), svg = $('#lakesvg'), srcCol = $('#srcCol');
  const lakeOn = {};
  srcCol.innerHTML = SRC.map(s => '<button class="srcbtn" data-id="' + s.id + '"><span class="ic">' + s.ic + '</span><span>' + s.n + '<small>' + s.s + '</small></span></button>').join('') +
    '<div class="row" style="margin-top:auto"><button class="btn sm p" id="lakeAll">Connect all</button><button class="btn sm g" id="lakeReset">Reset</button></div>';
  function lakePath(btn) {
    const mid = $('.mid', lake), ol = $('#olake');
    const x1 = srcCol.offsetLeft + btn.offsetLeft + btn.offsetWidth, y1 = srcCol.offsetTop + btn.offsetTop + btn.offsetHeight / 2;
    const cx = mid.offsetLeft + ol.offsetLeft + ol.offsetWidth / 2, cy = mid.offsetTop + ol.offsetTop + ol.offsetHeight / 2, r = ol.offsetWidth / 2;
    const dx = cx - x1, dy = cy - y1, d = Math.hypot(dx, dy), ex = cx - dx / d * r, ey = cy - dy / d * r, c = Math.max(40, (ex - x1) * .5);
    return 'M' + x1 + ' ' + y1 + ' C' + (x1 + c) + ' ' + y1 + ' ' + (ex - c) + ' ' + ey + ' ' + ex + ' ' + ey;
  }
  function tween(node, to) {
    const from = +node.textContent || 0, t0 = performance.now();
    (function s(t) { const k = Math.min(1, (t - t0) / 450); node.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(s); })(t0);
  }
  function lakeRefresh() {
    const on = SRC.filter(s => lakeOn[s.id]); tween($('#lakeCount'), on.length);
    const ms = []; on.forEach(s => s.m.forEach(m => { if (!ms.includes(m)) ms.push(m); }));
    $('#lakeMethods').innerHTML = ms.map(m => '<span class="meth">' + m + '</span>').join('');
    $('#olake').classList.toggle('big', on.length >= 3);
    $('#lakeNote').innerHTML = on.length >= 3
      ? '<b>✔ One place, one set of definitions.</b> Every team now builds on the same governed data.'
      : 'Select three or more sources to unlock a single semantic layer.';
    $$('.srcbtn', srcCol).forEach(b => {
      const s = SRC.find(x => x.id === b.dataset.id), sm = $('small', b);
      b.classList.toggle('on', !!lakeOn[s.id]); sm.textContent = lakeOn[s.id] ? '✔ ' + s.m.join(' · ') : s.s;
    });
  }
  function lakeToggle(id, force) {
    const b = $('.srcbtn[data-id="' + id + '"]', srcCol); const want = force === undefined ? !lakeOn[id] : force;
    if (!!lakeOn[id] === want) return;
    if (!want) { lakeOn[id].forEach(n => n.remove()); delete lakeOn[id]; return; }
    const p = el('path', { d: lakePath(b), fill: 'none', stroke: '#2bd4bd', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-opacity': '.85' });
    const dot = el('circle', { r: '4.5', fill: '#fff' });
    const am = el('animateMotion', { dur: (1.6 + Math.random() * .8) + 's', repeatCount: 'indefinite', path: p.getAttribute('d') });
    dot.appendChild(am); svg.appendChild(p); svg.appendChild(dot);
    const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    raf(() => { p.style.transition = 'stroke-dashoffset .7s ease'; p.style.strokeDashoffset = 0; });
    lakeOn[id] = [p, dot];
  }
  srcCol.addEventListener('click', e => {
    const b = e.target.closest('.srcbtn'); if (!b) return;
    lakeToggle(b.dataset.id); lakeRefresh();
  });
  $('#lakeAll').onclick = () => { SRC.forEach((s, i) => later('lake', () => { lakeToggle(s.id, true); lakeRefresh(); }, i * 130)); };
  function lakeClear() { clear('lake'); Object.keys(lakeOn).forEach(id => lakeToggle(id, false)); lakeRefresh(); }
  $('#lakeReset').onclick = lakeClear;
  hooks.leave['s-lake'] = lakeClear;
  lakeRefresh();

  /* ---------- agent simulator ---------- */
  const AG_PROMPT = 'Author the Bronze, Silver and Gold layers for our sales data: lakehouses, notebooks, a warehouse, pipelines and a semantic model. Use a variable library for configuration. Read back what you saved. STOP and wait for my approval before you run anything.';
  const AG_ITEMS = [['Lakehouse', 'Contoso_Bronze'], ['Lakehouse', 'Contoso_Silver'], ['Warehouse', 'Contoso_Gold'], ['Notebook', 'NB_Common'],
    ['Notebook', 'NB_Bootstrap_Warehouse'], ['Notebook', 'NB_Bronze_Ingest'], ['Notebook', 'NB_Silver_Transform'], ['Notebook', 'NB_Gold_Publish'],
    ['Notebook', 'NB_Validate_Environment'], ['Variable library', 'VL_Contoso'], ['Pipeline', 'PL_Refresh_Insights'], ['Pipeline', 'PL_Orchestrate_Medallion'],
    ['Semantic model', 'Contoso_Model'], ['Report', 'Contoso_Overview']];
  const agItems = $('#agItems'), agRunBtn = $('#agRun');
  agItems.innerHTML = AG_ITEMS.map(i => '<div class="it"><span class="t">' + i[0] + '</span><span class="n">' + i[1] + '</span><span class="ok">✔</span></div>').join('');
  function agReset() {
    clear('ag'); $('#agTxt').textContent = ''; $$('.it', agItems).forEach(i => i.classList.remove('on'));
    $('#agBar').style.width = '0'; $('#agVerdict').textContent = ''; agRunBtn.disabled = false; agRunBtn.textContent = '▶ Run the agent';
  }
  function agRun() {
    agReset(); agRunBtn.disabled = true; let n = 0;
    const type = () => {
      n = RM ? AG_PROMPT.length : n + 2; $('#agTxt').textContent = AG_PROMPT.slice(0, n);
      if (n < AG_PROMPT.length) later('ag', type, 16); else plan();
    };
    const plan = () => {
      $('#agVerdict').textContent = 'The agent read back its plan and waits for your approval…';
      later('ag', () => { $('#agVerdict').textContent = '✔ Approved by you · building…'; build(0); }, 1500);
    };
    const build = k => {
      $$('.it', agItems)[k].classList.add('on'); $('#agBar').style.width = ((k + 1) / AG_ITEMS.length * 100) + '%';
      if (k < AG_ITEMS.length - 1) later('ag', () => build(k + 1), 300);
      else later('ag', () => { $('#agVerdict').textContent = '✔ 14 items created and verified'; agRunBtn.disabled = false; agRunBtn.textContent = '↻ Run again'; }, 350);
    };
    type();
  }
  agRunBtn.onclick = agRun; $('#agReset').onclick = agReset;
  hooks.leave['s-agent'] = agReset;

  /* ---------- shared mock helpers ---------- */
  const MONTHS = 'JFMAMJJASOND'.split('');
  const ACT = [137, 148, 152, 170, 181, 196, 208, 219, 236, 262, 288, 313];
  const PY = ACT.map((v, i) => Math.round(v / 1.104 * (1 + ((i % 3) - 1) * .018)));
  function lineSVG(gid) {
    const W = 560, H = 200, px = 40, bot = 26, top = 14, max = 340;
    const X = i => px + i * (W - px - 18) / 11, Y = v => H - bot - v / max * (H - bot - top);
    const path = a => 'M' + a.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L');
    let g = '';
    [0, 100, 200, 300].forEach(v => { g += '<line x1="' + px + '" x2="' + (W - 14) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="rgba(120,140,170,.25)"/><text x="' + (px - 6) + '" y="' + (Y(v) + 4) + '"     text-anchor="end" font-size="13" fill="#8a97ab">' + (v ? '$' + v + 'K' : '0') + '</text>'; });
        MONTHS.forEach((m, i) => { g += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="13" fill="#8a97ab">' + m + '</text>'; });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ac);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--ac);stop-opacity:0"/></linearGradient></defs>' + g +
      '<path d="' + path(ACT) + ' L' + X(11) + ' ' + Y(0) + ' L' + X(0) + ' ' + Y(0) + ' Z" fill="url(#' + gid + ')"/>' +
      '<path d="' + path(PY) + '" fill="none" stroke="#8a97ab" stroke-width="1.6" stroke-dasharray="4 4"/>' +
      '<path class="draw" pathLength="1" d="' + path(ACT) + '" fill="none" style="stroke:var(--ac)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + X(11) + '" cy="' + Y(ACT[11]) + '" r="4.5" style="fill:var(--ac)"/><text x="' + (X(11) - 8) + '" y="' + (Y(ACT[11]) - 10) + '"       text-anchor="end" font-size="14" font-weight="700" fill="currentColor">$313K</text>' +
            '<text x="' + (px + 6) + '" y="' + (top + 6) + '" font-size="13" fill="#8a97ab">— Actual   ┄ Prior year</text></svg>';
  }
  const kpi = (k, v, d, neg) => '<div class="kpi"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="d' + (neg ? ' neg' : '') + '">' + d + '</div></div>';
  const bars = rows => rows.map(r => '<div class="cbar"><span>' + r[0] + '</span><div class="bar"><i data-w="' + r[1] + '"></i></div><span>' + r[2] + '</span></div>').join('');
  const mhead = (page, tabs) => '<div class="mhead"><div><h4>Sales FY26 Performance</h4><div class="sub">Revenue, growth and profitability</div></div><div class="mtabs">' +
    tabs.map(t => '<button class="mtab' + (t.id === page ? ' on' : '') + '" data-pg="' + t.id + '">' + t.n + '</button>').join('') + '</div></div>';
  const pageOverview = gid => '<div class="kpis">' + kpi('NET SALES', '$2.51M', '↗ +10.4% YoY') + kpi('PROFIT', '$294.9K', '↗ +13.6% YoY') + kpi('MARGIN', '11.7%', '↘ −0.3 pts vs 12.0% goal', true) + kpi('INTL GROWTH', '+14%', '↗ vs prior year') + '</div>' +
    '<div style="display:grid;grid-template-columns:1.6fr 1fr;gap:12px;flex:1;min-height:0"><div class="cardm"><div class="tt">Net sales trend <span class="sub">· monthly</span></div>' + lineSVG(gid) + '</div>' +
    '<div class="cardm"><div class="tt">Revenue by region</div>' + bars([['West', 100, '$820K'], ['East', 84, '$690K'], ['South', 66, '$540K'], ['Central', 56, '$460K']]) +
    '<div class="sub" style="margin-top:auto">% of plan: West 108 · East 101 · South 96 · Central 93</div></div></div>';
  const CITIES = [['Seattle', 380, 12, 16], ['San Francisco', 340, 6, 50], ['New York', 310, 86, 30], ['Chicago', 270, 60, 32], ['Austin', 240, 42, 80], ['Atlanta', 210, 72, 66], ['Denver', 180, 34, 44], ['Boston', 160, 93, 20], ['Miami', 120, 82, 92]];
  function pageCity() {
    const dots = CITIES.map(c => '<circle cx="' + c[2] + '" cy="' + c[3] + '" r="' + (Math.sqrt(c[1]) / 3.1) + '" style="fill:var(--ac)" fill-opacity=".55"/><text x="' + c[2] + '" y="' + (c[3] + Math.sqrt(c[1]) / 3.1 + 4.5) + '" text-anchor="middle" font-size="4.4" fill="currentColor">' + c[0].replace('San Francisco', 'SF') + '</text>').join('');
    return '<div class="kpis">' + kpi('TOP REGION', 'West', '$820K · 33% of sales') + kpi('FASTEST GROWING', 'South', '↗ +18.4% YoY') + kpi('CITIES SELLING', '16', '↗ +1 vs last year') + kpi('REGION SPREAD', '2.7×', 'West over Central', true) + '</div>' +
      '<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:12px;flex:1;min-height:0"><div class="cardm"><div class="tt">Net sales by city <span class="sub">· bubble size = sales</span></div><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><rect width="100" height="100" fill="rgba(120,140,170,.08)" rx="3"/>' + dots + '</svg></div>' +
      '<div class="cardm"><div class="tt">Top cities</div>' + bars(CITIES.slice(0, 6).map(c => [c[0].replace('San Francisco', 'SF'), Math.round(c[1] / 3.8), '$' + c[1] + 'K'])) + '</div></div>';
  }
  function animateMock(m) {
    $$('.cbar i', m).forEach(i => raf(() => { i.style.width = i.dataset.w + '%'; }));
    $$('path.draw', m).forEach(p => { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; raf(() => { p.style.transition = 'stroke-dashoffset 1.2s ease'; p.style.strokeDashoffset = 0; }); });
  }

  /* ---------- modern report mock ---------- */
  const rp = { built: false, city: false, page: 'ov' }, rpMock = $('#rpMock');
  const rpBuilding = msg => '<div class="empty skel"><div><b style="font-size:17px">✨ Copilot is building…</b><br>“' + msg + '”<br><span style="font-size:12.5px">Loading the semantic model → choosing visuals → laying out the page</span></div></div>';
  function rpRender() {
    if (!rp.built) { rpMock.innerHTML = '<div class="empty">What do you want to build?<br><span style="font-size:13px">Choose a prompt above to see Copilot generate the report.</span></div>'; return; }
    const tabs = [{ id: 'ov', n: 'Overview' }].concat(rp.city ? [{ id: 'city', n: 'By city' }] : []);
    rpMock.innerHTML = mhead(rp.page, tabs) + (rp.page === 'ov' ? pageOverview('g1') : pageCity()); animateMock(rpMock);
  }
  function rpReset() {
    clear('rp'); rp.built = false; rp.city = false; rp.page = 'ov';
    $('#rpP1').disabled = false; $('#rpP2').disabled = true; $('#rpTheme').style.visibility = 'hidden';
    rpMock.className = 'mock t-boardroom'; $$('#rpTheme .sw').forEach((s, i) => s.classList.toggle('on', i === 0)); rpRender();
  }
  $('#rpP1').onclick = () => {
    $('#rpP1').disabled = true; rpMock.innerHTML = rpBuilding('Create a sales dashboard to analyze my revenue data, focusing on net sales and profit margin');
    later('rp', () => { rp.built = true; rp.page = 'ov'; rpRender(); $('#rpP2').disabled = false; $('#rpTheme').style.visibility = 'visible'; }, 1700);
  };
  $('#rpP2').onclick = () => {
    $('#rpP2').disabled = true; rpMock.innerHTML = rpBuilding('Create a new page showing net sales by city, with filters and regional performance metrics');
    later('rp', () => { rp.city = true; rp.page = 'city'; rpRender(); }, 1500);
  };
  $('#rpReset').onclick = rpReset;
  rpMock.addEventListener('click', e => { const t = e.target.closest('.mtab'); if (t) { rp.page = t.dataset.pg; rpRender(); } });
  $$('#rpTheme .sw').forEach(s => s.onclick = () => {
    $$('#rpTheme .sw').forEach(x => x.classList.toggle('on', x === s)); rpMock.className = 'mock t-' + s.dataset.th;
  });
  $('#rpTheme .vsc').onclick = () => toast('In the real product, “Open in VS Code” lets developers edit the report as code with GitHub Copilot.');
  rpRender();
  hooks.leave['s-report'] = () => clear('rp');

  /* ---------- Fabric App mock ---------- */
  const STARTERS = [
    { t: 'Pricing pushback in the Nordics', a: 'Contoso Retail', r: 'EMEA', y: 'Risk', p: 'High', own: false },
    { t: 'Pilot approved for the new product line', a: 'Fabrikam', r: 'West', y: 'Opportunity', p: 'Normal', own: false },
    { t: 'Competitor launched a bundled offer', a: 'Northwind', r: 'East', y: 'Competitive', p: 'High', own: false }
  ];
  const ap = { app: false, page: 'ov', items: STARTERS.slice(), saved: 0 }, apMock = $('#apMock');
  const opts = a => a.map(o => '<option>' + o + '</option>').join('');
  function apItem(i) { return '<div class="ins"><b>' + esc(i.t) + '</b><small>' + esc(i.a || '—') + ' · ' + i.r + ' · ' + i.y + ' · ' + i.p + (i.own ? ' <span class="sv">✔ Saved to Fabric</span>' : '') + '</small></div>'; }
  function apCount() { const c = $('#apCount'); if (c) c.textContent = '· ' + ap.items.length + ' insights (' + ap.saved + ' saved by you)'; }
  function apInsights() {
    return '<div class="appcols"><div class="cardm"><div class="tt">Share a field insight</div><div class="sub" style="margin-bottom:8px">Bring customer conversations into the picture. New insights are saved in Fabric for your team.</div>' +
      '<div class="form"><label class="full">Title<input id="fTitle" placeholder="What should the team know?"></label><label>Customer / account<input id="fAcc" placeholder="Account name"></label><label>Region<select id="fReg">' + opts(['West', 'East', 'South', 'Central', 'EMEA', 'APAC']) + '</select></label>' +
      '<label>Insight type<select id="fType">' + opts(['Opportunity', 'Risk', 'Competitive', 'Product feedback']) + '</select></label><label>Priority<select id="fPri">' + opts(['Normal', 'High', 'Low']) + '</select></label>' +
      '<label class="full">Insight<textarea id="fTxt" placeholder="What you heard, why it matters and a recommended next step"></textarea></label></div>' +
      '<div class="row" style="margin-top:10px"><button class="sbtn" id="fSave">Share insight</button><button class="sbtn" id="fFill" style="background:transparent;color:var(--txm);border:1px solid rgba(120,140,170,.5)">Fill example</button></div></div>' +
      '<div class="cardm"><div class="tt">Signals at a glance <span class="sub" id="apCount"></span></div><div class="ilist" id="apList">' + ap.items.slice().reverse().map(apItem).join('') + '</div></div></div>';
  }
  const apTabs = () => [{ id: 'ov', n: 'Overview' }, { id: 'city', n: 'By city' }].concat(ap.app ? [{ id: 'ins', n: 'Field insights ✦' }] : []);
  function apRender() {
    apMock.innerHTML = mhead(ap.page, apTabs()) + (ap.page === 'ov' ? pageOverview('g2') : ap.page === 'city' ? pageCity() : apInsights());
    animateMock(apMock); apCount();
  }
  function apBuild() {
    const steps = ['Read the existing app and its governed semantic model', 'Added the Field insights page and form', 'Connected “Share insight” to save back to Fabric', 'Built and deployed to the workspace'];
    let html = '';
    apMock.innerHTML = '<div class="empty" style="text-align:left"><div style="font-size:14px;line-height:2"><b>Prompt:</b> “Add a Field Insights page so our field team can record customer interactions”<div id="apSteps"></div></div></div>';
    steps.forEach((s, i) => later('ap', () => { html += '<div>✔ ' + s + '</div>'; $('#apSteps').innerHTML = html; }, 500 + i * 650));
    later('ap', () => { ap.page = 'ins'; apRender(); $('#apHint').textContent = 'Try adding an insight: it lands in “Signals at a glance”.'; }, 500 + steps.length * 650 + 400);
  }
  $('#apToggle').onclick = () => {
    clear('ap'); ap.app = !ap.app; $('#apToggle').classList.toggle('on', ap.app);
    const m = $('#apMode'); m.className = 'modepill ' + (ap.app ? 'app' : 'ro'); m.textContent = ap.app ? 'Interactive app' : 'View only';
    if (ap.app) apBuild(); else { ap.page = 'ov'; apRender(); $('#apHint').textContent = 'Switch on “Fabric App” to see what changes.'; }
  };
  apMock.addEventListener('click', e => {
    const t = e.target.closest('.mtab'); if (t) { ap.page = t.dataset.pg; apRender(); return; }
    if (e.target.id === 'fFill') { $('#fTitle').value = 'Barcelona event: strong interest in Fabric Apps'; $('#fAcc').value = 'Contoso Retail'; $('#fType').value = 'Opportunity'; $('#fTxt').value = 'Three teams asked for a pilot. Suggest a follow-up workshop next month.'; }
    if (e.target.id === 'fSave') {
      const t = $('#fTitle').value.trim(); if (!t) { toast('Add a title first'); $('#fTitle').focus(); return; }
      const it = { t, a: $('#fAcc').value.trim(), r: $('#fReg').value, y: $('#fType').value, p: $('#fPri').value, own: true };
      ap.items.push(it); ap.saved++; $('#apList').insertAdjacentHTML('afterbegin', apItem(it)); apCount();
      $('#fTitle').value = ''; $('#fAcc').value = ''; $('#fTxt').value = ''; toast('Saved. In the real app, this writes back to Fabric.');
    }
  });
  apRender();
  hooks.leave['s-app'] = () => clear('ap');

  /* ---------- decision simulator ---------- */
  const LAY = {
    fabric: { n: 'Fabric IQ', c: 'var(--s1)', img: 'assets/img/icon-fabric-iq.png', sub: 'Governed Power BI data' },
    work: { n: 'Work IQ', c: 'var(--s4)', img: 'assets/img/icon-work-iq.png', sub: 'Meetings, mail and files' },
    web: { n: 'Web IQ', c: 'var(--pink)', img: 'assets/img/icon-web-iq.png', sub: 'Real-world signals' }
  };
  const SIMK = ['why', 'where', 'what'];
  const simData = () => SCN[scn].sim;
  const S = { q: 'why', on: { fabric: true, work: false, web: false }, teams: false, sent: false };
  const ans = $('#simAns'); let prevKeys = {}, lastQ = null;

  function simQsRender() { const d = simData(); $('#simQs').innerHTML = SIMK.map(k => '<button class="q" data-q="' + k + '">' + d[k].q + '</button>').join(''); }
  $('#simLayers').innerHTML = Object.keys(LAY).map(k => '<button class="lyr" data-l="' + k + '" style="--lc:' + LAY[k].c + '" aria-pressed="false"><img src="' + LAY[k].img + '" alt=""><span class="tx"><b>' + LAY[k].n + '</b><small>' + LAY[k].sub + '</small></span><span class="tg"></span></button>').join('');

  function vizHTML(v) {
    const pos = v.mode === 'pos';
    return '<div class="vizv"><div class="refs" style="margin:0 0 2px"><span class="ref" style="border:0;background:none;padding:0">' + v.title + '</span></div>' + v.rows.map((r, i) => {
      const w = Math.abs(r[1]) / v.max * (pos ? 100 : 50), l = pos ? 0 : (r[1] >= 0 ? 50 : 50 - w);
      const col = pos ? v.colors[i] : (v.bad(r[1]) ? 'var(--red)' : 'var(--s1)');
      return '<div class="vz"><span>' + r[0] + '</span><div class="tr">' + (pos ? '' : '<span class="zero"></span>') + '<i data-l="' + l + '" data-w="' + w + '" style="background:' + col + ';left:' + (pos ? 0 : 50) + '%;transition:width .9s cubic-bezier(.2,.7,.2,1),left .9s cubic-bezier(.2,.7,.2,1)"></i></div><b>' + v.fmt(r[1]) + '</b></div>';
    }).join('') + '</div>';
  }
  const blk = (key, k, d) => '<div class="blk" data-key="' + key + '" style="--lc:' + LAY[k].c + '"><div class="bsrc"><img src="' + LAY[k].img + '" alt="">' + LAY[k].n + '</div><p>' + d.t + '</p>' + (d.viz ? vizHTML(d.viz) : '') + '<div class="refs">' + d.refs.map(r => '<span class="ref">' + r + '</span>').join('') + '</div></div>';

  function simMeter() {
    const f = S.on.fabric, w = S.on.work, b = S.on.web; let pct = 0, lbl = 'Turn on a layer';
    if (f && w && b) { pct = 96; lbl = 'What to do next'; }
    else if (f && w) { pct = 76; lbl = 'Why it happened'; }
    else if (f && b) { pct = 64; lbl = 'What + outside view'; }
    else if (f) { pct = 44; lbl = 'What happened'; }
    else if (w || b) { pct = (w ? 20 : 0) + (b ? 12 : 0); lbl = 'No governed numbers'; }
    $('#meterBar').style.width = pct + '%'; $('#meterLbl').textContent = lbl;
  }
  function simRender() {
    const d = simData()[S.q], key = scn + S.q; if (lastQ !== key) { prevKeys = {}; lastQ = key; }
    $$('.q').forEach(b => b.classList.toggle('on', b.dataset.q === S.q));
    $$('.lyr').forEach(b => { b.classList.toggle('on', !!S.on[b.dataset.l]); b.setAttribute('aria-pressed', !!S.on[b.dataset.l]); });
    simMeter();
    const f = S.on.fabric, w = S.on.work, b = S.on.web, actOn = f && w;
    if (!actOn) { S.teams = false; S.sent = false; }
    let h = '<div class="ahead"><span class="av"></span><b style="color:var(--text)">Microsoft 365 Copilot</b>· answering for the ' + esc(SCN[scn].org) + ' ' + esc(SCN[scn].ask) + '</div><div class="uq">' + d.q + '</div>';
    if (!f && (w || b)) h += '<div class="warn" data-key="warn">⚠ <b>Fabric IQ is off.</b> There are no governed numbers behind this answer. Meetings and web pages can explain a problem, but only the semantic model can tell you how big it is.</div>';
    if (!f && !w && !b) h += '<div class="empty" style="color:var(--dim);min-height:200px;text-align:center">Turn on at least one IQ layer to get an answer.</div>';
    if (f) h += blk(S.q + 'f', 'fabric', d.fabric);
    if (w) h += blk(S.q + 'w', 'work', d.work);
    if (b) h += blk(S.q + 'b', 'web', d.web);
    if (actOn) {
      h += '<div class="actcard" data-key="act"><h5>★ Next best action</h5><p>' + d.act.t + (b ? d.act.web : '') + '</p>' +
        (S.teams ? '' : '<button class="btn sm p" id="simDraft">✉ Draft a Teams message</button>') + '</div>';
      if (S.teams) h += '<div class="teams" data-key="teams"><b>To: ' + d.act.to + '</b><br>' + d.act.msg + '<small>Drafted by Copilot · you review before it is sent · sample</small><div style="margin-top:8px">' +
        (S.sent ? '<b style="color:#107c10">✔ Sent</b>' : '<button class="sbtn" id="simSend" style="background:#6264a7;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-weight:700;cursor:pointer">Send</button>') + '</div></div>';
    }
    ans.innerHTML = h;
    const old = prevKeys, nk = {};
    $$('[data-key]', ans).forEach(n => { nk[n.dataset.key] = 1; if (old[n.dataset.key]) n.style.animation = 'none'; });
    $$('.vz i', ans).forEach(i => {
      const isOld = i.closest('[data-key]') && old[i.closest('[data-key]').dataset.key], set = () => { i.style.left = i.dataset.l + '%'; i.style.width = i.dataset.w + '%'; };
      if (isOld) { i.style.transition = 'none'; set(); } else raf(set);
    });
    prevKeys = nk;
  }
  function simScroll() { later('simscroll', () => ans.scrollTo({ top: ans.scrollHeight, behavior: 'smooth' }), 120); }
  $('#simQs').addEventListener('click', e => { const b = e.target.closest('.q'); if (!b) return; clear('sim'); S.q = b.dataset.q; S.teams = false; S.sent = false; simRender(); });
  $('#simLayers').addEventListener('click', e => { const b = e.target.closest('.lyr'); if (!b) return; clear('sim'); S.on[b.dataset.l] = !S.on[b.dataset.l]; simRender(); simScroll(); });
  ans.addEventListener('click', e => {
    if (e.target.id === 'simDraft') { clear('sim'); S.teams = true; simRender(); simScroll(); }
    if (e.target.id === 'simSend') { S.sent = true; simRender(); toast('Sent (demo). In Copilot, the message goes out from you via Teams.'); }
  });
  function simAuto() {
    clear('sim'); S.q = 'why'; S.on = { fabric: false, work: false, web: false }; S.teams = false; S.sent = false; simRender();
    const steps = [['fabric', 800], ['work', 3800], ['web', 7000]];
    steps.forEach(s => later('sim', () => { S.on[s[0]] = true; simRender(); simScroll(); }, s[1]));
    later('sim', () => { S.teams = true; simRender(); simScroll(); }, 10200);
  }
  $('#simAuto').onclick = simAuto;
  hooks.enter['s-sim'] = simRender; hooks.leave['s-sim'] = () => clear('sim');

  /* ---------- scenarios: cards, top bar, use-case bars ---------- */
  const scnCards = $('#scnCards'), scnBar = $('#scnBar');
  scnCards.innerHTML = Object.keys(SCN).map(k => {
    const s = SCN[k];
    return '<button class="scard" data-s="' + k + '" style="--c:' + s.c + '"><span class="tick">✔</span><span class="ic">' + s.ic + '</span><div class="role">' + s.role + '</div><h3>' + s.head + '</h3><div class="sit">' + s.sit + '</div>' +
      '<div class="ex"><small>Example question</small>“' + s.sim.why.q + '”</div><div class="sys">' + s.src.split(' · ').map(x => '<span>' + x + '</span>').join('') + '</div></button>';
  }).join('');
  scnBar.innerHTML = Object.keys(SCN).map(k => '<button data-s="' + k + '" style="--c:' + SCN[k].c + '">' + SCN[k].ic + ' ' + SCN[k].n + '</button>').join('');
  const UCK = ['who', 'problem', 'result'], UCL = ['Who', 'Problem', 'Result'];
  function ucHTML(u) {
    return u.map((t, i) => (i ? '<i class="ar">→</i>' : '') + '<div class="u' + (i === 2 ? ' r' : '') + '"><small>' + UCL[i] + '</small><span>' + t + '</span></div>').join('');
  }
  function setScenario(k) {
    if (!SCN[k]) return;
    scn = k; const s = SCN[k];
    $$('.scard, #scnBar button').forEach(b => b.classList.toggle('on', b.dataset.s === k));
    $$('.uc[data-uc]').forEach(u => { u.style.setProperty('--c', s.c); u.innerHTML = ucHTML(s.uc[u.dataset.uc]); });
    $('#simScn').innerHTML = '<b>' + s.ic + ' ' + s.n + ' scenario</b> · ' + esc(s.org) + '<em>' + s.head + '</em>';
    simQsRender();
    clear('sim'); S.q = 'why'; S.on = { fabric: true, work: false, web: false }; S.teams = false; S.sent = false; simRender();
    if (curEl && curEl.id === 's-title') teaserRun();
    try { const u = new URL(location.href); u.searchParams.set('scenario', k); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* file:// quirks */ }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.scard, #scnBar button'); if (!b) return;
    setScenario(b.dataset.s);
    if (b.classList.contains('scard')) toast(SCN[b.dataset.s].n + ' scenario selected. The demos now use this story.');
  });
  const qs = /[?&]scenario=(\w+)/.exec(location.search);
  if (qs && SCN[qs[1]]) scn = qs[1];

  /* ---------- start slide: call to action ---------- */
  (function wireCTA() {
    const book = CFG.bookUrl, mail = CFG.email;
    if (CFG.trialUrl && $('#ctaTrial')) $('#ctaTrial').href = CFG.trialUrl;
    const subj = { ctaWorkshop: 'Fabric IQ workshop request', ctaPilot: 'Fabric IQ pilot with my data' };
    ['ctaWorkshop', 'ctaPilot'].forEach(id => {
      const a = $('#' + id); if (!a) return;
      if (book) { a.href = book; a.target = '_blank'; a.rel = 'noopener'; }
      else if (mail) a.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subj[id]);
      else { a.hidden = true; }
    });
    const qr = $('#qr'); if (qr && CFG.qr) { qr.src = CFG.qr; qr.hidden = false; }
  })();

  /* ---------- start ---------- */
  buildDots();
  setScenario(scn);
  const start = Math.max(0, list().findIndex(s => '#' + s.id === location.hash));
  go(start);
  addEventListener('hashchange', () => { const i = list().findIndex(s => '#' + s.id === location.hash); if (i >= 0 && list()[i] !== curEl) go(i); });
})();
