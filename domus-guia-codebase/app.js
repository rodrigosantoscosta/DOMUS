(function () {
  'use strict';

  const SOURCES = window.DOMUS_SOURCES || {};
  const SCREENS = window.DOMUS_SCREENS_DATA || [];
  const COMPONENTS = window.DOMUS_COMPONENTS_DATA || [];
  const CORE = window.DOMUS_CORE_DATA || {};
  const FLOWS = window.DOMUS_FLOWS_DATA || [];
  const STACK = window.DOMUS_STACK_DATA || [];
  const BACKEND = window.DOMUS_BACKEND_DATA || {};
  const EXPLORER = window.DOMUS_EXPLORER_FILES || [];

  const state = {
    tab: 'xray',
    theme: 'light',
    xrayScreenId: 'shell',
    xraySubmode: { shell: 'autenticado', login: 'entrar', atendimentos: 'lista' },
    xrayHotspotId: 'shell-header',
    xrayEnabled: true,
    labComponentId: 'DomusHeader',
    labState: {
      btnVariant: 'primary',
      btnLoading: false,
      btnSuccess: false,
      btnDisabled: false,
      inputError: false,
      inputFocused: false,
      inputValue: 'maria.corretora',
      inputShowPass: false,
      toastTipo: 'sucesso',
      toastVisivel: true,
      bannerAtrasados: 1,
      bannerSemData: 2,
      bannerVisivel: true,
      navTab: 'Agendar',
      presetData: 'Hoje',
      presetHora: '14:00',
      webPickerTipo: 'date',
      webPickerDia: 29,
      webPickerHora: '14:00',
      confirmState: 'idle',
      confirmCount: 0,
      confirmVariant: 'danger',
      headerUser: 'Junior Corretor'
    },
    coreSubTab: 'core',
    flowId: FLOWS[0] ? FLOWS[0].id : '',
    flowStepIdx: 0,
    stackFilter: 'Todas',
    stackActiveId: null,
    backendPipeIdx: 0,
    backendModuloFilter: 'Todos',
    backendModelActive: 'Agendamento',
    explorerSelectedPath: 'mobile/App.tsx',
    explorerFilter: '',
    explorerOpenFolders: {
      mobile: true,
      'mobile/src': true,
      'mobile/src/screens': true,
      'mobile/src/components': true,
      backend: true,
      'backend/src': true
    },
    modalFile: null,
    modalFilter: ''
  };

  let confirmTimer = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightLine(raw) {
    let s = esc(raw);
    const trimmed = raw.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('#')) {
      return '<span class="tok-com">' + s + '</span>';
    }
    s = s.replace(/(&#39;[^&#]*&#39;|&quot;[^&]*&quot;)/g, '<span class="tok-str">$1</span>');
    s = s.replace(
      /\b(import|export|from|const|let|var|function|return|if|else|switch|case|default|async|await|try|catch|finally|throw|new|class|interface|type|extends|implements|model|enum|true|false|null|undefined|void|break)\b/g,
      '<span class="tok-kw">$1</span>'
    );
    s = s.replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');
    return s;
  }

  function renderCodeBlock(code) {
    const lines = String(code || '').split(/\r?\n/);
    return '<pre class="code-block">' + lines.map(highlightLine).join('\n') + '</pre>';
  }

  function getTechName(techId) {
    const found = STACK.find((t) => t.id === techId);
    return found ? found.nome : techId;
  }

  function sourceExists(filePath) {
    return !!SOURCES[filePath];
  }

  function renderFileBtn(filePath, label) {
    if (!sourceExists(filePath)) return '';
    return (
      '<button type="button" class="btn-mono btn-mono-sm" data-open-file="' +
      esc(filePath) +
      '">' +
      esc(label || 'Ver codigo completo') +
      '</button>'
    );
  }

  function hsAttrs(id, num) {
    const active = state.xrayHotspotId === id ? ' hotspot-selected' : '';
    return (
      'data-hotspot="' +
      esc(id) +
      '" class="hs-target' +
      active +
      '"'
    );
  }

  function hsBadge(num) {
    return '<span class="hotspot-badge">' + num + '</span>';
  }

  /* ==========================================================================
     RENDERIZADORES VISUAIS DAS 5 TELAS + APP SHELL (HTML/CSS FIEL)
     ========================================================================== */
  function renderPhoneMockup(screen) {
    const sub = state.xraySubmode[screen.id] || (screen.submodos[0] ? screen.submodos[0].id : '');
    let inner = '';

    if (screen.id === 'shell') {
      if (sub === 'boot') {
        inner =
          '<div class="domus-screen-pad" style="min-height:560px;align-items:center;justify-content:center;text-align:center;">' +
          '<div class="domus-logo-box" style="width:48px;height:48px;font-size:20px;">D</div>' +
          '<div style="font-size:13px;font-weight:600;color:#475569;">Verificando sessao...</div>' +
          '<div style="font-size:11px;color:#64748b;">domusApi.inicializar() + obterUsuarioLogado()</div>' +
          '</div>';
      } else {
        inner =
          '<div ' + hsAttrs('shell-header', 1) + '>' + hsBadge(1) +
            '<div class="domus-header-sim">' +
              '<div class="domus-brand-group">' +
                '<div class="domus-logo-box">D</div>' +
                '<div><div class="domus-header-title">DOMUS</div><div class="domus-header-user">Junior Corretor</div></div>' +
              '</div>' +
              '<div class="domus-logout-pill">Sair</div>' +
            '</div>' +
          '</div>' +
          '<div ' + hsAttrs('shell-toast', 5) + '>' + hsBadge(5) +
            '<div class="domus-toast-sim domus-toast-sucesso">' +
              '<span>[OK] Login realizado com sucesso</span><span>x</span>' +
            '</div>' +
          '</div>' +
          '<div ' + hsAttrs('shell-error-banner', 2) + '>' + hsBadge(2) +
            '<div class="domus-api-banner">' +
              '<span>Erro de conexao (exibido quando erro != null)</span>' +
              '<span class="domus-api-retry">Tentar novamente</span>' +
            '</div>' +
          '</div>' +
          '<div style="padding:12px;flex:1;" ' + hsAttrs('shell-content', 3) + '>' + hsBadge(3) +
            '<div class="domus-card">' +
              '<div class="domus-card-title-row"><span class="domus-icon-pill">4</span>Slot Dinamico (telaAtiva via useMemo)</div>' +
              '<p style="font-size:12px;color:#475569;margin:0 0 8px;">Alterna entre ClientesScreen, ImoveisScreen, AgendarScreen e AtendimentosScreen conforme abaAtiva.</p>' +
              '<div class="domus-chips-wrap">' +
                '<span class="domus-chip-sim selected">Clientes</span>' +
                '<span class="domus-chip-sim">Imoveis</span>' +
                '<span class="domus-chip-sim">Agendar</span>' +
                '<span class="domus-chip-sim">Atendimentos</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div ' + hsAttrs('shell-navbar', 4) + '>' + hsBadge(4) +
            '<div class="domus-navbar-sim">' +
              '<div class="domus-nav-item"><span>[Cal]</span><span>Agendar</span></div>' +
              '<div class="domus-nav-item"><span>[Imv]</span><span>Imoveis</span></div>' +
              '<div class="domus-nav-item"><span>[Atd]</span><span>Atendimentos</span></div>' +
              '<div class="domus-nav-item active"><span>[Cli]</span><span>Clientes</span></div>' +
            '</div>' +
          '</div>';
      }
    } else if (screen.id === 'login') {
      const isCad = sub === 'cadastro';
      inner =
        '<div class="domus-screen-pad">' +
          '<div style="text-align:center;padding:8px 0;" ' + hsAttrs('login-brand', 1) + '>' + hsBadge(1) +
            '<div class="domus-logo-box" style="width:52px;height:52px;margin:0 auto 8px;font-size:22px;">D</div>' +
            '<div style="font-size:22px;font-weight:800;color:#0f172a;">DOMUS</div>' +
            '<div style="font-size:11px;color:#475569;">Gestao de Clientes, Imoveis e Atendimentos</div>' +
          '</div>' +
          '<div class="domus-card">' +
            '<div class="domus-segmented" ' + hsAttrs('login-segmented', 2) + '>' + hsBadge(2) +
              '<div class="domus-seg-btn ' + (!isCad ? 'active' : '') + '">Entrar</div>' +
              '<div class="domus-seg-btn ' + (isCad ? 'active' : '') + '">Criar Conta</div>' +
            '</div>' +
            '<div class="domus-error-box" ' + hsAttrs('login-error', 3) + '>' + hsBadge(3) +
              '[ALERTA] Exemplo de caixa de erro inline (erroLocal)' +
            '</div>' +
            '<div ' + hsAttrs('login-inputs', 4) + '>' + hsBadge(4) +
              (isCad
                ? '<span class="domus-label">Nome Completo</span><div class="domus-input-sim"><span>Maria Silva</span></div>' +
                  '<span class="domus-label">Login</span><div class="domus-input-sim"><span>maria.corretora</span></div>' +
                  '<span class="domus-label">E-mail</span><div class="domus-input-sim"><span>maria@domus.com</span></div>' +
                  '<span class="domus-label">CPF (opcional)</span><div class="domus-input-sim"><span>000.000.000-00</span></div>' +
                  '<span class="domus-label">Senha</span><div class="domus-input-sim"><span>******</span><span style="font-size:10px;color:#475569;">[Olho]</span></div>' +
                  '<span class="domus-label">Confirmar Senha</span><div class="domus-input-sim"><span>******</span></div>'
                : '<span class="domus-label">Usuario ou E-mail</span><div class="domus-input-sim"><span>junior.corretor</span></div>' +
                  '<span class="domus-label">Senha</span><div class="domus-input-sim focused"><span>******</span><span style="font-size:10px;color:#ea580c;">[Olho]</span></div>') +
            '</div>' +
            '<div ' + hsAttrs('login-submit', 5) + '>' + hsBadge(5) +
              '<div class="domus-btn-sim domus-btn-primary">' + (isCad ? 'Criar Conta e Entrar' : 'Entrar') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (screen.id === 'clientes') {
      inner =
        '<div class="domus-screen-pad">' +
          '<div class="domus-card">' +
            '<div class="domus-card-title-row"><span class="domus-icon-pill">+</span>Cadastro de Cliente</div>' +
            '<div ' + hsAttrs('clientes-form', 1) + '>' + hsBadge(1) +
              '<span class="domus-label">nome Completo</span><div class="domus-input-sim"><span>Ana Carolina Souza</span></div>' +
              '<span class="domus-label">CPF</span><div class="domus-input-sim"><span>123.456.789-00</span></div>' +
              '<span class="domus-label">Telefone</span><div class="domus-input-sim"><span>(83) 99999-1234</span></div>' +
              '<span class="domus-label">Observacoes</span><div class="domus-input-sim"><span class="domus-input-placeholder">Preferencias, bairros...</span></div>' +
            '</div>' +
            '<div ' + hsAttrs('clientes-canais', 2) + '>' + hsBadge(2) +
              '<span class="domus-label">Canal Principal de Contato</span>' +
              '<div class="domus-chips-wrap">' +
                '<span class="domus-chip-sim selected">WhatsApp</span>' +
                '<span class="domus-chip-sim">Telefone</span>' +
                '<span class="domus-chip-sim">Rede Social</span>' +
                '<span class="domus-chip-sim">E-mail</span>' +
              '</div>' +
            '</div>' +
            '<div ' + hsAttrs('clientes-interesses', 3) + '>' + hsBadge(3) +
              '<span class="domus-label">Imoveis de Interesse (N:N)</span>' +
              '<div class="domus-input-sim" style="border-color:#ea580c;background:#fff7ed;">' +
                '<span>[x] APARTAMENTO - Manaira (R$ 480.000,00)</span>' +
              '</div>' +
            '</div>' +
            '<div ' + hsAttrs('clientes-submit', 4) + '>' + hsBadge(4) +
              '<div class="domus-btn-sim domus-btn-primary">Cadastrar</div>' +
            '</div>' +
          '</div>' +
          '<div ' + hsAttrs('clientes-list', 5) + '>' + hsBadge(5) +
            '<div style="font-size:13px;font-weight:700;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Clientes Cadastrados</span><span style="color:#ea580c;">2 clientes</span></div>' +
            '<div class="domus-input-sim"><span class="domus-input-placeholder">Buscar por nome, telefone ou CPF...</span></div>' +
            '<div class="domus-list-item">' +
              '<div style="font-weight:700;font-size:13px;">AC - Ana Carolina Souza</div>' +
              '<div style="font-size:11px;color:#475569;margin:3px 0;">WHATSAPP | (83) 99999-1234 | 1 imovel de interesse</div>' +
              '<div class="domus-chip-sim selected" style="text-align:center;">Agendar Visita / Retorno</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (screen.id === 'imoveis') {
      inner =
        '<div class="domus-screen-pad">' +
          '<div class="domus-card">' +
            '<div class="domus-card-title-row"><span class="domus-icon-pill">H</span>Cadastro de Imovel</div>' +
            '<div ' + hsAttrs('imoveis-form', 1) + '>' + hsBadge(1) +
              '<span class="domus-label">Numero de Inscricao</span><div class="domus-input-sim"><span>JP-MAN-2026-01</span></div>' +
              '<span class="domus-label">Endereco *</span><div class="domus-input-sim"><span>Av. Joao Mauricio, 1200</span></div>' +
              '<span class="domus-label">Valor</span><div class="domus-input-sim"><span>R$ 650.000,00</span></div>' +
              '<span class="domus-label">Area / Comodos / Banheiros</span><div class="domus-input-sim"><span>120 m2 | 3 com. | 2 ban.</span></div>' +
            '</div>' +
            '<div ' + hsAttrs('imoveis-chips', 2) + '>' + hsBadge(2) +
              '<span class="domus-label">Tipo / Finalidade / Status (OpcaoChip&lt;T&gt;)</span>' +
              '<div class="domus-chips-wrap">' +
                '<span class="domus-chip-sim selected">Apartamento</span>' +
                '<span class="domus-chip-sim">Casa</span>' +
                '<span class="domus-chip-sim selected">Venda</span>' +
                '<span class="domus-chip-sim selected">Disponivel</span>' +
              '</div>' +
            '</div>' +
            '<div ' + hsAttrs('imoveis-proprietario', 3) + '>' + hsBadge(3) +
              '<span class="domus-label">Proprietario</span>' +
              '<div class="domus-input-sim" style="border-color:#ea580c;background:#fff7ed;"><span>[x] Carlos Mendes (Proprietario)</span></div>' +
            '</div>' +
            '<div class="domus-btn-sim domus-btn-primary">Cadastrar</div>' +
          '</div>' +
          '<div ' + hsAttrs('imoveis-list', 4) + '>' + hsBadge(4) +
            '<div style="font-size:13px;font-weight:700;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Imoveis Cadastrados</span><span style="color:#ea580c;">3 imoveis</span></div>' +
            '<div class="domus-list-item">' +
              '<div style="font-weight:700;font-size:13px;">APARTAMENTO - Manaira</div>' +
              '<div style="font-size:11px;color:#16a34a;font-weight:700;">Disponivel | R$ 650.000,00</div>' +
              '<div class="domus-chip-sim selected" style="text-align:center;margin-top:6px;">Agendar Visita</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (screen.id === 'agendar') {
      inner =
        '<div class="domus-screen-pad">' +
          '<div class="domus-card" ' + hsAttrs('agendar-tipo', 1) + '>' + hsBadge(1) +
            '<span class="domus-label">Tipo de Compromisso</span>' +
            '<div class="domus-chips-wrap">' +
              '<span class="domus-chip-sim selected">Visita (RN08)</span>' +
              '<span class="domus-chip-sim">Retorno</span>' +
              '<span class="domus-chip-sim">Atendimento</span>' +
            '</div>' +
            '<div style="font-size:11px;color:#475569;">Titulo auto: Visita ao imovel (APARTAMENTO - Manaira)</div>' +
          '</div>' +
          '<div class="domus-card" ' + hsAttrs('agendar-cliente', 2) + '>' + hsBadge(2) +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<div><span class="domus-label">Cliente (RN10 - Obrigatorio)</span><strong style="font-size:12px;">Ana Carolina Souza</strong></div>' +
              '<span class="domus-chip-sim selected">Trocar</span>' +
            '</div>' +
          '</div>' +
          '<div class="domus-card" ' + hsAttrs('agendar-imovel', 3) + '>' + hsBadge(3) +
            '<span class="domus-label">Imovel (RN08 - Interesses no topo)</span>' +
            '<div class="domus-input-sim" style="border-color:#ea580c;background:#fff7ed;">' +
              '<span>Av. Joao Mauricio, 1200</span><span style="font-size:10px;color:#c2410c;font-weight:700;">[INTERESSE]</span>' +
            '</div>' +
          '</div>' +
          '<div class="domus-card" ' + hsAttrs('agendar-datetime', 4) + '>' + hsBadge(4) +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<div><span class="domus-label">Data</span><div class="domus-input-sim"><span>30/11/2026</span><span>[Cal]</span></div></div>' +
              '<div><span class="domus-label">Hora:</span><div class="domus-input-sim"><span>14:00</span><span>[Rel]</span></div></div>' +
            '</div>' +
            '<div class="domus-chips-wrap" style="margin-bottom:0;">' +
              '<span class="domus-chip-sim">Hoje</span><span class="domus-chip-sim selected">Amanha</span><span class="domus-chip-sim">+3 dias</span><span class="domus-chip-sim selected">14:00</span>' +
            '</div>' +
          '</div>' +
          '<div class="domus-card" ' + hsAttrs('agendar-google', 5) + '>' + hsBadge(5) +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;">' +
              '<span>Sincronizar Google Calendar (RN16)</span>' +
              '<span class="domus-chip-sim selected">ON</span>' +
            '</div>' +
          '</div>' +
          '<div ' + hsAttrs('agendar-submit', 6) + '>' + hsBadge(6) +
            '<div class="domus-btn-sim domus-btn-primary">Agendar</div>' +
          '</div>' +
        '</div>';
    } else if (screen.id === 'atendimentos') {
      const isSheet = sub === 'sheet';
      inner =
        '<div class="domus-screen-pad">' +
          '<div class="domus-aviso-banner" ' + hsAttrs('atendimentos-banner', 1) + '>' + hsBadge(1) +
            '<div style="font-size:12px;font-weight:700;">Avisos e Lembretes</div>' +
            '<div style="font-size:11px;">Voce tem agendamentos proximo do dias marcados</div>' +
            '<div class="domus-chips-wrap" style="margin:6px 0 0;">' +
              '<span class="domus-chip-sim selected">2 Proximos</span><span class="domus-chip-sim">1 Atrasado</span>' +
            '</div>' +
          '</div>' +
          '<div class="domus-metrics-row" ' + hsAttrs('atendimentos-metricas', 2) + '>' + hsBadge(2) +
            '<div class="domus-metric-card"><div class="domus-metric-val">8</div><div class="domus-metric-lbl">Total</div></div>' +
            '<div class="domus-metric-card"><div class="domus-metric-val">5</div><div class="domus-metric-lbl">Pendentes</div></div>' +
            '<div class="domus-metric-card"><div class="domus-metric-val">1</div><div class="domus-metric-lbl">Sem Data</div></div>' +
          '</div>' +
          '<div ' + hsAttrs('atendimentos-filtros', 3) + '>' + hsBadge(3) +
            '<div class="domus-chips-wrap">' +
              '<span class="domus-chip-sim selected">Todos</span><span class="domus-chip-sim">Por Cliente</span><span class="domus-chip-sim">Por Imovel</span><span class="domus-chip-sim">Sem Data</span>' +
            '</div>' +
            '<div class="domus-input-sim"><span class="domus-input-placeholder">Buscar por compromisso, cliente ou imovel...</span></div>' +
          '</div>' +
          (!isSheet
            ? '<div ' + hsAttrs('atendimentos-list', 4) + '>' + hsBadge(4) +
                '<div class="domus-list-item">' +
                  '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;"><span>Visita ao imovel (Manaira)</span><span style="color:#ea580c;">VISITA</span></div>' +
                  '<div style="font-size:11px;color:#475569;margin:4px 0;">Ana Carolina Souza | 30/11/2026 as 14:00 | PENDENTE</div>' +
                  '<div class="domus-chip-sim selected" style="text-align:center;">Visualizar Detalhes</div>' +
                '</div>' +
              '</div>'
            : '<div ' + hsAttrs('atendimentos-list', 4) + ' style="opacity:0.45;">' + hsBadge(4) +
                '<div class="domus-list-item"><div style="font-size:12px;font-weight:700;">Lista de fundo sob o Modal</div></div>' +
              '</div>' +
              '<div class="domus-sheet-sim" ' + hsAttrs('atendimentos-sheet', 5) + '>' + hsBadge(5) +
                '<div class="domus-sheet-handle"></div>' +
                '<div style="font-size:14px;font-weight:700;margin-bottom:4px;">Visita ao imovel (Manaira)</div>' +
                '<div style="font-size:11px;color:#475569;margin-bottom:10px;">VISITA | Status: PENDENTE | Gesture.Pan()</div>' +
                '<div style="display:flex;flex-direction:column;gap:6px;">' +
                  '<div class="domus-btn-sim domus-btn-secondary">Programar Retorno (RN09)</div>' +
                  '<div class="domus-btn-sim domus-btn-primary">Concluir Atendimento (RN12)</div>' +
                  '<div class="domus-btn-sim domus-btn-outline">Sincronizar Google Calendar</div>' +
                '</div>' +
              '</div>') +
        '</div>';
    }

    return (
      '<div class="phone-frame ' + (state.xrayEnabled ? 'xray-on' : '') + '">' +
        '<div class="phone-statusbar"><span>12:45</span><span>DOMUS // Expo</span><span>5G</span></div>' +
        '<div class="phone-viewport">' + inner + '</div>' +
      '</div>'
    );
  }

  function renderXrayTab() {
    const screen = SCREENS.find((s) => s.id === state.xrayScreenId) || SCREENS[0];
    const hotspots = screen.hotspots || [];
    let hs = hotspots.find((h) => h.id === state.xrayHotspotId) || hotspots[0];
    if (hs && hs.id !== state.xrayHotspotId) {
      state.xrayHotspotId = hs.id;
    }

    const screenButtons = SCREENS.map((s) => {
      const cls = s.id === screen.id ? 'selector-btn active' : 'selector-btn';
      return '<button type="button" class="' + cls + '" data-xray-screen="' + esc(s.id) + '">' + esc(s.titulo) + '</button>';
    }).join('');

    const subButtons = (screen.submodos || []).map((sm) => {
      const cur = state.xraySubmode[screen.id] || screen.submodos[0].id;
      const cls = cur === sm.id ? 'pill-mono pill-mono-btn pill-mono-solid' : 'pill-mono pill-mono-btn';
      return '<button type="button" class="' + cls + '" data-xray-submode="' + esc(sm.id) + '">' + esc(sm.label) + '</button>';
    }).join('');

    const hotspotButtons = hotspots.map((h) => {
      const cls = h.id === hs.id ? 'pill-mono pill-mono-btn pill-mono-solid' : 'pill-mono pill-mono-btn';
      return '<button type="button" class="' + cls + '" data-select-hotspot="' + esc(h.id) + '">[' + h.numero + '] ' + esc(h.nome) + '</button>';
    }).join('');

    const techBadges = (hs.tecnologias || []).map((tid) => {
      return '<button type="button" class="pill-mono pill-mono-btn" data-jump-stack="' + esc(tid) + '">' + esc(getTechName(tid)) + '</button>';
    }).join(' ');

    const regrasHtml = (hs.regrasDeNegocio && hs.regrasDeNegocio.length)
      ? '<div class="inspector-block"><h4>Regras de Negocio Associadas</h4><ul>' +
          hs.regrasDeNegocio.map((r) => '<li>' + esc(r) + '</li>').join('') +
        '</ul></div>'
      : '';

    return (
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Raio-X Interativo das Telas</h2>' +
          '<p class="section-desc">Clique em qualquer bloco destacado no celular para entender o que ele representa, o que foi usado e o codigo real associado.</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn-mono" id="btn-toggle-xray">' + (state.xrayEnabled ? 'Marcadores Raio-X: ON' : 'Marcadores Raio-X: OFF') + '</button>' +
          renderFileBtn(screen.arquivo, 'Abrir ' + screen.arquivo.split('/').pop()) +
        '</div>' +
      '</div>' +
      '<div class="selector-strip">' + screenButtons + '</div>' +
      '<div class="xray-layout">' +
        '<div class="xray-phone-col">' +
          '<div class="phone-toolbar">' +
            '<span class="mono-path">' + esc(screen.arquivo) + '</span>' +
            '<div style="display:flex;gap:6px;">' + subButtons + '</div>' +
          '</div>' +
          renderPhoneMockup(screen) +
        '</div>' +
        '<div>' +
          '<div class="card" style="margin-bottom:14px;">' +
            '<h3 class="card-title">' + esc(screen.titulo) + ' — ' + esc(screen.subtitulo) + '</h3>' +
            '<p class="card-sub" style="margin-bottom:10px;">' + esc(screen.resumo) + '</p>' +
            '<div class="inspector-tabs">' + hotspotButtons + '</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="file-ref-row">' +
              '<div>' +
                '<strong>[' + hs.numero + '] ' + esc(hs.nome) + '</strong>' +
                '<div class="mono-path">' + esc(hs.arquivo) + ' (linhas ' + esc(hs.linhas) + ')</div>' +
              '</div>' +
              renderFileBtn(hs.arquivo, 'Ver codigo completo') +
            '</div>' +
            '<div class="inspector-block"><h4>O que este componente representa</h4><p>' + esc(hs.oQueRepresenta) + '</p></div>' +
            '<div class="inspector-block"><h4>Como funciona por baixo dos panos</h4><p>' + esc(hs.comoFunciona) + '</p></div>' +
            '<div class="inspector-block"><h4>Props e Estados principais</h4><ul>' +
              (hs.propsEEstados || []).map((p) => '<li><span class="mono-path">' + esc(p) + '</span></li>').join('') +
            '</ul></div>' +
            regrasHtml +
            '<div class="inspector-block"><h4>O que foi usado (clique para abrir no glossario)</h4><div style="display:flex;flex-wrap:wrap;gap:6px;">' + techBadges + '</div></div>' +
            '<div class="inspector-block" style="margin-bottom:0;"><h4>Trecho real do codigo</h4>' + renderCodeBlock(hs.snippet) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     LABORATORIO INTERATIVO DOS 9 COMPONENTES UI
     ========================================================================== */
  function renderLabPreviewAndControls(comp) {
    const ls = state.labState;
    let controls = '';
    let preview = '';

    if (comp.id === 'DomusHeader') {
      controls =
        '<button type="button" class="btn-mono btn-mono-sm" data-lab-action="toggleHeaderUser">' +
          (ls.headerUser ? 'Ocultar usuarioNome' : 'Mostrar usuarioNome') +
        '</button>';
      preview =
        '<div class="domus-header-sim">' +
          '<div class="domus-brand-group">' +
            '<div class="domus-logo-box">D</div>' +
            '<div><div class="domus-header-title">DOMUS</div>' +
            (ls.headerUser ? '<div class="domus-header-user">' + esc(ls.headerUser) + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<div class="domus-logout-pill">Sair</div>' +
        '</div>';
    } else if (comp.id === 'DomusNavBar') {
      const tabs = ['Agendar', 'Imoveis', 'Atendimentos', 'Clientes'];
      controls = tabs.map((t) =>
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.navTab === t ? 'btn-mono-solid' : '') + '" data-lab-nav="' + t + '">' + t + '</button>'
      ).join('');
      preview =
        '<div class="domus-navbar-sim">' +
          tabs.map((t) =>
            '<div class="domus-nav-item ' + (ls.navTab === t ? 'active' : '') + '" style="cursor:pointer;" data-lab-nav="' + t + '">' +
              '<span>[' + t.slice(0, 3) + ']</span><span>' + t + '</span>' +
            '</div>'
          ).join('') +
        '</div>';
    } else if (comp.id === 'DomusButton') {
      controls = ['primary', 'secondary', 'danger', 'outline'].map((v) =>
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.btnVariant === v ? 'btn-mono-solid' : '') + '" data-lab-btn-var="' + v + '">' + v + '</button>'
      ).join('') +
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.btnLoading ? 'btn-mono-solid' : '') + '" data-lab-action="toggleBtnLoading">loading</button>' +
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.btnSuccess ? 'btn-mono-solid' : '') + '" data-lab-action="toggleBtnSuccess">success</button>' +
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.btnDisabled ? 'btn-mono-solid' : '') + '" data-lab-action="toggleBtnDisabled">disabled</button>';
      let cls = 'domus-btn-sim domus-btn-' + ls.btnVariant;
      let txt = 'Cadastrar';
      if (ls.btnSuccess) {
        cls = 'domus-btn-sim domus-btn-success';
        txt = '[OK] Cadastrado!';
      } else if (ls.btnLoading) {
        txt = 'Salvando... (ActivityIndicator)';
      }
      preview = '<div class="' + cls + '" style="' + (ls.btnDisabled || ls.btnLoading ? 'opacity:0.55;' : '') + '">' + txt + '</div>';
    } else if (comp.id === 'DomusInput') {
      controls =
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.inputFocused ? 'btn-mono-solid' : '') + '" data-lab-action="toggleInputFocus">Foco</button>' +
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.inputError ? 'btn-mono-solid' : '') + '" data-lab-action="toggleInputError">Erro inline</button>' +
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.inputShowPass ? 'btn-mono-solid' : '') + '" data-lab-action="toggleInputPass">rightElement (Olho)</button>';
      preview =
        '<div style="background:#fff;padding:12px;border-radius:12px;">' +
          '<span class="domus-label">Senha ou Usuario</span>' +
          '<div class="domus-input-sim ' + (ls.inputFocused ? 'focused' : '') + ' ' + (ls.inputError ? 'error' : '') + '">' +
            '<span>' + esc(ls.inputShowPass ? ls.inputValue : '********') + '</span>' +
            '<span style="font-size:11px;font-weight:700;color:#475569;">' + (ls.inputShowPass ? '[Ocultar]' : '[Mostrar]') + '</span>' +
          '</div>' +
          (ls.inputError
            ? '<div style="font-size:11px;color:#dc2626;font-weight:600;">A senha deve ter pelo menos 6 caracteres.</div>'
            : '<div style="font-size:11px;color:#94a3b8;">helperText: Use seu login ou e-mail cadastrado.</div>') +
        '</div>';
    } else if (comp.id === 'DomusToast') {
      controls = ['sucesso', 'erro', 'info'].map((t) =>
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.toastTipo === t ? 'btn-mono-solid' : '') + '" data-lab-toast="' + t + '">' + t + '</button>'
      ).join('') +
        '<button type="button" class="btn-mono btn-mono-sm" data-lab-action="showToast">Mostrar Toast</button>';
      const msgs = {
        sucesso: '[OK] Agendamento criado com sucesso!',
        erro: '[ERRO] Sessao expirada. Faca login novamente.',
        info: '[INFO] Sessao encerrada'
      };
      preview = ls.toastVisivel
        ? '<div class="domus-toast-sim domus-toast-' + ls.toastTipo + '">' +
            '<span>' + msgs[ls.toastTipo] + '</span>' +
            '<button type="button" data-lab-action="hideToast" style="background:transparent;border:none;color:#fff;font-weight:700;cursor:pointer;">X</button>' +
          '</div>'
        : '<div style="text-align:center;font-size:12px;color:#475569;padding:14px;">Toast dispensado. Clique em "Mostrar Toast".</div>';
    } else if (comp.id === 'AvisoBanner') {
      controls =
        '<button type="button" class="btn-mono btn-mono-sm" data-lab-action="toggleBanner">' + (ls.bannerVisivel ? 'Dispensar' : 'Mostrar Banner') + '</button>' +
        '<button type="button" class="btn-mono btn-mono-sm" data-lab-action="cycleAtrasados">Atrasados: ' + ls.bannerAtrasados + '</button>';
      preview = ls.bannerVisivel
        ? '<div class="domus-aviso-banner">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<strong>Avisos e Lembretes</strong>' +
              '<button type="button" data-lab-action="toggleBanner" style="background:transparent;border:none;font-weight:700;cursor:pointer;color:#92400e;">X</button>' +
            '</div>' +
            '<div style="font-size:12px;margin:2px 0 8px;">Voce tem agendamentos proximo do dias marcados</div>' +
            '<div class="domus-chips-wrap" style="margin:0;">' +
              '<span class="domus-chip-sim selected">3 Proximos</span>' +
              (ls.bannerAtrasados > 0 ? '<span class="domus-chip-sim" style="background:#fee2e2;border-color:#fecaca;color:#dc2626;">' + ls.bannerAtrasados + ' Atrasado</span>' : '') +
              '<span class="domus-chip-sim">' + ls.bannerSemData + ' Sem data</span>' +
            '</div>' +
          '</div>'
        : '<div style="text-align:center;font-size:12px;color:#475569;padding:14px;">Banner oculto (bannerVisivel = false).</div>';
    } else if (comp.id === 'DomusDateTimePresets') {
      const datas = ['Hoje', 'Amanha', '+3 dias', '+7 dias'];
      const horas = ['09:00', '10:00', '14:00', '15:00', '16:00', '17:00'];
      controls = '<span class="pill-mono">Data selecionada: ' + esc(ls.presetData) + ' | Hora: ' + esc(ls.presetHora) + '</span>';
      preview =
        '<div style="background:#fff;padding:12px;border-radius:12px;">' +
          '<span class="domus-label">Atalhos de data:</span>' +
          '<div class="domus-chips-wrap">' +
            datas.map((d) => '<button type="button" class="domus-chip-sim ' + (ls.presetData === d ? 'selected' : '') + '" data-lab-pdata="' + d + '">' + d + '</button>').join('') +
          '</div>' +
          '<span class="domus-label">Horarios rapidos:</span>' +
          '<div class="domus-chips-wrap" style="margin:0;">' +
            horas.map((h) => '<button type="button" class="domus-chip-sim ' + (ls.presetHora === h ? 'selected' : '') + '" data-lab-phora="' + h + '">' + h + '</button>').join('') +
          '</div>' +
        '</div>';
    } else if (comp.id === 'DomusWebPickerModal') {
      controls =
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.webPickerTipo === 'date' ? 'btn-mono-solid' : '') + '" data-lab-wp="date">Modo Date</button>' +
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.webPickerTipo === 'time' ? 'btn-mono-solid' : '') + '" data-lab-wp="time">Modo Time</button>';
      if (ls.webPickerTipo === 'date') {
        const days = [26, 27, 28, 29, 30, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        preview =
          '<div class="domus-card" style="max-width:320px;margin:0 auto;">' +
            '<div style="font-size:10px;font-weight:700;color:#ea580c;text-transform:uppercase;">Selecionar Data</div>' +
            '<div style="font-size:14px;font-weight:700;margin-bottom:8px;">Novembro de 2026</div>' +
            '<div class="web-cal-grid">' +
              ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((l) => '<div style="font-size:10px;color:#94a3b8;font-weight:700;">' + l + '</div>').join('') +
              days.map((d) => '<button type="button" class="web-cal-cell ' + (ls.webPickerDia === d ? 'selected' : '') + (d === 29 && ls.webPickerDia !== 29 ? ' today' : '') + '" data-lab-wpdia="' + d + '">' + d + '</button>').join('') +
            '</div>' +
          '</div>';
      } else {
        const slots = ['09:00', '10:00', '14:00', '14:30', '15:00', '16:00', '17:00', '18:00'];
        preview =
          '<div class="domus-card" style="max-width:320px;margin:0 auto;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
              '<div><div style="font-size:10px;font-weight:700;color:#ea580c;">HORARIO</div><strong>' + esc(ls.webPickerHora) + '</strong></div>' +
              '<div style="display:flex;gap:4px;">' +
                '<button type="button" class="btn-mono btn-mono-sm" data-lab-wphora-delta="-15">-15m</button>' +
                '<button type="button" class="btn-mono btn-mono-sm" data-lab-wphora-delta="15">+15m</button>' +
              '</div>' +
            '</div>' +
            '<div class="domus-chips-wrap" style="margin:0;">' +
              slots.map((s) => '<button type="button" class="domus-chip-sim ' + (ls.webPickerHora === s ? 'selected' : '') + '" data-lab-wphora="' + s + '">' + s + '</button>').join('') +
            '</div>' +
          '</div>';
      }
    } else if (comp.id === 'InlineConfirmButton') {
      controls = ['danger', 'warning', 'neutral'].map((v) =>
        '<button type="button" class="btn-mono btn-mono-sm ' + (ls.confirmVariant === v ? 'btn-mono-solid' : '') + '" data-lab-cvar="' + v + '">' + v + '</button>'
      ).join('') +
        '<span class="pill-mono">Confirmacoes disparadas: ' + ls.confirmCount + '</span>';
      let bg = '#dc2626';
      let fg = '#ffffff';
      let txt = 'Excluir registro';
      if (ls.confirmVariant === 'warning') bg = '#ef6c00';
      if (ls.confirmVariant === 'neutral') { bg = '#d9d9d9'; fg = '#1a1a1a'; }
      if (ls.confirmState === 'confirming') {
        bg = '#b71c1c';
        fg = '#ffffff';
        txt = '[!] Toque para confirmar (reseta em 3.5s)';
      }
      preview =
        '<button type="button" id="lab-inline-confirm-btn" style="width:100%;border:none;border-radius:8px;padding:12px;font-weight:700;cursor:pointer;background:' + bg + ';color:' + fg + ';">' +
          txt +
        '</button>';
    }

    return { controls, preview };
  }

  function renderLabTab() {
    const comp = COMPONENTS.find((c) => c.id === state.labComponentId) || COMPONENTS[0];
    const { controls, preview } = renderLabPreviewAndControls(comp);

    const sidebar = COMPONENTS.map((c) => {
      const cls = c.id === comp.id ? 'lab-nav-item active' : 'lab-nav-item';
      return '<button type="button" class="' + cls + '" data-lab-comp="' + esc(c.id) + '"><strong>' + esc(c.nome) + '</strong><small>' + esc(c.categoria) + '</small></button>';
    }).join('');

    return (
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Laboratorio Interativo de Componentes UI (9)</h2>' +
          '<p class="section-desc">Teste estados reais de cada componente em mobile/src/components/ e inspecione props, uso e codigo.</p>' +
        '</div>' +
        renderFileBtn(comp.arquivo, 'Ver ' + comp.nome + '.tsx completo') +
      '</div>' +
      '<div class="lab-layout">' +
        '<div class="lab-sidebar">' + sidebar + '</div>' +
        '<div>' +
          '<div class="card" style="margin-bottom:14px;">' +
            '<div class="file-ref-row">' +
              '<div><h3 class="card-title" style="margin:0;">' + esc(comp.nome) + '</h3><div class="mono-path">' + esc(comp.arquivo) + ' (linhas ' + esc(comp.linhas) + ')</div></div>' +
              '<span class="pill-mono">' + esc(comp.categoria) + '</span>' +
            '</div>' +
            '<p style="font-size:13px;margin:0 0 12px;">' + esc(comp.resumo) + '</p>' +
            '<div class="lab-controls">' + controls + '</div>' +
            '<div class="lab-stage">' + preview + '</div>' +
            '<div class="grid-2">' +
              '<div class="inspector-block"><h4>Por que existe</h4><p>' + esc(comp.porqueExiste) + '</p></div>' +
              '<div class="inspector-block"><h4>Onde e usado</h4><ul>' + comp.usadoEm.map((u) => '<li><span class="mono-path">' + esc(u) + '</span></li>').join('') + '</ul></div>' +
            '</div>' +
          '</div>' +
          '<div class="card" style="margin-bottom:14px;">' +
            '<h4 class="card-title">Props do Componente</h4>' +
            '<div class="table-wrap"><table class="data-table"><thead><tr><th>Prop</th><th>Tipo</th><th>Padrao</th><th>Papel</th></tr></thead><tbody>' +
              comp.props.map((p) => '<tr><td><span class="mono-path">' + esc(p.nome) + '</span></td><td><span class="mono-path">' + esc(p.tipo) + '</span></td><td><span class="mono-path">' + esc(p.padrao) + '</span></td><td>' + esc(p.papel) + '</td></tr>').join('') +
            '</tbody></table></div>' +
          '</div>' +
          '<div class="card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
              '<h4 class="card-title" style="margin:0;">Trecho Chave</h4>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + comp.tecnologias.map((t) => '<button type="button" class="pill-mono pill-mono-btn" data-jump-stack="' + esc(t) + '">' + esc(getTechName(t)) + '</button>').join('') + '</div>' +
            '</div>' +
            renderCodeBlock(comp.snippet) +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     CORE, UTILS, TOKENS & TESTES
     ========================================================================== */
  function renderCoreTab() {
    const subTabs = [
      { id: 'core', label: 'Camada Core & Context' },
      { id: 'tokens', label: 'Design Tokens & Paleta' },
      { id: 'utils', label: 'Utilitarios (5)' },
      { id: 'hooks', label: 'Hooks Utilizados (14)' },
      { id: 'tests', label: 'Testes, Mocks & Build' }
    ];

    const subBar = subTabs.map((t) =>
      '<button type="button" class="selector-btn ' + (state.coreSubTab === t.id ? 'active' : '') + '" data-core-sub="' + t.id + '">' + esc(t.label) + '</button>'
    ).join('');

    let body = '';
    if (state.coreSubTab === 'core') {
      body = '<div class="grid-2">' + (CORE.coreModules || []).map((m) =>
        '<div class="card">' +
          '<div class="file-ref-row">' +
            '<div><strong>' + esc(m.nome) + '</strong><div class="mono-path">' + esc(m.arquivo) + ' (' + esc(m.linhas) + ')</div></div>' +
            renderFileBtn(m.arquivo, 'Ver codigo') +
          '</div>' +
          '<p style="font-size:13px;margin:0 0 8px;">' + esc(m.papel) + '</p>' +
          '<div class="inspector-block"><h4>Tecnologias usadas</h4><div style="display:flex;flex-wrap:wrap;gap:4px;">' +
            m.oQueUsa.map((u) => '<span class="pill-mono">' + esc(u) + '</span>').join('') +
          '</div></div>' +
          '<div class="inspector-block"><h4>Detalhes importantes</h4><ul>' +
            m.detalhes.map((d) => '<li>' + esc(d) + '</li>').join('') +
          '</ul></div>' +
          renderCodeBlock(m.snippet) +
        '</div>'
      ).join('') + '</div>';
    } else if (state.coreSubTab === 'tokens') {
      body =
        '<div class="card" style="margin-bottom:16px;">' +
          '<div class="file-ref-row">' +
            '<div><strong>DOMUS_THEME (mobile/src/theme/tokens.ts)</strong><div class="mono-path">Amostra visual das cores reais isoladas do tema monocromatico</div></div>' +
            renderFileBtn('mobile/src/theme/tokens.ts', 'Ver tokens.ts') +
          '</div>' +
          '<div class="token-grid">' +
            (CORE.tokensPalette || []).map((tk) =>
              '<div class="token-card">' +
                '<div class="token-swatch" style="background:' + esc(tk.hex) + ';"></div>' +
                '<div class="token-meta"><strong>' + esc(tk.name) + '</strong><div class="mono-path">' + esc(tk.hex) + '</div><div style="color:var(--text-muted);">' + esc(tk.role) + '</div></div>' +
              '</div>'
            ).join('') +
          '</div>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div class="card"><h4 class="card-title">DOMUS_SPACING</h4><p class="card-sub">Escala de espacamento (px)</p><div class="mono-path">xs: 4 | sm: 8 | md: 12 | lg: 16 | xl: 20 | xxl: 24</div></div>' +
          '<div class="card"><h4 class="card-title">DOMUS_RADIUS</h4><p class="card-sub">Raios de borda padronizados</p><div class="mono-path">sm: 4 | md: 8 | lg: 12 | xl: 16 | pill: 999</div></div>' +
          '<div class="card"><h4 class="card-title">DOMUS_SHADOWS</h4><p class="card-sub">Elevacao iOS (shadow*) + Android (elevation)</p><div class="mono-path">sm (elev 1) | md (elev 3) | lg (elev 6)</div></div>' +
        '</div>';
    } else if (state.coreSubTab === 'utils') {
      body = '<div class="grid-2">' + (CORE.utils || []).map((u) =>
        '<div class="card">' +
          '<div class="file-ref-row">' +
            '<div><strong>' + esc(u.nome) + '</strong><div class="mono-path">' + esc(u.arquivo) + ' (' + esc(u.linhas) + ')</div></div>' +
            renderFileBtn(u.arquivo, 'Ver codigo') +
          '</div>' +
          '<p style="font-size:13px;margin:0 0 10px;">' + esc(u.resumo) + '</p>' +
          '<div class="table-wrap"><table class="data-table"><thead><tr><th>Funcao</th><th>Para que serve</th></tr></thead><tbody>' +
            u.funcoes.map((f) => '<tr><td><span class="mono-path">' + esc(f.nome) + '</span></td><td>' + esc(f.papel) + '</td></tr>').join('') +
          '</tbody></table></div>' +
        '</div>'
      ).join('') + '</div>';
    } else if (state.coreSubTab === 'hooks') {
      const hooks = CORE.hooks || [];
      body =
        '<div class="card" style="margin-bottom:16px;">' +
          '<h4 class="card-title">Todos os Hooks do Mobile (' + hooks.length + ')</h4>' +
          '<p class="card-sub" style="margin-bottom:0;">Mapeamento completo dos hooks nativos do React, hooks customizados do projeto (useDomus e safeHooks), Reanimated (UI thread) e Safe Area utilizados em mobile/App.tsx e mobile/src/.</p>' +
        '</div>' +
        '<div class="grid-2">' + hooks.map((hk) =>
          '<div class="card">' +
            '<div class="file-ref-row">' +
              '<div><strong>' + esc(hk.nome) + '</strong><div class="mono-path">' + esc(hk.origem) + '</div></div>' +
              '<span class="pill-mono">' + esc(hk.categoria) + '</span>' +
            '</div>' +
            '<p style="font-size:13px;margin:0 0 10px;">' + esc(hk.oQueFaz) + '</p>' +
            '<div class="inspector-block"><h4>Onde e usado</h4><div style="display:flex;flex-wrap:wrap;gap:4px;">' +
              hk.ondeUsa.map((loc) => '<span class="pill-mono">' + esc(loc) + '</span>').join('') +
            '</div></div>' +
            renderCodeBlock(hk.exemplo) +
          '</div>'
        ).join('') + '</div>';
    } else {
      const tb = CORE.testingAndBuild || {};
      body =
        '<div class="card" style="margin-bottom:16px;">' +
          '<div class="file-ref-row">' +
            '<div><strong>Estrategia Jest em Node (' + esc(tb.jestConfigArquivo) + ')</strong></div>' +
            renderFileBtn(tb.jestConfigArquivo, 'Ver jest.config.js') +
          '</div>' +
          '<p style="font-size:13px;margin:0;">' + esc(tb.jestResumo) + '</p>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="card"><h4 class="card-title">10 Mocks Nativos (mobile/src/__mocks__/)</h4><div class="table-wrap"><table class="data-table"><thead><tr><th>Arquivo</th><th>O que simula</th></tr></thead><tbody>' +
            (tb.mocks || []).map((mk) => '<tr><td><span class="mono-path">' + esc(mk.arquivo) + '</span></td><td>' + esc(mk.papel) + '</td></tr>').join('') +
          '</tbody></table></div></div>' +
          '<div class="card"><h4 class="card-title">10 Suites de Teste (mobile/src/__tests__/)</h4><div class="table-wrap"><table class="data-table"><thead><tr><th>Suite</th><th>Cobertura</th></tr></thead><tbody>' +
            (tb.suites || []).map((st) => '<tr><td><span class="mono-path">' + esc(st.arquivo) + '</span></td><td>' + esc(st.foco) + '</td></tr>').join('') +
          '</tbody></table></div></div>' +
        '</div>' +
        '<div class="card" style="margin-top:16px;"><h4 class="card-title">Configuracao de Build &amp; Empacotamento</h4><div class="grid-3">' +
          (tb.buildFiles || []).map((bf) =>
            '<div style="border:1px solid var(--border);border-radius:8px;padding:10px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><strong class="mono-path">' + esc(bf.arquivo) + '</strong>' + renderFileBtn(bf.arquivo, 'Ver') + '</div>' +
              '<p style="font-size:12px;color:var(--text-muted);margin:0;">' + esc(bf.papel) + '</p>' +
            '</div>'
          ).join('') +
        '</div></div>';
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">Core, Utilitarios, Design Tokens e Testes do Mobile</h2><p class="section-desc">Tudo que sustenta as 5 telas: estado global, cliente HTTP, persistencia, funcoes auxiliares e suite Jest.</p></div></div>' +
      '<div class="selector-strip">' + subBar + '</div>' +
      body
    );
  }

  /* ==========================================================================
     RASTREADOR DE FLUXOS PONTA-A-PONTA
     ========================================================================== */
  function renderFlowsTab() {
    const flow = FLOWS.find((f) => f.id === state.flowId) || FLOWS[0];
    const steps = flow ? flow.steps : [];
    const idx = Math.min(state.flowStepIdx, Math.max(0, steps.length - 1));
    const current = steps[idx] || {};

    const flowButtons = FLOWS.map((f) =>
      '<button type="button" class="selector-btn ' + (f.id === flow.id ? 'active' : '') + '" data-flow-id="' + esc(f.id) + '">' + esc(f.titulo) + '</button>'
    ).join('');

    return (
      '<div class="section-header">' +
        '<div><h2 class="section-title">Rastreador de Fluxos Ponta-a-Ponta</h2><p class="section-desc">Siga o caminho real de cada acao do usuario: Tela -> Contexto -> domusApi -> Backend NestJS -> Prisma SQLite.</p></div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn-mono" id="btn-flow-prev" ' + (idx <= 0 ? 'disabled' : '') + '>Anterior</button>' +
          '<button type="button" class="btn-mono btn-mono-solid" id="btn-flow-next" ' + (idx >= steps.length - 1 ? 'disabled' : '') + '>Proximo passo</button>' +
        '</div>' +
      '</div>' +
      '<div class="selector-strip">' + flowButtons + '</div>' +
      '<div class="grid-2">' +
        '<div class="card">' +
          '<h3 class="card-title">' + esc(flow.titulo) + '</h3>' +
          '<p class="card-sub">' + esc(flow.resumo) + '</p>' +
          '<div class="flow-steps">' +
            steps.map((s, i) =>
              '<div class="flow-step-card ' + (i === idx ? 'active' : '') + '" data-flow-step="' + i + '">' +
                '<div class="flow-step-num">' + (i + 1) + '</div>' +
                '<div><div style="font-size:13px;font-weight:700;">' + esc(s.camada) + '</div><div class="mono-path">' + esc(s.arquivo) + '</div></div>' +
                '<span class="pill-mono">' + (i === idx ? 'Ativo' : 'Ir') + '</span>' +
              '</div>'
            ).join('') +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="file-ref-row">' +
            '<div><strong>Passo ' + (idx + 1) + ' de ' + steps.length + ': ' + esc(current.camada) + '</strong><div class="mono-path">' + esc(current.arquivo) + '</div></div>' +
            renderFileBtn(current.arquivo, 'Ver arquivo') +
          '</div>' +
          '<div class="inspector-block"><h4>O que acontece nesta camada</h4><p style="font-size:14px;">' + esc(current.acao) + '</p></div>' +
          (SOURCES[current.arquivo]
            ? '<div class="inspector-block" style="margin-bottom:0;"><h4>Preview inicial do arquivo (' + SOURCES[current.arquivo].lines + ' linhas)</h4>' +
                renderCodeBlock(SOURCES[current.arquivo].content.split(/\r?\n/).slice(0, 24).join('\n')) +
              '</div>'
            : '') +
        '</div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     GUIA "O QUE FOI USADO E POR QUE"
     ========================================================================== */
  function renderStackTab() {
    const cats = ['Todas'].concat(Array.from(new Set(STACK.map((s) => s.categoria))));
    const catBtns = cats.map((c) =>
      '<button type="button" class="selector-btn ' + (state.stackFilter === c ? 'active' : '') + '" data-stack-cat="' + esc(c) + '">' + esc(c) + '</button>'
    ).join('');

    const filtered = state.stackFilter === 'Todas' ? STACK : STACK.filter((s) => s.categoria === state.stackFilter);

    return (
      '<div class="section-header"><div><h2 class="section-title">O que foi usado e por que (' + STACK.length + ' tecnologias e padroes)</h2><p class="section-desc">Glossario tecnico ligando cada biblioteca, hook ou padrao arquitetural aos arquivos reais do projeto.</p></div></div>' +
      '<div class="selector-strip">' + catBtns + '</div>' +
      '<div class="grid-3">' +
        filtered.map((item) => {
          const highlight = state.stackActiveId === item.id ? 'border-color:var(--border-strong);border-width:2px;' : '';
          return (
            '<div class="card" id="stack-card-' + esc(item.id) + '" style="' + highlight + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">' +
                '<h3 class="card-title" style="margin:0;">' + esc(item.nome) + '</h3>' +
                '<span class="pill-mono">' + esc(item.categoria) + '</span>' +
              '</div>' +
              '<div class="inspector-block"><h4>O que e</h4><p>' + esc(item.oQueE) + '</p></div>' +
              '<div class="inspector-block"><h4>Por que foi usado no DOMUS</h4><p>' + esc(item.porqueUsado) + '</p></div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                item.ondeVer.map((f) => renderFileBtn(f, f.split('/').pop())).join('') +
              '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  /* ==========================================================================
     BACKEND, PRISMA E INFRA (VISAO EXECUTIVA CONECTADA)
     ========================================================================== */
  function renderBackendTab() {
    const pipe = BACKEND.pipeline || [];
    const curPipe = pipe[state.backendPipeIdx] || pipe[0] || {};
    const endpoints = BACKEND.endpoints || [];
    const modulos = ['Todos'].concat(Array.from(new Set(endpoints.map((e) => e.modulo))));
    const filteredEps = state.backendModuloFilter === 'Todos'
      ? endpoints
      : endpoints.filter((e) => e.modulo === state.backendModuloFilter);

    const models = BACKEND.prismaModels || [];
    const curModel = models.find((m) => m.nome === state.backendModelActive) || models[0] || {};

    return (
      '<div class="section-header">' +
        '<div><h2 class="section-title">Backend NestJS, Prisma ORM &amp; Infra (Visao Executiva Conectada)</h2><p class="section-desc">Como o backend recebe as chamadas de domusApi.ts, aplica seguranca JWT/Roles e persiste no SQLite.</p></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          renderFileBtn('backend/src/main.ts', 'main.ts') +
          renderFileBtn('backend/src/app.module.ts', 'app.module.ts') +
          renderFileBtn('backend/prisma/schema.prisma', 'schema.prisma') +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
        '<h3 class="card-title">Pipeline de Requisicao NestJS (clique em uma etapa)</h3>' +
        '<div class="selector-strip" style="margin-top:10px;">' +
          pipe.map((p, i) => '<button type="button" class="selector-btn ' + (i === state.backendPipeIdx ? 'active' : '') + '" data-pipe-idx="' + i + '">' + esc(p.etapa) + '</button>').join('') +
        '</div>' +
        '<div class="file-ref-row" style="margin-bottom:0;">' +
          '<div><strong>' + esc(curPipe.etapa) + '</strong><p style="margin:4px 0 0;font-size:13px;">' + esc(curPipe.resumo) + '</p></div>' +
          renderFileBtn(curPipe.arquivo, 'Ver ' + (curPipe.arquivo || '').split('/').pop()) +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<h3 class="card-title" style="margin:0;">ERD Interativo Prisma ORM (5 Tabelas SQLite)</h3>' +
          renderFileBtn('backend/prisma/schema.prisma', 'Abrir schema.prisma') +
        '</div>' +
        '<div class="selector-strip">' +
          models.map((m) => '<button type="button" class="selector-btn ' + (m.nome === curModel.nome ? 'active' : '') + '" data-prisma-model="' + esc(m.nome) + '">' + esc(m.nome) + '</button>').join('') +
        '</div>' +
        '<div class="grid-2">' +
          '<div style="border:1px solid var(--border);border-radius:10px;padding:12px;">' +
            '<h4 style="margin:0 0 6px;">Tabela ' + esc(curModel.nome) + '</h4>' +
            '<p style="font-size:13px;color:var(--text-muted);margin:0 0 8px;">' + esc(curModel.papel) + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
              (curModel.campos || []).map((c) => '<span class="pill-mono mono-path">' + esc(c) + '</span>').join('') +
            '</div>' +
          '</div>' +
          '<div style="border:1px solid var(--border);border-radius:10px;padding:12px;">' +
            '<h4 style="margin:0 0 6px;">Relacionamentos</h4>' +
            '<ul style="margin:0;padding-left:18px;font-size:13px;">' +
              (curModel.relacoes || []).map((r) => '<li>' + esc(r) + '</li>').join('') +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
        '<h3 class="card-title">Mapa Completo de Endpoints vs Mobile (' + filteredEps.length + ' rotas)</h3>' +
        '<div class="selector-strip" style="margin-top:10px;">' +
          modulos.map((m) => '<button type="button" class="selector-btn ' + (state.backendModuloFilter === m ? 'active' : '') + '" data-ep-mod="' + esc(m) + '">' + esc(m) + '</button>').join('') +
        '</div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>Modulo</th><th>Metodo</th><th>Rota</th><th>Acesso / Guard</th><th>Metodo em domusApi.ts</th><th>Tela</th></tr></thead><tbody>' +
          filteredEps.map((e) =>
            '<tr><td>' + esc(e.modulo) + '</td><td><strong>' + esc(e.metodo) + '</strong></td><td><span class="mono-path">' + esc(e.rota) + '</span></td><td><span class="pill-mono">' + esc(e.acesso) + '</span></td><td><span class="mono-path">' + esc(e.mobileApi) + '</span></td><td>' + esc(e.tela) + '</td></tr>'
          ).join('') +
        '</tbody></table></div>' +
      '</div>' +

      '<div class="grid-3">' +
        (BACKEND.infra || []).map((inf) =>
          '<div class="card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;"><h4 class="card-title" style="margin:0;">' + esc(inf.nome) + '</h4>' + renderFileBtn(inf.arquivo, 'Ver') + '</div>' +
            '<p style="font-size:13px;color:var(--text-muted);margin:0;">' + esc(inf.resumo) + '</p>' +
          '</div>'
        ).join('') +
      '</div>'
    );
  }

  /* ==========================================================================
     EXPLORADOR DE ARQUIVOS (FILE EXPLORER)
     ========================================================================== */
  function buildExplorerTree(files) {
    const root = { name: '', path: '', folders: {}, files: [] };
    files.forEach((file) => {
      const parts = String(file.path || '').split('/');
      let cursor = root;
      for (let i = 0; i < parts.length - 1; i++) {
        const seg = parts[i];
        const folderPath = cursor.path ? cursor.path + '/' + seg : seg;
        if (!cursor.folders[seg]) {
          cursor.folders[seg] = { name: seg, path: folderPath, folders: {}, files: [] };
        }
        cursor = cursor.folders[seg];
      }
      cursor.files.push({ name: parts[parts.length - 1], data: file });
    });
    return root;
  }

  const EXPLORER_TREE = buildExplorerTree(EXPLORER);

  function collectAllFolderPaths(node, acc) {
    Object.keys(node.folders).forEach((key) => {
      const child = node.folders[key];
      acc.push(child.path);
      collectAllFolderPaths(child, acc);
    });
    return acc;
  }

  function openParentFolders(filePath) {
    const parts = String(filePath || '').split('/');
    let acc = '';
    for (let i = 0; i < parts.length - 1; i++) {
      acc = acc ? acc + '/' + parts[i] : parts[i];
      state.explorerOpenFolders[acc] = true;
    }
  }

  function getFilteredExplorerFiles() {
    const q = (state.explorerFilter || '').trim().toLowerCase();
    if (!q) return EXPLORER;
    return EXPLORER.filter((f) =>
      (f.path + ' ' + f.camada + ' ' + f.resumo).toLowerCase().includes(q)
    );
  }

  function renderExplorerNode(node, depth, forceOpen) {
    const folderNames = Object.keys(node.folders).sort((a, b) => a.localeCompare(b));
    const fileItems = node.files.slice().sort((a, b) => a.name.localeCompare(b.name));
    let html = '';

    folderNames.forEach((fname) => {
      const child = node.folders[fname];
      const isOpen = forceOpen || !!state.explorerOpenFolders[child.path];
      const padLeft = 8 + depth * 14;
      html +=
        '<button type="button" class="explorer-folder-btn" style="padding-left:' + padLeft + 'px;" data-exp-folder="' + esc(child.path) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
          '<span class="explorer-toggle-mark">' + (isOpen ? '[-]' : '[+]') + '</span>' +
          '<span class="explorer-folder-name">' + esc(child.name) + '/</span>' +
        '</button>';
      if (isOpen) {
        html += renderExplorerNode(child, depth + 1, forceOpen);
      }
    });

    fileItems.forEach((item) => {
      const f = item.data;
      const isSelected = state.explorerSelectedPath === f.path;
      const hasSource = sourceExists(f.path);
      const padLeft = 8 + depth * 14;
      html +=
        '<button type="button" class="explorer-file-btn ' + (isSelected ? 'active' : '') + '" style="padding-left:' + padLeft + 'px;" data-exp-file="' + esc(f.path) + '">' +
          '<span class="explorer-file-name">' + esc(item.name) + '</span>' +
          (hasSource ? '<span class="explorer-badge">codigo</span>' : '') +
        '</button>';
    });

    return html;
  }

  function renderExplorerTreeMarkup() {
    const q = (state.explorerFilter || '').trim();
    const filtered = getFilteredExplorerFiles();
    if (!filtered.length) {
      return '<div style="padding:14px;font-size:12px;color:var(--text-muted);">Nenhum arquivo encontrado para "' + esc(q) + '".</div>';
    }
    const tree = q ? buildExplorerTree(filtered) : EXPLORER_TREE;
    return renderExplorerNode(tree, 0, !!q);
  }

  function renderExplorerTab() {
    const selected = EXPLORER.find((f) => f.path === state.explorerSelectedPath) || EXPLORER[0];
    const filteredCount = getFilteredExplorerFiles().length;
    const src = selected ? SOURCES[selected.path] : null;
    const previewLines = src ? src.content.split(/\r?\n/).slice(0, 18).join('\n') : '';

    return (
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Explorador de Arquivos da Codebase</h2>' +
          '<p class="section-desc">Navegue pela arvore de pastas do DOMUS para entender o papel, responsabilidades e conexoes de cada arquivo.</p>' +
        '</div>' +
      '</div>' +
      '<div class="explorer-layout">' +
        '<aside class="card explorer-sidebar">' +
          '<div class="explorer-toolbar">' +
            '<input id="explorer-filter-input" type="search" class="explorer-filter-input" placeholder="Filtrar arquivo, pasta ou camada..." value="' + esc(state.explorerFilter) + '" autocomplete="off" />' +
            '<div class="explorer-actions-row">' +
              '<button id="btn-exp-expand-all" type="button" class="btn-mono btn-mono-sm">Expandir tudo</button>' +
              '<button id="btn-exp-collapse-all" type="button" class="btn-mono btn-mono-sm">Recolher tudo</button>' +
              '<span id="explorer-count" class="pill-mono">' + filteredCount + ' / ' + EXPLORER.length + ' arquivos</span>' +
            '</div>' +
          '</div>' +
          '<div id="explorer-tree-container" class="explorer-tree" role="tree" aria-label="Arvore de arquivos do projeto">' +
            renderExplorerTreeMarkup() +
          '</div>' +
        '</aside>' +
        '<section class="card explorer-detail">' +
          (selected
            ? '<div class="file-ref-row">' +
                '<div>' +
                  '<strong class="mono-path">' + esc(selected.path) + '</strong>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
                    '<span class="pill-mono">' + esc(selected.camada) + '</span>' +
                    (src ? '<span class="pill-mono">' + src.lines + ' linhas no bundle</span>' : '<span class="pill-mono">Referencia arquitetural</span>') +
                  '</div>' +
                '</div>' +
                (src ? renderFileBtn(selected.path, 'Ver codigo completo') : '') +
              '</div>' +
              '<div class="inspector-block"><h4>O que este arquivo faz</h4><p>' + esc(selected.resumo) + '</p></div>' +
              '<div class="inspector-block"><h4>Principais responsabilidades</h4><ul>' +
                (selected.responsabilidades || []).map((r) => '<li>' + esc(r) + '</li>').join('') +
              '</ul></div>' +
              '<div class="inspector-block"><h4>Conexoes e dependencias</h4><div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                (selected.conexoes || []).map((c) => '<span class="pill-mono">' + esc(c) + '</span>').join('') +
              '</div></div>' +
              (src
                ? '<div class="inspector-block" style="margin-bottom:0;"><h4>Preview do codigo (primeiras linhas)</h4>' + renderCodeBlock(previewLines) + '</div>'
                : '<div class="file-ref-row" style="margin-bottom:0;"><span style="font-size:12px;color:var(--text-muted);">Este arquivo e documentado como referencia arquitetural; o codigo-fonte completo nao esta embutido no bundle para manter o guia leve.</span></div>')
            : '<p>Selecione um arquivo na arvore ao lado.</p>') +
        '</section>' +
      '</div>'
    );
  }

  /* ==========================================================================
     BUSCA GLOBAL INSTANTANEA
     ========================================================================== */
  function buildSearchIndex() {
    const items = [];
    SCREENS.forEach((s) => {
      items.push({ title: s.titulo + ' (Tela)', meta: s.arquivo, tab: 'xray', screenId: s.id, hotspotId: s.hotspots[0].id, text: (s.titulo + ' ' + s.subtitulo + ' ' + s.resumo + ' ' + s.arquivo).toLowerCase() });
      s.hotspots.forEach((h) => {
        items.push({ title: h.nome + ' — ' + s.titulo, meta: h.arquivo + ' [' + h.componente + ']', tab: 'xray', screenId: s.id, hotspotId: h.id, text: (h.nome + ' ' + h.componente + ' ' + h.resumo + ' ' + h.oQueRepresenta + ' ' + h.arquivo).toLowerCase() });
      });
    });
    COMPONENTS.forEach((c) => {
      items.push({ title: c.nome + ' (Componente UI)', meta: c.arquivo, tab: 'lab', compId: c.id, text: (c.nome + ' ' + c.resumo + ' ' + c.arquivo + ' ' + c.oQueUsa.join(' ')).toLowerCase() });
    });
    (CORE.coreModules || []).forEach((m) => {
      items.push({ title: m.nome + ' (Core)', meta: m.arquivo, tab: 'core', coreSub: 'core', text: (m.nome + ' ' + m.papel + ' ' + m.arquivo).toLowerCase() });
    });
    (CORE.utils || []).forEach((u) => {
      items.push({ title: u.nome + ' (Util)', meta: u.arquivo, tab: 'core', coreSub: 'utils', text: (u.nome + ' ' + u.resumo + ' ' + u.funcoes.map((f) => f.nome).join(' ')).toLowerCase() });
    });
    (CORE.hooks || []).forEach((hk) => {
      items.push({ title: hk.nome + ' (Hook)', meta: hk.categoria + ' — ' + hk.origem, tab: 'core', coreSub: 'hooks', text: (hk.nome + ' ' + hk.categoria + ' ' + hk.origem + ' ' + hk.oQueFaz + ' ' + hk.ondeUsa.join(' ')).toLowerCase() });
    });
    STACK.forEach((t) => {
      items.push({ title: t.nome + ' (Stack)', meta: t.categoria, tab: 'stack', stackId: t.id, text: (t.nome + ' ' + t.oQueE + ' ' + t.porqueUsado).toLowerCase() });
    });
    (BACKEND.endpoints || []).forEach((ep) => {
      items.push({ title: ep.metodo + ' ' + ep.rota, meta: 'Backend -> ' + ep.mobileApi, tab: 'backend', text: (ep.modulo + ' ' + ep.metodo + ' ' + ep.rota + ' ' + ep.mobileApi + ' ' + ep.tela).toLowerCase() });
    });
    EXPLORER.forEach((f) => {
      items.push({ title: f.path.split('/').pop() + ' (Explorador)', meta: f.path + ' [' + f.camada + ']', tab: 'explorer', explorerPath: f.path, text: (f.path + ' ' + f.camada + ' ' + f.resumo + ' ' + (f.responsabilidades || []).join(' ')).toLowerCase() });
    });
    Object.keys(SOURCES).forEach((fp) => {
      items.push({ title: fp.split('/').pop() + ' (Arquivo completo)', meta: fp + ' (' + SOURCES[fp].lines + ' linhas)', openFile: fp, text: fp.toLowerCase() });
    });
    return items;
  }

  const SEARCH_INDEX = buildSearchIndex();

  function renderSearchResults(query) {
    const box = document.getElementById('global-search-results');
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const matches = SEARCH_INDEX.filter((it) => it.text.includes(q)).slice(0, 14);
    if (!matches.length) {
      box.innerHTML = '<div class="search-item"><span class="search-item-title">Nenhum resultado encontrado</span><span class="search-item-meta">Tente buscar por LoginScreen, DomusToast, RN08, FlashList ou /agendamentos</span></div>';
      box.classList.remove('hidden');
      return;
    }
    box.innerHTML = matches.map((m, idx) =>
      '<button type="button" class="search-item" data-search-idx="' + idx + '">' +
        '<span class="search-item-title">' + esc(m.title) + '</span>' +
        '<span class="search-item-meta">' + esc(m.meta) + '</span>' +
      '</button>'
    ).join('');
    box._matches = matches;
    box.classList.remove('hidden');
  }

  /* ==========================================================================
     MODAL DE CODIGO COMPLETO
     ========================================================================== */
  function openCodeModal(filePath) {
    const src = SOURCES[filePath];
    if (!src) return;
    state.modalFile = filePath;
    state.modalFilter = '';
    document.getElementById('code-modal-title').textContent = src.path;
    document.getElementById('code-modal-meta').textContent = src.lines + ' linhas | categoria: ' + src.category;
    document.getElementById('code-modal-filter').value = '';
    renderCodeModalBody();
    document.getElementById('code-modal').classList.remove('hidden');
  }

  function renderCodeModalBody() {
    const src = SOURCES[state.modalFile];
    if (!src) return;
    const filter = state.modalFilter.trim().toLowerCase();
    const lines = src.content.split(/\r?\n/);
    const html = lines.map((line, i) => {
      if (filter && !line.toLowerCase().includes(filter)) return '';
      return '<div class="code-line"><span class="code-ln">' + (i + 1) + '</span><span class="code-txt">' + highlightLine(line) + '</span></div>';
    }).join('');
    document.getElementById('code-modal-body').innerHTML = html || '<div style="padding:16px;color:#a1a1aa;">Nenhuma linha corresponde ao filtro.</div>';
  }

  function closeCodeModal() {
    document.getElementById('code-modal').classList.add('hidden');
  }

  /* ==========================================================================
     RENDER PRINCIPAL E EVENTOS
     ========================================================================== */
  function render() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn) themeBtn.textContent = state.theme === 'light' ? 'Tema: Claro' : 'Tema: Escuro';

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === state.tab);
    });

    const main = document.getElementById('app-main');
    if (state.tab === 'xray') main.innerHTML = renderXrayTab();
    else if (state.tab === 'lab') main.innerHTML = renderLabTab();
    else if (state.tab === 'core') main.innerHTML = renderCoreTab();
    else if (state.tab === 'flows') main.innerHTML = renderFlowsTab();
    else if (state.tab === 'stack') main.innerHTML = renderStackTab();
    else if (state.tab === 'backend') main.innerHTML = renderBackendTab();
    else if (state.tab === 'explorer') main.innerHTML = renderExplorerTab();
  }

  document.addEventListener('click', (e) => {
    const target = e.target;

    const navBtn = target.closest('[data-tab]');
    if (navBtn) {
      state.tab = navBtn.getAttribute('data-tab');
      render();
      return;
    }

    if (target.id === 'btn-theme-toggle') {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      render();
      return;
    }

    if (target.id === 'btn-toggle-xray') {
      state.xrayEnabled = !state.xrayEnabled;
      render();
      return;
    }

    const openFileBtn = target.closest('[data-open-file]');
    if (openFileBtn) {
      openCodeModal(openFileBtn.getAttribute('data-open-file'));
      return;
    }

    const xrayScreenBtn = target.closest('[data-xray-screen]');
    if (xrayScreenBtn) {
      const sid = xrayScreenBtn.getAttribute('data-xray-screen');
      state.xrayScreenId = sid;
      const sc = SCREENS.find((s) => s.id === sid);
      if (sc && sc.hotspots[0]) state.xrayHotspotId = sc.hotspots[0].id;
      render();
      return;
    }

    const xraySubBtn = target.closest('[data-xray-submode]');
    if (xraySubBtn) {
      state.xraySubmode[state.xrayScreenId] = xraySubBtn.getAttribute('data-xray-submode');
      render();
      return;
    }

    const hsBtn = target.closest('[data-select-hotspot]');
    if (hsBtn) {
      state.xrayHotspotId = hsBtn.getAttribute('data-select-hotspot');
      render();
      return;
    }

    const hsTarget = target.closest('[data-hotspot]');
    if (hsTarget && state.tab === 'xray') {
      state.xrayHotspotId = hsTarget.getAttribute('data-hotspot');
      render();
      return;
    }

    const jumpStack = target.closest('[data-jump-stack]');
    if (jumpStack) {
      state.tab = 'stack';
      state.stackFilter = 'Todas';
      state.stackActiveId = jumpStack.getAttribute('data-jump-stack');
      render();
      const el = document.getElementById('stack-card-' + state.stackActiveId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const labComp = target.closest('[data-lab-comp]');
    if (labComp) {
      state.labComponentId = labComp.getAttribute('data-lab-comp');
      render();
      return;
    }

    const labBtnVar = target.closest('[data-lab-btn-var]');
    if (labBtnVar) {
      state.labState.btnVariant = labBtnVar.getAttribute('data-lab-btn-var');
      render();
      return;
    }

    const labNav = target.closest('[data-lab-nav]');
    if (labNav) {
      state.labState.navTab = labNav.getAttribute('data-lab-nav');
      render();
      return;
    }

    const labToast = target.closest('[data-lab-toast]');
    if (labToast) {
      state.labState.toastTipo = labToast.getAttribute('data-lab-toast');
      state.labState.toastVisivel = true;
      render();
      return;
    }

    const labPdata = target.closest('[data-lab-pdata]');
    if (labPdata) {
      state.labState.presetData = labPdata.getAttribute('data-lab-pdata');
      render();
      return;
    }

    const labPhora = target.closest('[data-lab-phora]');
    if (labPhora) {
      state.labState.presetHora = labPhora.getAttribute('data-lab-phora');
      render();
      return;
    }

    const labWp = target.closest('[data-lab-wp]');
    if (labWp) {
      state.labState.webPickerTipo = labWp.getAttribute('data-lab-wp');
      render();
      return;
    }

    const labWpDia = target.closest('[data-lab-wpdia]');
    if (labWpDia) {
      state.labState.webPickerDia = Number(labWpDia.getAttribute('data-lab-wpdia'));
      render();
      return;
    }

    const labWpHora = target.closest('[data-lab-wphora]');
    if (labWpHora) {
      state.labState.webPickerHora = labWpHora.getAttribute('data-lab-wphora');
      render();
      return;
    }

    const labWpDelta = target.closest('[data-lab-wphora-delta]');
    if (labWpDelta) {
      const delta = Number(labWpDelta.getAttribute('data-lab-wphora-delta'));
      const parts = state.labState.webPickerHora.split(':').map(Number);
      let tot = (parts[0] * 60 + parts[1] + delta + 1440) % 1440;
      state.labState.webPickerHora = String(Math.floor(tot / 60)).padStart(2, '0') + ':' + String(tot % 60).padStart(2, '0');
      render();
      return;
    }

    const labCvar = target.closest('[data-lab-cvar]');
    if (labCvar) {
      state.labState.confirmVariant = labCvar.getAttribute('data-lab-cvar');
      render();
      return;
    }

    if (target.id === 'lab-inline-confirm-btn') {
      if (confirmTimer) { clearTimeout(confirmTimer); confirmTimer = null; }
      if (state.labState.confirmState === 'idle') {
        state.labState.confirmState = 'confirming';
        confirmTimer = setTimeout(() => {
          state.labState.confirmState = 'idle';
          render();
        }, 3500);
      } else {
        state.labState.confirmState = 'idle';
        state.labState.confirmCount += 1;
      }
      render();
      return;
    }

    const labAction = target.closest('[data-lab-action]');
    if (labAction) {
      const act = labAction.getAttribute('data-lab-action');
      const ls = state.labState;
      if (act === 'toggleHeaderUser') ls.headerUser = ls.headerUser ? '' : 'Junior Corretor';
      else if (act === 'toggleBtnLoading') ls.btnLoading = !ls.btnLoading;
      else if (act === 'toggleBtnSuccess') ls.btnSuccess = !ls.btnSuccess;
      else if (act === 'toggleBtnDisabled') ls.btnDisabled = !ls.btnDisabled;
      else if (act === 'toggleInputFocus') ls.inputFocused = !ls.inputFocused;
      else if (act === 'toggleInputError') ls.inputError = !ls.inputError;
      else if (act === 'toggleInputPass') ls.inputShowPass = !ls.inputShowPass;
      else if (act === 'showToast') ls.toastVisivel = true;
      else if (act === 'hideToast') ls.toastVisivel = false;
      else if (act === 'toggleBanner') ls.bannerVisivel = !ls.bannerVisivel;
      else if (act === 'cycleAtrasados') ls.bannerAtrasados = (ls.bannerAtrasados + 1) % 4;
      render();
      return;
    }

    const coreSub = target.closest('[data-core-sub]');
    if (coreSub) {
      state.coreSubTab = coreSub.getAttribute('data-core-sub');
      render();
      return;
    }

    const flowBtn = target.closest('[data-flow-id]');
    if (flowBtn) {
      state.flowId = flowBtn.getAttribute('data-flow-id');
      state.flowStepIdx = 0;
      render();
      return;
    }

    const flowStep = target.closest('[data-flow-step]');
    if (flowStep) {
      state.flowStepIdx = Number(flowStep.getAttribute('data-flow-step'));
      render();
      return;
    }

    if (target.id === 'btn-flow-prev' && state.flowStepIdx > 0) {
      state.flowStepIdx -= 1;
      render();
      return;
    }

    if (target.id === 'btn-flow-next') {
      const fl = FLOWS.find((f) => f.id === state.flowId) || FLOWS[0];
      if (fl && state.flowStepIdx < fl.steps.length - 1) {
        state.flowStepIdx += 1;
        render();
      }
      return;
    }

    const stackCat = target.closest('[data-stack-cat]');
    if (stackCat) {
      state.stackFilter = stackCat.getAttribute('data-stack-cat');
      render();
      return;
    }

    const pipeBtn = target.closest('[data-pipe-idx]');
    if (pipeBtn) {
      state.backendPipeIdx = Number(pipeBtn.getAttribute('data-pipe-idx'));
      render();
      return;
    }

    const prismaBtn = target.closest('[data-prisma-model]');
    if (prismaBtn) {
      state.backendModelActive = prismaBtn.getAttribute('data-prisma-model');
      render();
      return;
    }

    const epMod = target.closest('[data-ep-mod]');
    if (epMod) {
      state.backendModuloFilter = epMod.getAttribute('data-ep-mod');
      render();
      return;
    }

    const expFolder = target.closest('[data-exp-folder]');
    if (expFolder) {
      const fpath = expFolder.getAttribute('data-exp-folder');
      state.explorerOpenFolders[fpath] = !state.explorerOpenFolders[fpath];
      const container = document.getElementById('explorer-tree-container');
      if (container) container.innerHTML = renderExplorerTreeMarkup();
      return;
    }

    const expFile = target.closest('[data-exp-file]');
    if (expFile) {
      state.explorerSelectedPath = expFile.getAttribute('data-exp-file');
      render();
      return;
    }

    if (target.id === 'btn-exp-expand-all') {
      collectAllFolderPaths(EXPLORER_TREE, []).forEach((fp) => {
        state.explorerOpenFolders[fp] = true;
      });
      const container = document.getElementById('explorer-tree-container');
      if (container) container.innerHTML = renderExplorerTreeMarkup();
      return;
    }

    if (target.id === 'btn-exp-collapse-all') {
      state.explorerOpenFolders = {};
      const container = document.getElementById('explorer-tree-container');
      if (container) container.innerHTML = renderExplorerTreeMarkup();
      return;
    }

    const searchBtn = target.closest('[data-search-idx]');
    if (searchBtn) {
      const box = document.getElementById('global-search-results');
      const item = box._matches && box._matches[Number(searchBtn.getAttribute('data-search-idx'))];
      box.classList.add('hidden');
      if (!item) return;
      if (item.openFile) {
        openCodeModal(item.openFile);
        return;
      }
      state.tab = item.tab;
      if (item.screenId) state.xrayScreenId = item.screenId;
      if (item.hotspotId) state.xrayHotspotId = item.hotspotId;
      if (item.compId) state.labComponentId = item.compId;
      if (item.coreSub) state.coreSubTab = item.coreSub;
      if (item.stackId) { state.stackFilter = 'Todas'; state.stackActiveId = item.stackId; }
      if (item.explorerPath) {
        state.explorerSelectedPath = item.explorerPath;
        openParentFolders(item.explorerPath);
      }
      render();
      return;
    }

    if (target.id === 'code-modal-close' || target.id === 'code-modal-backdrop') {
      closeCodeModal();
      return;
    }

    if (target.id === 'code-modal-copy') {
      const src = SOURCES[state.modalFile];
      if (src && navigator.clipboard) {
        navigator.clipboard.writeText(src.content).catch(() => {});
      }
      target.textContent = 'Copiado!';
      setTimeout(() => { target.textContent = 'Copiar codigo'; }, 1500);
      return;
    }

    if (!target.closest('.search-wrap')) {
      document.getElementById('global-search-results').classList.add('hidden');
    }
  });

  document.getElementById('global-search-input').addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'explorer-filter-input') {
      state.explorerFilter = e.target.value;
      const container = document.getElementById('explorer-tree-container');
      const counter = document.getElementById('explorer-count');
      if (container) container.innerHTML = renderExplorerTreeMarkup();
      if (counter) counter.textContent = getFilteredExplorerFiles().length + ' / ' + EXPLORER.length + ' arquivos';
    }
  });

  document.getElementById('code-modal-filter').addEventListener('input', (e) => {
    state.modalFilter = e.target.value;
    renderCodeModalBody();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('global-search-input').focus();
    } else if (e.key === 'Escape') {
      closeCodeModal();
      document.getElementById('global-search-results').classList.add('hidden');
    }
  });

  render();
})();
