/* ===== Login da área de membros =====
   Para ativar o login de verdade, crie um projeto grátis em https://supabase.com
   e cole aqui a "Project URL" e a "anon public key" (Project Settings > API).
   Enquanto estiver vazio, o site roda em MODO TESTE: qualquer e-mail entra.  */
window.TM_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  SUPORTE_URL: 'https://t.me/SuporteTraderMagicoOficial_bot',
  /* sessões ao vivo (horário de Brasília). SESSAO_MIN = por quanto tempo depois do início o site mostra AO VIVO (não aparece para o lead) */
  SESSOES: ['08:30', '16:30', '23:30'],
  SESSAO_MIN: 120,
  /* mensagem que fica copiada quando o lead toca em "Quero operar com vocês" */
  MSG_OPERAR: 'Olá! Vi que a sessão está ao vivo e quero operar com vocês.',
  START_OPERAR: 'quero_operar',
  /* link de depósito da corretora (os leads já têm conta) usado nos pop-ups */
  DEPOSITO_URL: 'https://quotex.com/pt/trade?step=1',
  /* intervalo mínimo entre dois pop-ups, em minutos */
  POPUP_INTERVALO_MIN: 10
};

(function () {
  var C = window.TM_CONFIG;
  var TEST_KEY = 'tm_test_session';
  var client = null;
  function ready() { return !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY); }
  function sb() {
    if (!client && ready() && window.supabase) client = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
    return client;
  }
  function stGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function stSet(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  window.TMAuth = {
    isTestMode: function () { return !ready(); },
    /* devolve {email} se logado, ou null */
    session: async function () {
      if (!ready()) { var e = stGet(TEST_KEY); return e ? { email: e } : null; }
      var r = await sb().auth.getSession();
      var s = r && r.data && r.data.session;
      return s ? { email: s.user.email } : null;
    },
    signIn: async function (email, password) {
      if (!ready()) { stSet(TEST_KEY, email); return { ok: true }; }
      var r = await sb().auth.signInWithPassword({ email: email, password: password });
      if (r.error) return { ok: false, error: traduz(r.error.message) };
      return { ok: true };
    },
    resetPassword: async function (email) {
      if (!ready()) return { ok: true };
      var back = location.href.replace(/[#?].*$/, '');
      var r = await sb().auth.resetPasswordForEmail(email, { redirectTo: back });
      if (r.error) return { ok: false, error: traduz(r.error.message) };
      return { ok: true };
    },
    signOut: async function () {
      if (!ready()) { stSet(TEST_KEY, null); return; }
      await sb().auth.signOut();
    },
    /* usar nas páginas internas: manda para o login se não estiver logado */
    guard: async function (loginUrl) {
      var s = await this.session();
      if (!s) { location.replace(loginUrl); return null; }
      return s;
    }
  };
  function traduz(m) {
    m = String(m || '');
    if (/invalid login/i.test(m)) return 'E-mail ou senha incorretos.';
    if (/email not confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Espere um pouco e tente de novo.';
    return 'Não foi possível entrar agora. Tente de novo em instantes.';
  }
})();
