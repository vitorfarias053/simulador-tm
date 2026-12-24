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
  var BASE = (function () { var sc = document.querySelector('script[src*="tm-ui.js"]'); return sc ? sc.getAttribute('src').replace(/assets\/tm-ui\.js.*$/, '') : ''; })();
  function supLink(start) { return SUP + (start ? '?start=' + encodeURIComponent(start) : ''); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function hm(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(v, cur) { if (!cur || cur === 'BRL') return brl(v); return Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' ' + cur; }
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
  function sessionLine() { var s = status(); return s.live ? 'Estamos <b>AO VIVO</b> agora, na sessão das ' + s.start + ' (horário de Brasília).' : 'A próxima sessão começa às <b>' + s.next + '</b> (horário de Brasília).'; }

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
    '.tm-corner{margin-left:auto;display:inline-flex;align-items:center;gap:7px;font:700 11px "Chakra Petch","IBM Plex Sans",sans-serif;letter-spacing:.08em;padding:7px 11px;border-radius:999px;white-space:nowrap;text-decoration:none;min-height:32px;box-sizing:border-box;align-self:center}' +
    '.tm-corner.on{background:rgba(255,59,92,.16);color:#ffb3c0;border:1px solid rgba(255,59,92,.65);box-shadow:0 0 14px rgba(255,59,92,.25)}' +
    '.tm-corner.off .tm-dot{background:#4b6b70;animation:none;box-shadow:none}.tm-corner.off{background:transparent;color:#86b2b6;border:1px solid #164a51;cursor:default}.tm-corner .tm-dot{width:8px;height:8px}' +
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
    calculadora: { again: 720, build: function (d) { d = d || {}; return { cls: 'green', ic: '📊', title: 'Sua estratégia está pronta', text: (d.banca ? 'Com banca de <b>' + money(d.banca, d.cur) + '</b>: entrada de <b>' + money(d.entrada, d.cur) + '</b> e 1º gale de <b>' + money(d.gale, d.cur) + '</b>. ' : '') + 'Quer colocar em prática com os sinais do grupo? ' + sessionLine(), go: { label: 'Fazer meu 1º depósito', href: DEP }, alt: { label: 'Tirar dúvida com o suporte', href: supLink('calculadora'), msg: 'Olá! Montei meu gerenciamento na calculadora e quero começar.' }, hint: 'Comece com um valor que você pode perder.' }; } },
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
    var old = document.getElementById('tm-live'); if (old) old.hidden = true;
    var mv = document.getElementById('v-menu');
    var hdr = mv ? mv.querySelector('header') : document.querySelector('header.topbar, header.brandbar');
    if (hdr) {
      var cp = document.getElementById('tm-corner');
      if (!cp) {
        cp = document.createElement('a'); cp.id = 'tm-corner'; cp.target = '_blank'; cp.rel = 'noopener';
        cp.addEventListener('click', function (e) { if (!status().live) { e.preventDefault(); return; } copy('Olá! Vi que a sessão está ao vivo e quero operar com vocês.'); });
        hdr.appendChild(cp);
      }
      cp.className = 'tm-corner ' + (s.live ? 'on' : 'off');
      cp.href = s.live ? supLink('quero_operar') : '#';
      cp.setAttribute('aria-label', s.live ? 'Sessão das ' + s.start + ' ao vivo agora. Toque para operar com a gente' : 'Próxima sessão às ' + s.next + ', horário de Brasília');
      cp.title = 'Horário de Brasília (UTC-3)';
      cp.innerHTML = '<span class="tm-dot"></span>' + (s.live ? 'AO VIVO' : 'Próx. ' + s.next);
    }
    var sl = document.getElementById('tm-sb-live');
    if (sl) {
      sl.className = 'lv ' + (s.live ? 'on' : 'off');
      sl.href = s.live ? supLink('quero_operar') : '#';
      sl.title = s.live ? 'Sessão das ' + s.start + ' ao vivo agora' : 'Próxima sessão às ' + s.next;
      sl.setAttribute('aria-label', s.live ? 'Sessão das ' + s.start + ' ao vivo agora. Toque para operar com a gente' : 'Próxima sessão às ' + s.next + ', em ' + fmtUntil(s.until));
      sl.innerHTML = '<span class="lvd" aria-hidden="true"><span></span></span><span class="lv-t">' +
        (s.live ? '<small>Ao vivo agora</small><b>Sessão das ' + s.start + '</b>' : '<small>Próxima sessão</small><b>' + s.next + ' · em ' + fmtUntil(s.until) + '</b>') +
        '<em class="lv-tz">Horário de Brasília (UTC-3)</em></span>' + (s.live ? '<span class="lv-go" aria-hidden="true">OPERAR</span>' : '');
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
    var items = [['ao_vivo', 'Sessão ao vivo começou'], ['aprovado', 'Aprovado no simulador (nota 8+)'], ['nota_baixa', 'Nota baixa no simulador'], ['calculadora', 'Calculou o gerenciamento'], ['voltou', 'Voltou ao site'], ['aula_fim', 'Terminou uma aula'], ['nivel', 'Concluiu uma etapa da jornada']];
    p.innerHTML = '<h4>Teste de pop-ups e jornada</h4>' + items.map(function (it) { return '<button type="button" data-p="' + it[0] + '">' + it[1] + '</button>'; }).join('') +
      '<button type="button" class="rst" data-p="reset">Zerar tudo (virar lead novo)</button><p>Aparece só no modo teste. Os leads não veem este painel.</p>';
    p.addEventListener('click', function (e) {
      var t = e.target.closest('button[data-p]'); if (!t) return; var id = t.getAttribute('data-p');
      if (id === 'reset') { Object.keys(localStorage).forEach(function (k) { if (/^tm_(pop_|j_|live_seen|last_visit|lv)/.test(k)) stSet(k, null); }); t.textContent = 'Pronto! Recarregando…'; setTimeout(function () { location.reload(); }, 600); return; }
      if (id === 'nivel') { p.hidden = true; if (window.TMJourney) TMJourney.demo(); return; }
      p.hidden = true; close(); show(id, id === 'calculadora' ? { banca: 90, entrada: 2, gale: 4, cur: 'USD' } : null, true);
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

/* ===== Menu lateral (canto esquerdo): aberto no computador, recolhido em ícones no celular ===== */
(function () {
  var C = window.TM_CONFIG || {};
  var SUP = C.SUPORTE_URL || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var BASE = (function () { var sc = document.querySelector('script[src*="tm-ui.js"]'); return sc ? sc.getAttribute('src').replace(/assets\/tm-ui\.js.*$/, '') : ''; })();
  var path = location.pathname;
  var here = /\/simulador\/?/.test(path) ? 'sim' : /\/calculadora\/?/.test(path) ? 'calc' : /\/aulas\/?/.test(path) ? 'aulas' : 'home';
  var DESK = '(min-width: 900px)';
  var css = '' +
    ':root{--tm-mini:64px;--tm-open:252px}' +
    'html.tm-hassb body{padding-left:var(--tm-mini)}' +
    'html.tm-hassb.tm-sb-open body{padding-left:var(--tm-open)}' +
    '@media (max-width:899px){html.tm-hassb.tm-sb-open body{padding-left:var(--tm-mini)}}' +
    'html.tm-hassb.tm-sb-off body{padding-left:0}' +
    '.tm-sb{position:fixed;left:0;top:0;bottom:0;z-index:70;width:var(--tm-mini);background:#061a1d;border-right:1px solid #164a51;display:flex;flex-direction:column;gap:4px;padding:12px 8px calc(12px + env(safe-area-inset-bottom,0px));box-sizing:border-box;overflow-x:hidden;overflow-y:auto;transition:width .25s ease;font-family:"IBM Plex Sans","Segoe UI",sans-serif}' +
    'html.tm-sb-open .tm-sb{width:var(--tm-open);box-shadow:8px 0 30px rgba(0,0,0,.35)}' +
    'html.tm-sb-off .tm-sb{display:none}' +
    '.tm-sbk{position:fixed;inset:0;z-index:69;background:rgba(2,10,12,.6);display:none}' +
    '@media (max-width:899px){html.tm-sb-open:not(.tm-sb-off) .tm-sbk{display:block}}' +
    '.tm-sb .row{display:flex;align-items:center;gap:12px;min-height:46px;padding:0 12px;border-radius:10px;color:#dff6f7;text-decoration:none;border:1px solid transparent;background:none;font:500 15px "IBM Plex Sans",sans-serif;cursor:pointer;width:100%;box-sizing:border-box;text-align:left;white-space:nowrap}' +
    '.tm-sb .row:hover{background:#0a2529;border-color:#164a51}' +
    '.tm-sb .row.on{background:rgba(39,230,242,.1);border-color:#27e6f2;color:#fff}' +
    '.tm-sb .ic{width:22px;flex:none;text-align:center;font-size:18px;line-height:1}' +
    '.tm-sb .lb{overflow:hidden;text-overflow:ellipsis;transition:opacity .2s}' +
    'html:not(.tm-sb-open) .tm-sb .lb,html:not(.tm-sb-open) .tm-sb .soon,html:not(.tm-sb-open) .tm-sb .rk-txt{display:none}' +
    '@media (max-width:480px){html.tm-hassb:not(.tm-sb-off) header .tm-mask{display:none}html.tm-hassb:not(.tm-sb-off) header .brand b,html.tm-hassb:not(.tm-sb-off) header #brand{letter-spacing:.14em;font-size:14px}html.tm-hassb:not(.tm-sb-off) header .brand small{letter-spacing:.1em}html.tm-hassb header{flex-wrap:nowrap;align-items:center}.tm-corner{padding:6px 9px;font-size:10px;gap:5px}}' +
    'html:not(.tm-sb-open) .tm-sb .row{padding:0;justify-content:center}' +
    '.tm-sb .tg{width:22px;height:22px;border-radius:50%;background:#229ED9;display:inline-flex;align-items:center;justify-content:center}' +
    '.tm-sb .soon{margin-left:auto;font:600 10px "Chakra Petch",sans-serif;letter-spacing:.08em;color:#ffc857;border:1px solid #6b5520;border-radius:999px;padding:2px 7px;flex:none}' +
    '.tm-sb .off{opacity:.55;cursor:default}.tm-sb .off:hover{background:none;border-color:transparent}' +
    '.tm-sb .tgl{color:#27e6f2}.tm-sb .tgl i{display:block;width:18px;height:2px;background:#27e6f2;box-shadow:0 6px 0 #27e6f2,0 -6px 0 #27e6f2}' +
    '.tm-sb .sp{flex:1;min-height:8px}.tm-sb hr{border:0;border-top:1px solid #164a51;margin:6px 4px;width:calc(100% - 8px)}' +
    '.tm-sb .rk{display:flex;align-items:center;gap:12px;padding:10px 8px;border-radius:12px;border:1px solid #164a51;background:#0a2529;margin:6px 0;text-decoration:none;color:#dff6f7;cursor:pointer;width:100%;box-sizing:border-box;text-align:left}' +
    'html:not(.tm-sb-open) .tm-sb .rk{padding:6px 0;justify-content:center;border-color:transparent;background:none}' +
    '.tm-sb .rk-b{width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--g);box-shadow:0 0 0 2px rgba(255,255,255,.12),0 0 16px var(--gl)}' +
    '.tm-sb .rk-txt{min-width:0;flex:1;transition:opacity .2s}' +
    '.tm-sb .rk-txt small{display:block;font:600 10px "Chakra Petch",sans-serif;letter-spacing:.16em;color:#86b2b6;text-transform:uppercase}' +
    '.tm-sb .rk-txt b{display:block;font:700 18px "Chakra Petch",sans-serif;letter-spacing:.06em;color:var(--c);text-transform:uppercase}' +
    '.tm-sb .rk-bar{display:flex;gap:3px;margin:6px 0 4px}.tm-sb .rk-bar i{flex:1;height:4px;border-radius:2px;background:#164a51}.tm-sb .rk-bar i.on{background:var(--c)}' +
    '.tm-sb .rk-nx{font-size:12px;color:#86b2b6;white-space:normal;line-height:1.35}.tm-sb .rk-nx b{color:#dff6f7;font:600 12px "IBM Plex Sans",sans-serif;letter-spacing:0;text-transform:none;display:inline}' +
    '.tm-sb .lv{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;border:1px solid #164a51;background:#0a2529;margin:0 0 6px;text-decoration:none;color:#dff6f7;box-sizing:border-box;width:100%}' +
    '.tm-sb .lv.on{border-color:rgba(255,59,92,.65);background:rgba(255,59,92,.1);box-shadow:0 0 18px rgba(255,59,92,.18)}' +
    '.tm-sb .lv.off{cursor:default}' +
    '.tm-sb .lv .lvd{width:22px;flex:none;display:flex;justify-content:center}.tm-sb .lv .lvd span{width:12px;height:12px;border-radius:50%;background:#4b6b70}' +
    '.tm-sb .lv.on .lvd span{background:#ff3b5c;animation:tmLive 1.6s infinite}' +
    '.tm-sb .lv-t{min-width:0;flex:1}.tm-sb .lv-t small{display:block;font:700 10px "Chakra Petch",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#86b2b6}' +
    '.tm-sb .lv.on .lv-t small{color:#ff8fa3}.tm-sb .lv-t b{display:block;font:600 14px "IBM Plex Sans",sans-serif;color:#fff;white-space:normal;line-height:1.3}' +
    '.tm-sb .lv-tz{display:block;font-style:normal;font-size:11px;color:#86b2b6;margin-top:2px;white-space:nowrap}' +
    '.tm-sb .lv-go{flex:none;font:700 11px "Chakra Petch",sans-serif;letter-spacing:.06em;background:#ff3b5c;color:#fff;border-radius:6px;padding:6px 9px}' +
    'html:not(.tm-sb-open) .tm-sb .lv{padding:10px 0;justify-content:center;border-color:transparent;background:none;box-shadow:none}' +
    'html:not(.tm-sb-open) .tm-sb .lv-t,html:not(.tm-sb-open) .tm-sb .lv-go{display:none}' +
    '.tm-sb .tgl{user-select:none;-webkit-user-select:none}' +
    '.tm-lab{left:calc(var(--tm-mini) + 12px)!important}' +
    '@media (prefers-reduced-motion:reduce){.tm-sb{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.documentElement;
  var sb = document.createElement('aside'); sb.className = 'tm-sb'; sb.setAttribute('aria-label', 'Menu da área de membros');
  var bk = document.createElement('div'); bk.className = 'tm-sbk';
  function row(key, href, ic, label) { return '<a class="row' + (here === key ? ' on' : '') + '" href="' + href + '" title="' + label + '"' + (here === key ? ' aria-current="page"' : '') + '><span class="ic" aria-hidden="true">' + ic + '</span><span class="lb">' + label + '</span></a>'; }
  sb.innerHTML =
    '<button class="row tgl" type="button" id="tm-sbt" aria-expanded="false" title="Abrir ou recolher o menu"><span class="ic" aria-hidden="true"><i></i></span><span class="lb">Recolher menu</span></button>' +
    '<button class="rk" type="button" id="tm-sb-rank" title="Seu nível"></button>' +
    '<a class="lv" id="tm-sb-live" href="#" target="_blank" rel="noopener"></a>' +
    row('home', BASE || './', '🏠', 'Início') +
    row('sim', BASE + 'simulador/', '📈', 'Simulador de sinais') +
    row('calc', BASE + 'calculadora/', '🧮', 'Calculadora') +
    row('aulas', BASE + 'aulas/', '🎓', 'Aulas') +
    '<div class="sp"></div><hr>' +
    '<a class="row" href="' + SUP + '?start=area_membros" target="_blank" rel="noopener" title="Falar com o suporte"><span class="ic" aria-hidden="true"><span class="tg"><svg width="13" height="13" viewBox="0 0 24 24" fill="#fff"><path d="M21.5 4.3 2.9 11.5c-1.1.4-1.1 1.1-.2 1.4l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5z"/></svg></span></span><span class="lb">Falar com o suporte</span></a>' +
    '<button class="row" type="button" id="tm-out" title="Sair"><span class="ic" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#86b2b6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg></span><span class="lb">Sair</span></button>';

  function desk() { return window.matchMedia && window.matchMedia(DESK).matches; }
  function pref() { try { return localStorage.getItem('tm_sb'); } catch (e) { return null; } }
  function setOpen(open, remember) {
    root.classList.toggle('tm-sb-open', !!open);
    var t = sb.querySelector('#tm-sbt'); if (t) t.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (remember && desk()) { try { localStorage.setItem('tm_sb', open ? 'open' : 'mini'); } catch (e) {} }
  }
  /* no computador começa aberto (a não ser que o lead tenha recolhido); no celular fica só nos ícones */
  setOpen(desk() ? pref() !== 'mini' : false, false);
  root.classList.add('tm-hassb');

  sb.addEventListener('click', function (e) {
    if (e.target.closest('#tm-sbt')) { setOpen(!root.classList.contains('tm-sb-open'), true); return; }
    var lvEl = e.target.closest('#tm-sb-live');
    if (lvEl && lvEl.classList.contains('off')) { e.preventDefault(); if (!root.classList.contains('tm-sb-open')) setOpen(true, false); return; }
    if (lvEl) { try { navigator.clipboard.writeText('Olá! Vi que a sessão está ao vivo e quero operar com vocês.').catch(function () {}); } catch (x) {} return; }
    if (e.target.closest('#tm-sb-rank')) { if (!root.classList.contains('tm-sb-open')) setOpen(true, false); else location.href = (BASE || './') + (here === 'home' ? '#tm-level' : ''); return; }
    if (e.target.closest('#tm-out')) {
      var go = function () { location.href = BASE || './'; };
      try { if (window.TMAuth) { Promise.resolve(TMAuth.signOut()).then(go, go); return; } } catch (x) {}
      go();
    }
  });
  bk.addEventListener('click', function () { setOpen(false, false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !desk() && root.classList.contains('tm-sb-open')) setOpen(false, false); });

  /* some na tela de login e durante a operação na corretora */
  function sync() {
    var lg = document.getElementById('v-login'), br = document.getElementById('v-broker');
    var off = !!(lg && !lg.hidden) || !!(br && !br.hidden);
    root.classList.toggle('tm-sb-off', off);
  }
  function mount() {
    document.body.appendChild(bk); document.body.appendChild(sb);
    var out = document.getElementById('btn-out'); if (out) out.style.setProperty('display', 'none', 'important');
    var back = document.querySelector('header a.sub'); if (back) back.style.setProperty('display', 'none', 'important');
    sync(); setInterval(sync, 400);
    if (window.TMJourney) TMJourney.render();
    if (window.TMLive) TMLive.render();
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();

/* ===== Jornada do lead: 4 etapas até operar ao vivo ===== */
(function () {
  var C = window.TM_CONFIG || {};
  var BASE = (function () { var sc = document.querySelector('script[src*="tm-ui.js"]'); return sc ? sc.getAttribute('src').replace(/assets\/tm-ui\.js.*$/, '') : ''; })();
  var SUP = C.SUPORTE_URL || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var DEP = C.DEPOSITO_URL || 'https://quotex.com/pt/trade?step=1';
  /* cada etapa fica concluída quando a chave tm_j_<key> é marcada (o simulador e a calculadora já marcam) */
  var STEPS = [
    { key: 'treinou', name: 'Treino', t: 'Faça o treino no simulador', d: 'Leva uns 10 minutos: você executa um sinal numa corretora de treino.', btn: 'Fazer o treino', href: 'simulador/' },
    { key: 'aprovado', name: 'Aprovação', t: 'Seja aprovado no simulador', d: 'Tire nota 8 ou mais e ganhe seu certificado de execução.', btn: 'Treinar agora', href: 'simulador/' },
    { key: 'calc', name: 'Gerenciamento', short: 'Gestão', t: 'Monte seu gerenciamento', d: 'Na calculadora, veja o valor da entrada e do gale para a sua banca.', btn: 'Abrir a calculadora', href: 'calculadora/' },
    { key: 'operar', name: 'Ao vivo', t: 'Opere ao vivo com a gente', d: 'Chame o suporte e entre na próxima sessão de sinais.', btn: 'Quero operar com vocês', href: 'tg' }
  ];
  /* nível do lead pelo número de etapas concluídas */
  var RANKS = [
    { name: 'Bronze', c: '#e0a370', g: 'linear-gradient(145deg,#f1bd8d,#9a5a2a)', gl: 'rgba(224,163,112,.35)' },
    { name: 'Prata', c: '#d5dbe3', g: 'linear-gradient(145deg,#ffffff,#8c97a6)', gl: 'rgba(213,219,227,.35)' },
    { name: 'Ouro', c: '#ffc857', g: 'linear-gradient(145deg,#ffe7a0,#d4950f)', gl: 'rgba(255,200,87,.45)' },
    { name: 'Platina', c: '#9fe8e3', g: 'linear-gradient(145deg,#f2fffe,#6cc2bb)', gl: 'rgba(159,232,227,.45)' },
    { name: 'Diamante', c: '#7fdcff', g: 'linear-gradient(145deg,#dcfbff,#2fa8e8)', gl: 'rgba(127,220,255,.6)' }
  ];
  var GEM = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3h11l4 6L12 21 2.5 9z" fill="rgba(0,0,0,.18)" stroke="rgba(0,0,0,.45)" stroke-width="1.6" stroke-linejoin="round"/><path d="M2.5 9h19M9 3l-2.5 6L12 21l5.5-12L15 3" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  function get(k) { try { return localStorage.getItem('tm_j_' + k) === '1'; } catch (e) { return false; } }
  function set(k) { try { localStorage.setItem('tm_j_' + k, '1'); } catch (e) {} }
  function doneCount() { var n = 0; STEPS.forEach(function (s) { if (get(s.key)) n++; }); return n; }
  function current() { for (var i = 0; i < STEPS.length; i++) if (!get(STEPS[i].key)) return i; return -1; }
  function sessionLine() { try { var s = window.TMLive.status(); return s.live ? 'A sessão das <b>' + s.start + '</b> (horário de Brasília) está ao vivo agora.' : 'Próxima sessão às <b>' + s.next + '</b> (horário de Brasília).'; } catch (e) { return ''; } }
  function href(s) { return s.href === 'tg' ? SUP + '?start=quero_operar' : BASE + s.href; }

  var css = '' +
    '.tm-jr{background:#0a2529;border:1px solid #1f6b74;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:14px;font-family:"IBM Plex Sans","Segoe UI",sans-serif;color:#dff6f7}' +
    '.tm-jr .hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px}' +
    '.tm-jr .hd b{font:700 13px "Chakra Petch",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#27e6f2}' +
    '.tm-jr .hd span{font-size:13px;color:#86b2b6;white-space:nowrap}' +
    '.tm-jr ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);position:relative}' +
    '.tm-jr ol:before{content:"";position:absolute;left:12.5%;right:12.5%;top:15px;height:2px;background:#164a51}' +
    '.tm-jr ol .ln{position:absolute;left:12.5%;top:15px;height:2px;background:#2fe39b;transition:width .6s ease}' +
    '.tm-jr li{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12px;color:#86b2b6;line-height:1.25}' +
    '.tm-jr li .c{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 14px "Chakra Petch",sans-serif;background:#071c1f;border:2px solid #164a51;color:#86b2b6;position:relative;z-index:1}' +
    '.tm-jr li.ok .c{background:#2fe39b;border-color:#2fe39b;color:#03181b}' +
    '.tm-jr li.now .c{border-color:#27e6f2;color:#fff;box-shadow:0 0 0 4px rgba(39,230,242,.18)}.tm-jr li.now{color:#fff;font-weight:600}' +
    '.tm-jr .nx{background:#071c1f;border:1px solid #164a51;border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:8px}' +
    '.tm-jr .nx small{font:600 11px "Chakra Petch",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#86b2b6}' +
    '.tm-jr .nx h3{margin:0;font:700 18px "Chakra Petch",sans-serif;color:#fff;letter-spacing:.02em;text-transform:none}' +
    '.tm-jr .nx p{margin:0;font-size:14px;color:#c3e3e6;line-height:1.45}.tm-jr .nx p b{color:#fff}' +
    '.tm-jr .nx a{display:block;text-align:center;background:#27e6f2;color:#03181b;text-decoration:none;border-radius:8px;padding:13px;font:700 15px "Chakra Petch",sans-serif;letter-spacing:.03em;min-height:46px}' +
    '.tm-jr .nx a.tg{background:#229ED9;color:#fff}.tm-jr .nx a.gold{background:#ffc857;color:#2a1d00}' +
    '.tm-jrd-x{display:block;background:#0a2529;border:1px solid #164a51;border-radius:10px;padding:10px 12px;margin-bottom:8px;color:#dff6f7;text-decoration:none;font-family:"IBM Plex Sans",sans-serif}' +
    '.tm-jrd small{display:block;font:600 10px "Chakra Petch",sans-serif;letter-spacing:.14em;color:#86b2b6;text-transform:uppercase}.tm-jrd b{display:block;font:600 14px "IBM Plex Sans",sans-serif;margin:2px 0 8px}' +
    '.tm-jrd .bar{display:flex;gap:4px}.tm-jrd .bar i{flex:1;height:4px;border-radius:2px;background:#164a51}.tm-jrd .bar i.on{background:#2fe39b}' +
    '.tm-toast{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:95;width:min(92vw,380px);background:#0a2529;border:1px solid #2fe39b;border-radius:14px;padding:14px 16px;display:flex;align-items:center;gap:12px;box-shadow:0 12px 34px rgba(0,0,0,.55);font-family:"IBM Plex Sans",sans-serif;color:#dff6f7;animation:tmTo .4s ease-out}' +
    '.tm-toast[hidden]{display:none}.tm-toast .i{width:36px;height:36px;flex:none;border-radius:50%;background:#2fe39b;color:#03181b;display:flex;align-items:center;justify-content:center;font:700 18px sans-serif}' +
    '.tm-toast small{display:block;font:700 11px "Chakra Petch",sans-serif;letter-spacing:.14em;color:#2fe39b;text-transform:uppercase}' +
    '.tm-toast b{display:block;font:700 16px "Chakra Petch",sans-serif;color:#fff}.tm-toast p{margin:2px 0 0;font-size:13px;color:#c3e3e6}' +
    '@keyframes tmTo{from{opacity:0;transform:translate(-50%,-12px)}to{opacity:1;transform:translate(-50%,0)}}' +
    '@media (prefers-reduced-motion:reduce){.tm-toast{animation:none}.tm-jr ol .ln{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- aviso de etapa concluída ---------- */
  var toast = document.createElement('div'); toast.className = 'tm-toast'; toast.hidden = true; toast.setAttribute('role', 'status');
  var tq = [], tBusy = false;
  function inBroker() { var b = document.getElementById('v-broker'); return !!(b && !b.hidden); }
  function pushToast(big, p) { tq.push({ big: big, p: p }); runToast(); }
  function runToast() {
    if (tBusy || !tq.length) return;
    if (inBroker() || !document.body.contains(toast)) { setTimeout(runToast, 1500); return; }
    var t = tq.shift(); tBusy = true;
    toast.innerHTML = '<span class="i" aria-hidden="true">✓</span><span><small>Etapa concluída</small><b>' + t.big + '</b>' + (t.p ? '<p>' + t.p + '</p>' : '') + '</span>';
    toast.hidden = false;
    setTimeout(function () { toast.hidden = true; tBusy = false; setTimeout(runToast, 300); }, 5000);
  }
  /* compara o que estava concluído com o que está agora e avisa as novas etapas */
  var seen = null;
  function snapshot() { return STEPS.map(function (s) { return get(s.key); }); }
  function check() {
    var now = snapshot();
    if (seen) {
      var newly = []; now.forEach(function (v, i) { if (v && !seen[i]) newly.push(i); });
      if (newly.length) {
        var c = current(), last = newly[newly.length - 1];
        var names = newly.map(function (i) { return STEPS[i].name; }).join(' e ');
        var before = 0; seen.forEach(function (v) { if (v) before++; });
        var R = RANKS[Math.min(doneCount(), RANKS.length - 1)], up = doneCount() > before ? 'Seu nível agora é ' + R.name.toUpperCase() + '. ' : '';
        pushToast(names, up + (c >= 0 ? 'Próximo passo: ' + STEPS[c].t.toLowerCase() + '.' : 'Agora é operar com a gente!'));
      }
    }
    seen = now; render();
  }

  function render() {
    var c = current(), n = doneCount();
    var slot = document.getElementById('tm-level');
    if (slot) {
      var lnw = Math.max(0, Math.min(n, STEPS.length - 1)) / (STEPS.length - 1) * 75;
      var nx;
      if (c >= 0) {
        var s = STEPS[c];
        nx = '<div class="nx"><small>Etapa ' + (c + 1) + ' de ' + STEPS.length + '</small><h3>' + s.t + '</h3><p>' + s.d + (s.href === 'tg' ? ' ' + sessionLine() : '') + '</p>' +
          '<a href="' + href(s) + '"' + (s.href === 'tg' ? ' class="tg" target="_blank" rel="noopener"' : '') + '>' + s.btn + '</a></div>';
      } else {
        nx = '<div class="nx"><small>Jornada completa</small><h3>Você está pronto para a conta real</h3><p>' + sessionLine() + ' Faça seu 1º depósito e opere os sinais com a gente.</p>' +
          '<a class="gold" href="' + DEP + '" target="_blank" rel="noopener">Fazer meu 1º depósito</a></div>';
      }
      slot.innerHTML = '<div class="tm-jr"><div class="hd"><b>Sua jornada</b><span>' + n + ' de ' + STEPS.length + ' etapas</span></div>' +
        '<ol><span class="ln" style="width:' + lnw + '%" aria-hidden="true"></span>' + STEPS.map(function (s, i) {
          var cls = get(s.key) ? 'ok' : (i === c ? 'now' : '');
          return '<li class="' + cls + '"><span class="c" aria-hidden="true">' + (get(s.key) ? '✓' : i + 1) + '</span>' + (s.short || s.name) + '<span style="position:absolute;left:-9999px">' + (get(s.key) ? ' (concluída)' : i === c ? ' (etapa atual)' : '') + '</span></li>';
        }).join('') + '</ol>' + nx + '</div>';
    }
    var rk = document.getElementById('tm-sb-rank');
    if (rk) {
      var R = RANKS[Math.min(n, RANKS.length - 1)], NR = RANKS[n + 1];
      rk.style.setProperty('--c', R.c); rk.style.setProperty('--g', R.g); rk.style.setProperty('--gl', R.gl);
      rk.setAttribute('aria-label', 'Seu nível: ' + R.name + (NR ? '. Próximo nível: ' + NR.name : ''));
      rk.title = 'Seu nível: ' + R.name;
      rk.innerHTML = '<span class="rk-b">' + GEM + '</span><span class="rk-txt"><small>Seu nível</small><b>' + R.name + '</b>' +
        '<span class="rk-bar" aria-hidden="true">' + STEPS.map(function (s2, i) { return '<i class="' + (i < n ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        '<span class="rk-nx">' + (NR ? 'Para <b>' + NR.name + '</b>: ' + STEPS[c].t.toLowerCase() : 'Nível máximo! Agora é operar com a gente.') + '</span></span>';
    }
  }

  /* etapa 4: tocou em qualquer botão do Telegram */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="https://t.me/"]'); if (a) { set('operar'); setTimeout(check, 300); } }, true);
  /* o simulador e a calculadora marcam as etapas: confere logo depois */
  window.addEventListener('tm:resultado', function () { setTimeout(check, 2500); });
  window.addEventListener('tm:calc', function () { setTimeout(check, 4500); });

  function boot() {
    document.body.appendChild(toast);
    seen = snapshot(); render();
    setInterval(check, 5000);
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.TMJourney = { render: render, steps: STEPS, ranks: RANKS, demo: function () { pushToast('Aprovação', 'Seu nível agora é OURO. Próximo passo: monte seu gerenciamento.'); } };
})();
