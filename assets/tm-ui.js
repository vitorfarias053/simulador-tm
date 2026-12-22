/* ===== Botão flutuante do suporte (Telegram), em todas as páginas ===== */
(function () {
  var url = (window.TM_CONFIG && window.TM_CONFIG.SUPORTE_URL) || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var css = '' +
    '.tm-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:10px;text-decoration:none;font-family:"Chakra Petch","Segoe UI",system-ui,sans-serif}' +
    '.tm-fab .b{width:58px;height:58px;border-radius:50%;background:#229ED9;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 0 rgba(34,158,217,.6);animation:tmPulse 2.6s ease-out infinite}' +
    '.tm-fab:hover .b{filter:brightness(1.1)}' +
    '.tm-fab:focus-visible{outline:none}.tm-fab:focus-visible .b{outline:3px solid #fff;outline-offset:3px}' +
    '.tm-fab .t{background:#0a2529;border:1px solid #164a51;color:#dff6f7;font-weight:600;font-size:13px;letter-spacing:.04em;padding:9px 14px;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.4);line-height:1.3;max-width:min(230px,calc(100vw - 100px));text-align:right;border-color:#229ED9;transition:opacity .3s,transform .3s}' +
    '.tm-fab .t.hide{opacity:0;transform:translateX(8px);pointer-events:none}' +
    '.tm-fab[hidden]{display:none}' +
    '@keyframes tmPulse{0%{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 0 rgba(34,158,217,.55)}70%{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 16px rgba(34,158,217,0)}100%{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 0 rgba(34,158,217,0)}}' +
    '@media (prefers-reduced-motion:reduce){.tm-fab .b{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var a = document.createElement('a');
  a.className = 'tm-fab'; a.href = url; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Falar com o suporte no Telegram');
  a.innerHTML = '<span class="t hide" aria-hidden="true"></span>' +
    '<span class="b" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M21.5 4.3 2.9 11.5c-1.1.4-1.1 1.1-.2 1.4l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM9.6 14.6l-.4 4.1-1.5-4.7L18.4 7.4 9.6 14.6z"/></svg></span>';
  function mount() { document.body.appendChild(a); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* a mensagem do balão muda conforme o momento do lead */
  function moment() {
    var live = false; try { live = !!(window.TMLive && window.TMLive.status().live); } catch (e) {}
    var ok = false; try { ok = localStorage.getItem('tm_j_aprovado') === '1'; } catch (e) {}
    if (live) return { t: '🔴 Sessão ao vivo! Opere com a gente', start: 'quero_operar', msg: 'Olá! Vi que a sessão está ao vivo e quero operar com vocês.' };
    if (ok) return { t: '🚀 Aprovado! Bora pro 1º depósito?', start: 'aprovado', msg: 'Olá! Fui aprovado no simulador e quero fazer meu 1º depósito para operar com vocês.' };
    return { t: '💬 Quer operar os sinais com a gente?', start: 'area_membros', msg: 'Olá! Vim pela área de membros e quero começar a operar os sinais com vocês.' };
  }
  function refresh() { var m = moment(); var t = a.querySelector('.t'); if (t) t.textContent = m.t; a.href = url + '?start=' + m.start; return m; }
  /* ao tocar, a mensagem pronta fica copiada: no Telegram é só colar e enviar */
  a.addEventListener('click', function () { var m = refresh(); try { navigator.clipboard.writeText(m.msg).catch(function () {}); } catch (e) {} });
  /* o balão aparece por 8 segundos e volta a cada 2 minutos */
  function flash() { refresh(); var t = a.querySelector('.t'); if (!t) return; t.classList.remove('hide'); setTimeout(function () { t.classList.add('hide'); }, 8000); }
  setTimeout(flash, 1500); setInterval(flash, 120000);

  /* durante a operação na corretora de treino o botão some, para não cobrir Comprar/Vender */
  setInterval(function () {
    var br = document.getElementById('v-broker');
    a.hidden = !!(br && !br.hidden);
  }, 500);
})();

/* ===== Sessões ao vivo + sistema de pop-ups de conversão ===== */
(function () {
  var C = window.TM_CONFIG || {};
  var SES = C.SESSOES || ['08:30', '16:30', '23:30'], DUR = C.SESSAO_MIN || 120;
  var SUP = C.SUPORTE_URL || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var DEP = C.DEPOSITO_URL || 'https://quotex.com/pt/trade?step=1';
  var GAP = (C.POPUP_INTERVALO_MIN || 10) * 60000;
  var BASE = (function () { var sc = document.querySelector('script[src$="tm-ui.js"]'); return sc ? sc.getAttribute('src').replace(/assets\/tm-ui\.js$/, '') : ''; })();
  function supLink(start) { return SUP + (start ? '?start=' + encodeURIComponent(start) : ''); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function hm(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function brl(v) { return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function stGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function stSet(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function copy(t) { try { if (t && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(function () {}); } catch (e) {} }

  /* ---------- sessões ---------- */
  function brNow() { var d = new Date(Date.now() - 3 * 3600 * 1000); return { min: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60, day: d.toISOString().slice(0, 10) }; }
  function status() {
    var n = brNow(), best = null;
    for (var i = 0; i < SES.length; i++) {
      var p = SES[i].split(':'), st = (+p[0]) * 60 + (+p[1]);
      for (var off = -1440; off <= 0; off += 1440) {
        var s0 = st + off;
        if (n.min >= s0 && n.min < s0 + DUR) {
          var day = off ? new Date(Date.now() - 3 * 3600 * 1000 - 86400000).toISOString().slice(0, 10) : n.day;
          return { live: true, start: hm(st), key: day + '_' + SES[i] };
        }
      }
      var until = st - n.min; if (until <= 0) until += 1440;
      if (!best || until < best.until) best = { until: until, start: hm(st) };
    }
    return { live: false, next: best.start, until: Math.ceil(best.until) };
  }
  function fmtUntil(m) { var h = Math.floor(m / 60), r = m % 60; return h ? h + 'h' + (r ? pad(r) : '') : r + ' min'; }
  function sessionLine() { var s = status(); return s.live ? 'Estamos <b>AO VIVO</b> agora, na sessão das ' + s.start + '.' : 'A próxima sessão começa às <b>' + s.next + '</b>.'; }

  /* ---------- jornada do lead (fica salva no aparelho) ---------- */
  var J = { get: function (k) { return stGet('tm_j_' + k) === '1'; }, set: function (k) { stSet('tm_j_' + k, '1'); } };

  /* ---------- estilos ---------- */
  var css = '' +
    '.tm-live{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-radius:10px;padding:10px 14px;font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;font-size:14px;line-height:1.35}' +
    '.tm-live.on{background:rgba(255,59,92,.12);border:1px solid rgba(255,59,92,.6);color:#ffd6dd}' +
    '.tm-live.off{background:#0a2529;border:1px solid #164a51;color:#86b2b6}' +
    '.tm-live b{color:#fff}.tm-live > span:not(.tm-dot){flex:1 1 180px;min-width:0}' +
    '.tm-dot{width:10px;height:10px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 0 0 rgba(255,59,92,.7);animation:tmLive 1.6s infinite;flex:none}' +
    '.tm-live.off .tm-dot{background:#4b6b70;animation:none}' +
    '.tm-live a{margin-left:auto;color:#fff;background:#ff3b5c;border-radius:6px;padding:7px 12px;text-decoration:none;font-weight:600;font-size:13px}' +
    '.tm-pill{display:inline-flex;align-items:center;gap:6px;font:700 11px "IBM Plex Sans",sans-serif;letter-spacing:.06em;padding:5px 9px;border-radius:999px;white-space:nowrap}' +
    '.tm-pill.on{background:rgba(255,59,92,.18);color:#ff8fa3;border:1px solid rgba(255,59,92,.6)}' +
    '.tm-pill.off{background:#262a39;color:#a0a7ba;border:1px solid #3c4359}.tm-pill .tm-dot{width:8px;height:8px}' +
    '.tm-modal{position:fixed;inset:0;z-index:80;background:rgba(2,10,12,.78);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.tm-modal[hidden]{display:none}' +
    '.tm-box{--c:#27e6f2;width:min(100%,420px);background:#0a2529;border:1px solid var(--c);border-radius:14px;padding:24px 20px 18px;text-align:center;display:flex;flex-direction:column;gap:12px;box-shadow:0 0 40px color-mix(in srgb,var(--c) 25%,transparent);font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;color:#dff6f7;animation:tmIn .35s ease-out}' +
    '.tm-box.live{--c:#ff3b5c}.tm-box.gold{--c:#ffc857}.tm-box.green{--c:#2fe39b}' +
    '.tm-box .ic{font-size:44px;line-height:1}' +
    '.tm-box .tag{align-self:center;display:inline-flex;align-items:center;gap:8px;font:700 13px "Chakra Petch",sans-serif;letter-spacing:.14em;color:#ff8fa3}' +
    '.tm-box h2{margin:0;font:700 23px/1.2 "Chakra Petch",sans-serif;color:#fff;text-transform:none;letter-spacing:.02em}' +
    '.tm-box p{margin:0;color:#c3e3e6;font-size:15px;line-height:1.45}.tm-box p b{color:#fff}' +
    '.tm-box .go{display:block;background:var(--c);color:#03181b;text-decoration:none;border:0;cursor:pointer;border-radius:8px;padding:15px;font:700 16px "Chakra Petch",sans-serif;letter-spacing:.03em;min-height:48px}' +
    '.tm-box .go.tg{background:#229ED9;color:#fff}' +
    '.tm-box .alt{display:block;background:transparent;color:#dff6f7;text-decoration:none;border:1px solid #164a51;border-radius:8px;padding:12px;font:600 15px "Chakra Petch",sans-serif;cursor:pointer;min-height:44px}' +
    '.tm-box .no{background:none;border:0;color:#86b2b6;font:inherit;font-size:14px;cursor:pointer;padding:6px;min-height:40px}' +
    '.tm-box .hint{font-size:13px;color:#86b2b6}' +
    '.tm-lab{position:fixed;left:12px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:61;font:600 12px "Chakra Petch",sans-serif;letter-spacing:.06em;background:#ffc857;color:#2a1d00;border:0;border-radius:999px;padding:10px 14px;box-shadow:0 6px 18px rgba(0,0,0,.4);cursor:pointer;min-height:40px}' +
    '.tm-lab[hidden]{display:none}' +
    '.tm-labp{position:fixed;left:12px;bottom:144px;z-index:81;width:min(92vw,320px);background:#0a2529;border:1px solid #ffc857;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px;box-shadow:0 10px 30px rgba(0,0,0,.5);font-family:"IBM Plex Sans",sans-serif}' +
    '.tm-labp[hidden]{display:none}.tm-labp h4{margin:0 0 4px;font:700 12px "Chakra Petch",sans-serif;letter-spacing:.12em;color:#ffc857;text-transform:uppercase}' +
    '.tm-labp button{text-align:left;background:#0e3036;border:1px solid #164a51;color:#dff6f7;border-radius:8px;padding:10px 12px;font:500 14px "IBM Plex Sans",sans-serif;cursor:pointer;min-height:40px}' +
    '.tm-labp button.rst{border-color:#ffc857;color:#ffe3a3}.tm-labp p{margin:2px 0 0;font-size:12px;color:#86b2b6}' +
    '@keyframes tmLive{0%{box-shadow:0 0 0 0 rgba(255,59,92,.7)}70%{box-shadow:0 0 0 8px rgba(255,59,92,0)}100%{box-shadow:0 0 0 0 rgba(255,59,92,0)}}' +
    '@keyframes tmIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.tm-dot,.tm-box{animation:none}}';
  var stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);

  /* ---------- pop-ups ---------- */
  var modal = document.createElement('div');
  modal.className = 'tm-modal'; modal.hidden = true;
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'tm-pop-t');
  function close() { modal.hidden = true; }
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  function inBroker() { var b = document.getElementById('v-broker'); return !!(b && !b.hidden); }
  function inLogin() { var l = document.getElementById('v-login'); return !!(l && !l.hidden); }
  function busy() { return inBroker() || inLogin() || !modal.hidden; }

  /* cada pop-up: id, quanto tempo esperar para repetir (min), e o conteúdo */
  var POPS = {
    ao_vivo: { again: 0, build: function () { var s = status(); return { cls: 'live', top: '<span class="tag"><span class="tm-dot"></span>AO VIVO AGORA</span>', title: 'Estamos nas sessões!', text: 'Os sinais estão sendo enviados agora no grupo, na sessão das <b>' + esc(s.live ? s.start : s.next) + '</b>. Deseja operar com a gente?', go: { label: 'Quero operar com vocês', href: supLink('quero_operar'), tg: true, msg: 'Olá! Vi que a sessão está ao vivo e quero operar com vocês.' }, hint: 'A mensagem já vai copiada: no Telegram, é só colar e enviar.' }; } },
    aprovado: { again: 720, build: function () { return { cls: 'gold', ic: '🏆', title: 'Você está pronto para a conta real', text: 'Você foi aprovado no treino. Agora é fazer seu 1º depósito e operar os sinais com a gente. ' + sessionLine(), go: { label: 'Fazer meu 1º depósito', href: DEP }, alt: { label: 'Falar com o suporte antes', href: supLink('aprovado'), msg: 'Olá! Fui aprovado no simulador e quero começar na conta real.' }, hint: 'Comece com um valor que você pode perder.' }; } },
    nota_baixa: { again: 180, build: function () { return { ic: '💪', title: 'Quer ajuda para chegar no 10?', text: 'O suporte te mostra em poucos minutos o que ajustar na sua entrada. Depois é só treinar de novo.', go: { label: 'Falar com o suporte', href: supLink('ajuda_treino'), tg: true, msg: 'Olá! Fiz o treino no simulador e quero ajuda para melhorar minha nota.' }, hint: 'A mensagem já vai copiada: é só colar e enviar.', no: 'Vou treinar de novo' }; } },
    calculadora: { again: 720, build: function (d) { d = d || {}; return { cls: 'green', ic: '📊', title: 'Sua estratégia está pronta', text: (d.banca ? 'Com banca de <b>' + brl(d.banca) + '</b>: entrada de <b>' + brl(d.entrada) + '</b> e 1º gale de <b>' + brl(d.gale) + '</b>. ' : '') + 'Quer colocar em prática com os sinais do grupo? ' + sessionLine(), go: { label: 'Fazer meu 1º depósito', href: DEP }, alt: { label: 'Tirar dúvida com o suporte', href: supLink('calculadora'), msg: 'Olá! Montei meu gerenciamento na calculadora e quero começar.' }, hint: 'Comece com um valor que você pode perder.' }; } },
    voltou: { again: 360, build: function () {
      var step;
      if (!J.get('treinou')) step = { t: 'Faça o treino no simulador: leva uns 10 minutos e você sai sabendo executar o sinal.', go: { label: 'Fazer o treino agora', href: BASE + 'simulador/' } };
      else if (!J.get('aprovado')) step = { t: 'Você já treinou. Tente de novo e conquiste seu certificado de aprovado.', go: { label: 'Treinar de novo', href: BASE + 'simulador/' } };
      else if (!J.get('calc')) step = { t: 'Você já foi aprovado! Agora monte seu gerenciamento na calculadora.', go: { label: 'Abrir a calculadora', href: BASE + 'calculadora/' } };
      else step = { t: 'Você já está pronto para a conta real. ' + sessionLine(), go: { label: 'Fazer meu 1º depósito', href: DEP } };
      return { ic: '👋', title: 'Que bom te ver de novo!', text: step.t, go: step.go, no: 'Agora não' }; } },
    aula_fim: { again: 30, build: function () { var s = status(); return { ic: '🎓', title: 'Aula concluída!', text: 'Que tal colocar em prática? ' + sessionLine(), go: s.live ? { label: 'Quero operar com vocês', href: supLink('quero_operar'), tg: true, msg: 'Olá! Terminei uma aula e quero operar com vocês.' } : { label: 'Treinar no simulador', href: BASE + 'simulador/' }, no: 'Próxima aula' }; } }
  };

  function show(id, data, force) {
    var P = POPS[id]; if (!P) return false;
    if (!force) {
      if (busy()) return false;
      var now = Date.now();
      if (id !== 'ao_vivo' && now - (+stGet('tm_pop_last') || 0) < GAP) return false;
      if (P.again && now - (+stGet('tm_pop_' + id) || 0) < P.again * 60000) return false;
    }
    var c = P.build(data);
    var h = '<div class="tm-box ' + (c.cls || '') + '">' + (c.top || (c.ic ? '<div class="ic" aria-hidden="true">' + c.ic + '</div>' : '')) +
      '<h2 id="tm-pop-t">' + c.title + '</h2><p>' + c.text + '</p>' +
      '<a class="go' + (c.go.tg ? ' tg' : '') + '" id="tm-pop-go" href="' + esc(c.go.href) + '"' + (/^https?:/.test(c.go.href) ? ' target="_blank" rel="noopener"' : '') + '>' + c.go.label + '</a>' +
      (c.alt ? '<a class="alt" id="tm-pop-alt" href="' + esc(c.alt.href) + '" target="_blank" rel="noopener">' + c.alt.label + '</a>' : '') +
      (c.hint ? '<p class="hint">' + c.hint + '</p>' : '') +
      '<button class="no" id="tm-pop-no" type="button">' + (c.no || 'Agora não') + '</button></div>';
    modal.innerHTML = h; modal.hidden = false;
    document.getElementById('tm-pop-go').addEventListener('click', function () { copy(c.go.msg); setTimeout(close, 250); });
    var alt = document.getElementById('tm-pop-alt'); if (alt) alt.addEventListener('click', function () { copy(c.alt.msg); setTimeout(close, 250); });
    document.getElementById('tm-pop-no').addEventListener('click', close);
    stSet('tm_pop_last', String(Date.now())); stSet('tm_pop_' + id, String(Date.now()));
    try { document.getElementById('tm-pop-go').focus(); } catch (e) {}
    return true;
  }
  /* fila: se não dá para mostrar agora (ex.: lead operando), tenta de novo depois */
  var queue = [];
  function want(id, data, delay) { setTimeout(function () { if (!show(id, data)) queue.push({ id: id, data: data, at: Date.now() }); }, delay || 0); }
  function drain() { if (!queue.length || busy()) return; var q = queue[0]; if (Date.now() - q.at > 30 * 60000) { queue.shift(); return; } if (show(q.id, q.data)) queue.shift(); }

  /* ---------- gatilhos ---------- */
  window.addEventListener('tm:resultado', function (e) {
    var sc = e.detail && e.detail.score; J.set('treinou');
    if (sc >= 8) { J.set('aprovado'); want('aprovado', null, 9000); }
    else want('nota_baixa', null, 9000);
  });
  var calcT = null;
  window.addEventListener('tm:calc', function (e) { J.set('calc'); clearTimeout(calcT); var d = e.detail; calcT = setTimeout(function () { want('calculadora', d); }, 8000); });
  window.addEventListener('tm:aula_fim', function () { want('aula_fim', null, 1500); });

  function renderLive() {
    var s = status();
    var slot = document.getElementById('tm-live');
    if (slot) {
      slot.className = 'tm-live ' + (s.live ? 'on' : 'off');
      slot.innerHTML = s.live
        ? '<span class="tm-dot"></span><span><b>AO VIVO</b> · sessão das ' + s.start + ' acontecendo agora</span><a href="' + esc(supLink('quero_operar')) + '" target="_blank" rel="noopener" class="tm-live-cta">Operar agora</a>'
        : '<span class="tm-dot"></span><span>Próxima sessão às <b>' + s.next + '</b> · em ' + fmtUntil(s.until) + '</span>';
      var cta = slot.querySelector('.tm-live-cta'); if (cta) cta.addEventListener('click', function () { copy('Olá! Vi que a sessão está ao vivo e quero operar com vocês.'); });
    }
    var top = document.querySelector('#v-broker .qx-top');
    if (top) {
      var pill = document.getElementById('tm-pill');
      if (!pill) { pill = document.createElement('span'); pill.id = 'tm-pill'; top.insertBefore(pill, document.getElementById('b-dep') || null); }
      pill.className = 'tm-pill ' + (s.live ? 'on' : 'off');
      pill.innerHTML = '<span class="tm-dot"></span>' + (s.live ? 'AO VIVO' : 'Próx. ' + s.next);
    }
    if (s.live && !busy() && stGet('tm_live_seen') !== s.key) { if (show('ao_vivo')) stSet('tm_live_seen', s.key); }
  }
  function tick() { renderLive(); drain(); }

  /* "voltou ao site": no menu, se a última visita foi há mais de 6 horas */
  function checkReturn() {
    if (!document.getElementById('v-menu')) return;
    var last = +stGet('tm_last_visit') || 0, now = Date.now();
    stSet('tm_last_visit', String(now));
    if (last && now - last > 6 * 3600 * 1000) want('voltou', null, 2500);
  }

  /* ---------- painel de teste (só no modo teste) ---------- */
  function lab() {
    if (!(window.TMAuth && TMAuth.isTestMode())) return;
    var b = document.createElement('button'); b.className = 'tm-lab'; b.type = 'button'; b.textContent = '🧪 Testar pop-ups';
    var p = document.createElement('div'); p.className = 'tm-labp'; p.hidden = true;
    var items = [['ao_vivo', 'Sessão ao vivo começou'], ['aprovado', 'Aprovado no simulador (nota 8+)'], ['nota_baixa', 'Nota baixa no simulador'], ['calculadora', 'Calculou o gerenciamento'], ['voltou', 'Voltou ao site'], ['aula_fim', 'Terminou uma aula']];
    p.innerHTML = '<h4>Teste de pop-ups</h4>' + items.map(function (it) { return '<button type="button" data-p="' + it[0] + '">' + it[1] + '</button>'; }).join('') +
      '<button type="button" class="rst" data-p="reset">Zerar tudo (virar lead novo)</button><p>Aparece só no modo teste. Os leads não veem este painel.</p>';
    p.addEventListener('click', function (e) {
      var t = e.target.closest('button[data-p]'); if (!t) return; var id = t.getAttribute('data-p');
      if (id === 'reset') { Object.keys(localStorage).forEach(function (k) { if (/^tm_(pop_|j_|live_seen|last_visit)/.test(k)) stSet(k, null); }); t.textContent = 'Pronto! Contadores zerados'; setTimeout(function () { t.textContent = 'Zerar tudo (virar lead novo)'; }, 1500); return; }
      p.hidden = true; close(); show(id, id === 'calculadora' ? { banca: 500, entrada: 5, gale: 10 } : null, true);
    });
    b.addEventListener('click', function () { p.hidden = !p.hidden; });
    document.body.appendChild(p); document.body.appendChild(b);
    setInterval(function () { var hide = inBroker(); b.hidden = hide; if (hide) p.hidden = true; }, 500);
  }

  function boot() { document.body.appendChild(modal); lab(); checkReturn(); tick(); setInterval(tick, 15000); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.TMLive = { status: status, render: tick };
  window.TMPop = { show: show, fire: function (ev, d) { window.dispatchEvent(new CustomEvent('tm:' + ev, { detail: d })); } };
})();

/* ===== Menu de navegação (☰) em todas as páginas da área de membros ===== */
(function () {
  var C = window.TM_CONFIG || {};
  var SUP = C.SUPORTE_URL || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var BASE = (function () { var sc = document.querySelector('script[src$="tm-ui.js"]'); return sc ? sc.getAttribute('src').replace(/assets\/tm-ui\.js$/, '') : ''; })();
  var path = location.pathname;
  var here = /\/simulador\/?/.test(path) ? 'sim' : /\/calculadora\/?/.test(path) ? 'calc' : 'home';
  var css = '' +
    '.tm-mbtn{margin-left:auto;display:inline-flex;align-items:center;gap:8px;background:#0a2529;border:1px solid #164a51;color:#dff6f7;border-radius:8px;padding:8px 12px;min-height:40px;font:600 13px "Chakra Petch","Segoe UI",sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}' +
    '.tm-mbtn:hover{border-color:#27e6f2}.tm-mbtn[hidden]{display:none}' +
    '.tm-mbtn i{display:block;width:16px;height:2px;background:#27e6f2;box-shadow:0 5px 0 #27e6f2,0 -5px 0 #27e6f2;margin:5px 0}' +
    '.tm-drw{position:fixed;inset:0;z-index:90;background:rgba(2,10,12,.7);display:flex;justify-content:flex-end}' +
    '.tm-drw[hidden]{display:none}' +
    '.tm-drw nav{width:min(84vw,320px);height:100%;background:#071c1f;border-left:1px solid #164a51;padding:20px 16px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px;overflow-y:auto;animation:tmDrw .25s ease-out;font-family:"IBM Plex Sans","Segoe UI",sans-serif}' +
    '.tm-drw .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}' +
    '.tm-drw .hd b{font:700 14px "Chakra Petch",sans-serif;letter-spacing:.3em;color:#27e6f2;text-shadow:0 0 12px rgba(39,230,242,.5)}' +
    '.tm-drw .x{background:none;border:1px solid #164a51;color:#dff6f7;border-radius:8px;width:40px;height:40px;font-size:20px;cursor:pointer}' +
    '.tm-drw a,.tm-drw .it{display:flex;align-items:center;gap:12px;padding:13px 12px;border-radius:10px;color:#dff6f7;text-decoration:none;font-size:16px;border:1px solid transparent;background:none;width:100%;text-align:left;font-family:inherit;cursor:pointer;min-height:48px}' +
    '.tm-drw a:hover,.tm-drw .it:hover{background:#0a2529;border-color:#164a51}' +
    '.tm-drw a.on{background:rgba(39,230,242,.1);border-color:#27e6f2;color:#fff}' +
    '.tm-drw .ic{width:24px;text-align:center;font-size:18px}' +
    '.tm-drw .soon{margin-left:auto;white-space:nowrap;flex:none;font:600 11px "Chakra Petch",sans-serif;letter-spacing:.08em;color:#ffc857;border:1px solid #6b5520;border-radius:999px;padding:3px 8px}' +
    '.tm-drw .off{opacity:.6;cursor:default}.tm-drw .off:hover{background:none;border-color:transparent}' +
    '.tm-drw .sp{flex:1}.tm-drw .tg{background:#229ED9;color:#fff;justify-content:center;font-weight:600}.tm-drw .tg:hover{background:#229ED9;filter:brightness(1.1)}' +
    '.tm-drw .out{color:#86b2b6;justify-content:center;border-color:#164a51}' +
    '@keyframes tmDrw{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.tm-drw nav{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var drw = document.createElement('div'); drw.className = 'tm-drw'; drw.hidden = true;
  drw.innerHTML = '<nav aria-label="Menu da área de membros">' +
    '<div class="hd"><b>MAGIC TRADER</b><button class="x" type="button" aria-label="Fechar menu">×</button></div>' +
    '<a href="' + BASE + '" class="' + (here === 'home' ? 'on' : '') + '"><span class="ic" aria-hidden="true">🏠</span>Início</a>' +
    '<a href="' + BASE + 'simulador/" class="' + (here === 'sim' ? 'on' : '') + '"><span class="ic" aria-hidden="true">📈</span>Simulador de sinais</a>' +
    '<a href="' + BASE + 'calculadora/" class="' + (here === 'calc' ? 'on' : '') + '"><span class="ic" aria-hidden="true">🧮</span>Calculadora de gerenciamento</a>' +
    '<div class="it off" aria-disabled="true"><span class="ic" aria-hidden="true">🎓</span>Aulas de mentoria<span class="soon">EM BREVE</span></div>' +
    '<div class="sp"></div>' +
    '<a class="tg" href="' + SUP + '?start=area_membros" target="_blank" rel="noopener">Falar com o suporte</a>' +
    '<button class="it out" type="button" id="tm-out">Sair</button></nav>';
  function open() { drw.hidden = false; try { drw.querySelector('.x').focus(); } catch (e) {} }
  function close() { drw.hidden = true; }
  drw.addEventListener('click', function (e) { if (e.target === drw) close(); });
  drw.querySelector('.x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drw.hidden) close(); });
  drw.querySelector('#tm-out').addEventListener('click', function () {
    var go = function () { location.href = BASE || './'; };
    try { if (window.TMAuth) { Promise.resolve(TMAuth.signOut()).then(go, go); return; } } catch (e) {}
    go();
  });

  var btn = document.createElement('button');
  btn.className = 'tm-mbtn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Abrir menu');
  btn.innerHTML = '<i aria-hidden="true"></i>Menu';
  btn.addEventListener('click', open);

  function mount() {
    document.body.appendChild(drw);
    var menuView = document.getElementById('v-menu');
    var header = menuView ? menuView.querySelector('header') : document.querySelector('header.topbar, header.brandbar');
    if (!header) return;
    var out = header.querySelector('#btn-out');
    if (out) { out.hidden = true; header.insertBefore(btn, out); } else header.appendChild(btn);
    var back = header.querySelector('a.sub'); if (back) back.hidden = true;
    /* durante a operação na corretora de treino o menu some, para o lead não sair no meio */
    setInterval(function () { var br = document.getElementById('v-broker'); btn.hidden = !!(br && !br.hidden); if (btn.hidden) close(); }, 500);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
