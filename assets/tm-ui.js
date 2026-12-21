/* ===== Botão flutuante do suporte (Telegram), em todas as páginas ===== */
(function () {
  var url = (window.TM_CONFIG && window.TM_CONFIG.SUPORTE_URL) || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var css = '' +
    '.tm-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:10px;text-decoration:none;font-family:"Chakra Petch","Segoe UI",system-ui,sans-serif}' +
    '.tm-fab .b{width:58px;height:58px;border-radius:50%;background:#229ED9;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 0 rgba(34,158,217,.6);animation:tmPulse 2.6s ease-out infinite}' +
    '.tm-fab:hover .b{filter:brightness(1.1)}' +
    '.tm-fab:focus-visible{outline:none}.tm-fab:focus-visible .b{outline:3px solid #fff;outline-offset:3px}' +
    '.tm-fab .t{background:#0a2529;border:1px solid #164a51;color:#dff6f7;font-weight:600;font-size:13px;letter-spacing:.04em;padding:8px 12px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.4);white-space:nowrap;transition:opacity .3s,transform .3s}' +
    '.tm-fab .t.hide{opacity:0;transform:translateX(8px);pointer-events:none}' +
    '.tm-fab[hidden]{display:none}' +
    '@keyframes tmPulse{0%{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 0 rgba(34,158,217,.55)}70%{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 16px rgba(34,158,217,0)}100%{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 0 rgba(34,158,217,0)}}' +
    '@media (prefers-reduced-motion:reduce){.tm-fab .b{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var a = document.createElement('a');
  a.className = 'tm-fab'; a.href = url; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Falar com o suporte no Telegram');
  a.innerHTML = '<span class="t" aria-hidden="true">Fale com o suporte</span>' +
    '<span class="b" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M21.5 4.3 2.9 11.5c-1.1.4-1.1 1.1-.2 1.4l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM9.6 14.6l-.4 4.1-1.5-4.7L18.4 7.4 9.6 14.6z"/></svg></span>';
  function mount() { document.body.appendChild(a); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* o texto "Fale com o suporte" aparece por alguns segundos e depois fica só o ícone */
  setTimeout(function () { var t = a.querySelector('.t'); if (t) t.classList.add('hide'); }, 6000);

  /* durante a operação na corretora de treino o botão some, para não cobrir Comprar/Vender */
  setInterval(function () {
    var br = document.getElementById('v-broker');
    a.hidden = !!(br && !br.hidden);
  }, 500);
})();

/* ===== Sessões ao vivo: selo AO VIVO + pop-up "Quero operar com vocês" ===== */
(function () {
  var C = window.TM_CONFIG || {};
  var SES = C.SESSOES || ['08:30', '16:30', '23:30'], DUR = C.SESSAO_MIN || 120;
  var SUP = C.SUPORTE_URL || 'https://t.me/SuporteTraderMagicoOficial_bot';
  var MSG = C.MSG_OPERAR || 'Olá! Quero operar com vocês.';
  var LINK = SUP + (C.START_OPERAR ? '?start=' + encodeURIComponent(C.START_OPERAR) : '');
  function pad(n) { return String(n).padStart(2, '0'); }
  function hm(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  /* minutos desde 00:00 no horário de Brasília (UTC-3) e o dia */
  function brNow() { var d = new Date(Date.now() - 3 * 3600 * 1000); return { min: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60, day: d.toISOString().slice(0, 10) }; }
  function status() {
    var n = brNow(), best = null;
    for (var i = 0; i < SES.length; i++) {
      var p = SES[i].split(':'), st = (+p[0]) * 60 + (+p[1]);
      for (var off = -1440; off <= 0; off += 1440) { /* sessão de ontem que passa da meia-noite */
        var s0 = st + off, e0 = s0 + DUR;
        if (n.min >= s0 && n.min < e0) {
          var day = off ? new Date(Date.now() - 3 * 3600 * 1000 - 86400000).toISOString().slice(0, 10) : n.day;
          return { live: true, start: hm(st), end: hm(st + DUR), left: Math.ceil(e0 - n.min), key: day + '_' + SES[i] };
        }
      }
      var until = st - n.min; if (until <= 0) until += 1440;
      if (!best || until < best.until) best = { until: until, start: hm(st) };
    }
    return { live: false, next: best.start, until: Math.ceil(best.until) };
  }
  function fmtUntil(m) { var h = Math.floor(m / 60), r = m % 60; return h ? h + 'h' + (r ? pad(r) : '') : r + ' min'; }
  function stGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function stSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = '' +
    '.tm-live{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-radius:10px;padding:10px 14px;font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;font-size:14px;line-height:1.35}' +
    '.tm-live.on{background:rgba(255,59,92,.12);border:1px solid rgba(255,59,92,.6);color:#ffd6dd}' +
    '.tm-live.off{background:#0a2529;border:1px solid #164a51;color:#86b2b6}' +
    '.tm-live b{color:#fff}' +
    '.tm-live > span:not(.tm-dot){flex:1 1 180px;min-width:0}' +
    '.tm-dot{width:10px;height:10px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 0 0 rgba(255,59,92,.7);animation:tmLive 1.6s infinite;flex:none}' +
    '.tm-live.off .tm-dot{background:#4b6b70;animation:none}' +
    '.tm-live a{margin-left:auto;color:#fff;background:#ff3b5c;border-radius:6px;padding:7px 12px;text-decoration:none;font-weight:600;font-size:13px}' +
    '.tm-pill{display:inline-flex;align-items:center;gap:6px;font:700 11px "IBM Plex Sans",sans-serif;letter-spacing:.06em;padding:5px 9px;border-radius:999px;white-space:nowrap}' +
    '.tm-pill.on{background:rgba(255,59,92,.18);color:#ff8fa3;border:1px solid rgba(255,59,92,.6)}' +
    '.tm-pill.off{background:#262a39;color:#a0a7ba;border:1px solid #3c4359}' +
    '.tm-pill .tm-dot{width:8px;height:8px}' +
    '.tm-modal{position:fixed;inset:0;z-index:80;background:rgba(2,10,12,.78);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.tm-modal[hidden]{display:none}' +
    '.tm-box{width:min(100%,420px);background:#0a2529;border:1px solid rgba(255,59,92,.7);border-radius:14px;padding:24px 20px 20px;text-align:center;display:flex;flex-direction:column;gap:12px;box-shadow:0 0 40px rgba(255,59,92,.25);font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;color:#dff6f7;animation:tmIn .35s ease-out}' +
    '.tm-box .tag{align-self:center;display:inline-flex;align-items:center;gap:8px;font:700 13px "Chakra Petch",sans-serif;letter-spacing:.14em;color:#ff8fa3}' +
    '.tm-box h2{margin:0;font:700 24px/1.2 "Chakra Petch",sans-serif;color:#fff;text-transform:none;letter-spacing:.02em}' +
    '.tm-box p{margin:0;color:#c3e3e6;font-size:15px;line-height:1.45}' +
    '.tm-box .go{display:block;background:#229ED9;color:#fff;text-decoration:none;border-radius:8px;padding:15px;font:700 16px "Chakra Petch",sans-serif;letter-spacing:.04em;min-height:48px}' +
    '.tm-box .no{background:none;border:0;color:#86b2b6;font:inherit;font-size:14px;cursor:pointer;padding:8px;min-height:40px}' +
    '.tm-box .hint{font-size:13px;color:#86b2b6}' +
    '@keyframes tmLive{0%{box-shadow:0 0 0 0 rgba(255,59,92,.7)}70%{box-shadow:0 0 0 8px rgba(255,59,92,0)}100%{box-shadow:0 0 0 0 rgba(255,59,92,0)}}' +
    '@keyframes tmIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.tm-dot,.tm-box{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function copyMsg() { try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(MSG).catch(function () {}); } catch (e) {} }

  /* pop-up */
  var modal = document.createElement('div');
  modal.className = 'tm-modal'; modal.hidden = true;
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'tm-live-t');
  function fillModal(s) {
    modal.innerHTML = '<div class="tm-box"><span class="tag"><span class="tm-dot"></span>AO VIVO AGORA</span>' +
      '<h2 id="tm-live-t">Estamos nas sessões!</h2>' +
      '<p>Os sinais estão sendo enviados agora no grupo, na sessão das <b>' + esc(s.start) + '</b> (até as ' + esc(s.end) + '). Deseja operar com a gente?</p>' +
      '<a class="go" id="tm-live-go" href="' + esc(LINK) + '" target="_blank" rel="noopener">Quero operar com vocês</a>' +
      '<p class="hint">A mensagem já vai copiada: no Telegram, é só colar e enviar.</p>' +
      '<button class="no" id="tm-live-no" type="button">Agora não</button></div>';
    document.getElementById('tm-live-go').addEventListener('click', function () { copyMsg(); setTimeout(close, 300); });
    document.getElementById('tm-live-no').addEventListener('click', close);
  }
  function close() { modal.hidden = true; }
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });

  function inBroker() { var br = document.getElementById('v-broker'); return !!(br && !br.hidden); }
  function inLogin() { var l = document.getElementById('v-login'); return !!(l && !l.hidden); }

  function render() {
    var s = status();
    /* faixa nas páginas que têm o espaço <div id="tm-live"> */
    var slot = document.getElementById('tm-live');
    if (slot) {
      slot.className = 'tm-live ' + (s.live ? 'on' : 'off');
      slot.innerHTML = s.live
        ? '<span class="tm-dot"></span><span><b>AO VIVO</b> · sessão das ' + s.start + ' acontecendo agora (até ' + s.end + ')</span><a href="' + esc(LINK) + '" target="_blank" rel="noopener" class="tm-live-cta">Operar agora</a>'
        : '<span class="tm-dot"></span><span>Próxima sessão às <b>' + s.next + '</b> · em ' + fmtUntil(s.until) + '</span>';
      var cta = slot.querySelector('.tm-live-cta'); if (cta) cta.addEventListener('click', copyMsg);
    }
    /* selo na corretora do simulador */
    var top = document.querySelector('#v-broker .qx-top');
    if (top) {
      var pill = document.getElementById('tm-pill');
      if (!pill) { pill = document.createElement('span'); pill.id = 'tm-pill'; var dep = document.getElementById('b-dep'); top.insertBefore(pill, dep || null); }
      pill.className = 'tm-pill ' + (s.live ? 'on' : 'off');
      pill.innerHTML = '<span class="tm-dot"></span>' + (s.live ? 'AO VIVO' : 'Próx. ' + s.next);
      pill.title = s.live ? 'Sessão das ' + s.start + ' acontecendo agora' : 'Próxima sessão às ' + s.next;
    }
    /* pop-up: uma vez por sessão, fora da corretora e fora da tela de login */
    if (s.live && modal.hidden && !inBroker() && !inLogin() && stGet('tm_live_seen') !== s.key) {
      stSet('tm_live_seen', s.key); fillModal(s); modal.hidden = false;
      try { document.getElementById('tm-live-go').focus(); } catch (e) {}
    }
  }
  function boot() { document.body.appendChild(modal); render(); setInterval(render, 20000); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.TMLive = { status: status, render: render };
})();
