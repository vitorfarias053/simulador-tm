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
