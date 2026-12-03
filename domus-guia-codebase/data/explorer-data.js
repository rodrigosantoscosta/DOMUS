// ============================================================================
// DOMUS Explorador de Arquivos — Mapa arquitetural da codebase
// ============================================================================

window.DOMUS_EXPLORER_FILES = [
  // --------------------------------------------------------------------------
  // Mobile: Raiz e Configuracao
  // --------------------------------------------------------------------------
  {
    path: 'mobile/App.tsx',
    camada: 'Mobile Core',
    resumo: 'Raiz visual do aplicativo React Native. Envolve o app com GestureHandlerRootView, SafeAreaProvider e DomusProvider, gerenciando o roteamento entre splash, LoginScreen e o shell autenticado.',
    responsabilidades: [
      'Renderiza DomusAppContent consumindo useDomus() para decidir entre carregamento, LoginScreen ou abas principais',
      'Mantem estado de pre-selecao (clientePreSelecionadoId e imovelPreSelecionadoId) ao navegar de Clientes/Imoveis para Agendar',
      'Exibe DomusHeader no topo, banner nao-bloqueante de erro da API, DomusNavBar na base e DomusToast flutuante global'
    ],
    conexoes: ['DomusContext.tsx', 'DomusHeader.tsx', 'DomusNavBar.tsx', 'DomusToast.tsx', 'LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/index.ts',
    camada: 'Mobile Core',
    resumo: 'Ponto de entrada do Expo/Metro que registra o componente raiz App via registerRootComponent.',
    responsabilidades: [
      'Garante inicializacao uniforme tanto no Expo Go quanto em builds standalone nativas (APK/IPA) e Web'
    ],
    conexoes: ['mobile/App.tsx', 'expo']
  },
  {
    path: 'mobile/package.json',
    camada: 'Config & Build',
    resumo: 'Manifesto de dependencias, scripts Jest/TypeScript/Expo e overrides de seguranca do modulo mobile.',
    responsabilidades: [
      'Declara React 19, React Native 0.88, Expo SDK 58, Reanimated, Gesture Handler e FlashList 2.3.2',
      'Define scripts test, typecheck e start, alem de configuracoes de auditoria e resolucao transitiva'
    ],
    conexoes: ['mobile/jest.config.js', 'mobile/app.json']
  },
  {
    path: 'mobile/app.json',
    camada: 'Config & Build',
    resumo: 'Configuracao do Expo (nome DOMUS, slug, icones, splash, permissoes Android/iOS e plugins nativos).',
    responsabilidades: [
      'Define bundleIdentifier/package, esquema de cores da splash e configuracao de plataforma Web/Mobile',
      'Registra plugins como @react-native-community/datetimepicker e expo-font'
    ],
    conexoes: ['mobile/eas.json', 'mobile/index.ts']
  },
  {
    path: 'mobile/eas.json',
    camada: 'Config & Build',
    resumo: 'Perfis de build na nuvem do Expo Application Services (development, preview APK e production).',
    responsabilidades: [
      'Configura geracao de APK interno (perfil preview) para testes em aparelhos Android reais',
      'Define variaveis de ambiente e tipo de distribuicao por perfil'
    ],
    conexoes: ['mobile/app.json']
  },
  {
    path: 'mobile/jest.config.js',
    camada: 'Testes & Build',
    resumo: 'Configuracao do Jest com preset ts-jest em ambiente Node rapido e mapeamento de mocks nativos.',
    responsabilidades: [
      'Redireciona modulos nativos (react-native, reanimated, gesture-handler, flash-list, expo-haptics) para mobile/src/__mocks__/',
      'Permite rodar toda a suite de 10 arquivos de teste em segundos sem emulador Android/iOS'
    ],
    conexoes: ['mobile/src/__mocks__/*', 'mobile/src/__tests__/*']
  },

  // --------------------------------------------------------------------------
  // Mobile: Contexto, Servicos, Tema e Tipos
  // --------------------------------------------------------------------------
  {
    path: 'mobile/src/context/DomusContext.tsx',
    camada: 'Mobile Core',
    resumo: 'Estado global do aplicativo via React Context. Centraliza sessao JWT, carregamento inicial, listas de dominio, acoes REST e feedback global por toast.',
    responsabilidades: [
      'Expoe DomusProvider e o hook useDomus() com verificacao de contexto obrigatorio',
      'Gerencia usuario autenticado, clientes, imoveis, agendamentos, visaoGeral, avisos e estado apiOnline',
      'Sincroniza logout automatico quando domusApi dispara callback de sessao expirada (HTTP 401)',
      'Fornece mostrarToast / fecharToast e operacoes criarCliente, criarImovel, criarAgendamento, programarRetorno e concluirAgendamento'
    ],
    conexoes: ['domusApi.ts', 'storage.ts', 'domus.ts', 'mobile/App.tsx']
  },
  {
    path: 'mobile/src/services/domusApi.ts',
    camada: 'Mobile Servicos',
    resumo: 'Cliente HTTP baseado em fetch com AbortController, autenticacao Bearer JWT, descoberta automatica do IP LAN no Expo e mapeamento de endpoints REST.',
    responsabilidades: [
      'Resolve dinamicamente a URL da API via EXPO_PUBLIC_API_URL, storage local ou hostUri do expo-constants',
      'Anexa Authorization: Bearer <token> automaticamente e trata HTTP 401 limpando a sessao',
      'Contem helpers normalizarApiUrl, interpretarDataHora e funcoes tipadas para auth, clientes, imoveis, agendamentos e avisos'
    ],
    conexoes: ['storage.ts', 'domus.ts', 'DomusContext.tsx', 'backend/src/main.ts']
  },
  {
    path: 'mobile/src/services/storage.ts',
    camada: 'Mobile Servicos',
    resumo: 'Camada de persistencia local com fallback em memoria para token JWT, usuario serializado e URL customizada da API.',
    responsabilidades: [
      'Salva e recupera sessao entre reinicios usando AsyncStorage com fallback seguro em ambiente Node/Web',
      'Armazena token JWT e dados do usuario autenticado para restauracao automatica no boot'
    ],
    conexoes: ['DomusContext.tsx', 'domusApi.ts']
  },
  {
    path: 'mobile/src/theme/tokens.ts',
    camada: 'Mobile Tema',
    resumo: 'Fonte unica de verdade do Design System DOMUS (cores, espacamentos, raios de borda e sombras multiplataforma).',
    responsabilidades: [
      'Define DOMUS_THEME com paleta clara de alto contraste, acento laranja (#EA580C) e cores semanticas',
      'Padroniza DOMUS_SPACING, DOMUS_RADIUS e DOMUS_SHADOWS (iOS shadow* + Android elevation)'
    ],
    conexoes: ['Todos os componentes e telas em mobile/src/']
  },
  {
    path: 'mobile/src/types/domus.ts',
    camada: 'Mobile Tipos',
    resumo: 'Contratos TypeScript compartilhados das entidades e payloads do app (Usuario, Cliente, Imovel, Agendamento, VisaoGeral e Avisos).',
    responsabilidades: [
      'Define enums/unions de negocio: CanalContato, TipoImovel, FinalidadeImovel, TipoAgendamento, StatusAgendamento e AbaDomus',
      'Garante tipagem estrita entre domusApi.ts, DomusContext.tsx e todas as 5 telas'
    ],
    conexoes: ['domusApi.ts', 'DomusContext.tsx', 'mobile/src/screens/*']
  },

  // --------------------------------------------------------------------------
  // Mobile: Componentes UI (9)
  // --------------------------------------------------------------------------
  {
    path: 'mobile/src/components/DomusHeader.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Cabecalho fixo superior em linha unica com logotipo (fallback para Ionicons em caso de erro), nome do corretor autenticado e botao Sair.',
    responsabilidades: [
      'Usa useSafeState para controlar logoErro caso assets/logo.png falhe ao carregar',
      'Renderiza botao Sair com Pressable, feedback visual de toque e minHeight: 44'
    ],
    conexoes: ['safeHooks.ts', 'tokens.ts', 'mobile/App.tsx']
  },
  {
    path: 'mobile/src/components/DomusNavBar.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Barra de navegacao inferior com 4 abas (Clientes, Imoveis, Agendar, Atendimentos), indicador ativo superior e suporte a area segura.',
    responsabilidades: [
      'Dispara haptic de selecao (triggerSelectionHaptic) ao alternar de aba',
      'Aplica hitSlop e area de toque acessivel conforme Apple HIG'
    ],
    conexoes: ['haptics.ts', 'tokens.ts', 'domus.ts', 'mobile/App.tsx']
  },
  {
    path: 'mobile/src/components/DomusButton.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Botao reutilizavel com 5 variantes visuais (primary, secondary, danger, outline, success), estados loading/sucesso/disabled e haptics.',
    responsabilidades: [
      'Substitui TouchableOpacity por Pressable com animacao sutil de escala e opacidade ao pressionar',
      'Exibe ActivityIndicator durante loading e feedback visual de sucesso sem usar alertas bloqueantes'
    ],
    conexoes: ['haptics.ts', 'tokens.ts', 'Telas mobile']
  },
  {
    path: 'mobile/src/components/DomusInput.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Campo de entrada padronizado com label, estado de foco via useSafeState, mensagem de erro acessivel e slot rightElement (ex.: mostrar senha).',
    responsabilidades: [
      'Mantem minWidth: 0 e flexShrink: 1 no TextInput para nao estourar layout na Web com rightElement',
      'Remove outline padrao na Web e aplica borda laranja em foco ou vermelha com accessibilityRole="alert" em erro'
    ],
    conexoes: ['safeHooks.ts', 'tokens.ts', 'Telas mobile']
  },
  {
    path: 'mobile/src/components/DomusToast.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Notificacao flutuante nao-bloqueante no topo com fisica na UI thread (Reanimated), gesto Pan para dispensar e auto-dismiss.',
    responsabilidades: [
      'Usa useSafeAreaInsets para posicionar abaixo da status bar/notch e useReducedMotion para acessibilidade',
      'Combina useSharedValue, useAnimatedStyle e Gesture.Pan() com projectVelocity de motion.ts'
    ],
    conexoes: ['motion.ts', 'tokens.ts', 'mobile/App.tsx']
  },
  {
    path: 'mobile/src/components/AvisoBanner.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Banner contextual de avisos de atendimentos atrasados e retornos sem data agendada, com acao de dispensar e atalho para Atendimentos.',
    responsabilidades: [
      'Resume contadores retornados por /api/avisos/proximos sem bloquear a navegacao do corretor',
      'Permite ocultar temporariamente na sessao ou navegar diretamente para tratar pendencias'
    ],
    conexoes: ['domus.ts', 'tokens.ts', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/components/DomusDateTimePresets.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Grade de atalhos rapidos de data (Hoje, Amanha, +2 dias) e horarios comerciais para acelerar agendamentos em um toque.',
    responsabilidades: [
      'Calcula presets com useMemo e handlers com useCallback aplicando formatacao dd/mm/aaaa e HH:MM',
      'Mantem chips com altura minima de 44pt e feedback tatil via triggerSelectionHaptic'
    ],
    conexoes: ['formatters.ts', 'haptics.ts', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/components/DomusWebPickerModal.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Modal de calendario e seletor de horario dedicado para React Native Web (fallback onde o DateTimePicker nativo nao abre dialogo).',
    responsabilidades: [
      'Gera matriz mensal com useMemo, destaca o dia atual e dia selecionado e permite escolher hora/minuto',
      'Retorna data/hora formatadas diretamente para o fluxo de agendamento e retorno'
    ],
    conexoes: ['tokens.ts', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/components/InlineConfirmButton.tsx',
    camada: 'Mobile Componentes',
    resumo: 'Botao de confirmacao em dois toques inline (sem window.confirm nem modal bloqueante) com reset automatico por timeout.',
    responsabilidades: [
      'Usa useSafeState, useSafeRef e useSafeEffect com clearTimeout e .unref?.() para evitar open handles no Jest',
      'Dispara triggerLightImpact no primeiro toque e triggerMediumImpact ao confirmar'
    ],
    conexoes: ['safeHooks.ts', 'haptics.ts', 'tokens.ts', 'AtendimentosScreen.tsx']
  },

  // --------------------------------------------------------------------------
  // Mobile: Telas (5)
  // --------------------------------------------------------------------------
  {
    path: 'mobile/src/screens/LoginScreen.tsx',
    camada: 'Mobile Telas',
    resumo: 'Tela inicial de autenticacao com abas Entrar / Criar Conta, validacoes client-side de CPF/email/senha e configuracao opcional de URL da API.',
    responsabilidades: [
      'Gerencia formulario de login e cadastro de corretor consumindo useDomus()',
      'Usa submetendoRef (useRef) para impedir duplo submit e useEffect para limpar timers'
    ],
    conexoes: ['DomusContext.tsx', 'DomusInput.tsx', 'DomusButton.tsx', 'formatters.ts']
  },
  {
    path: 'mobile/src/screens/ClientesScreen.tsx',
    camada: 'Mobile Telas',
    resumo: 'Cadastro rapido e listagem pesquisavel de clientes com mascaras de CPF/telefone, canal principal, vinculo de imoveis de interesse e FlashList.',
    responsabilidades: [
      'Envolve FlashList em View com altura explicita, nestedScrollEnabled e fallback reduzido quando vazia (ADR-002)',
      'Permite criar cliente e saltar direto para AgendarScreen ja com o cliente pre-selecionado'
    ],
    conexoes: ['DomusContext.tsx', 'formatters.ts', 'DomusInput.tsx', 'DomusButton.tsx']
  },
  {
    path: 'mobile/src/screens/ImoveisScreen.tsx',
    camada: 'Mobile Telas',
    resumo: 'Cadastro e catalogo pesquisavel de imoveis com chips de tipo/finalidade, mascara de preco em reais, codigo interno e listagem via FlashList.',
    responsabilidades: [
      'Aplica mascara monetaria e valida titulo/tipo/finalidade antes de chamar criarImovel',
      'Segue invariante ADR-002 na FlashList dentro de ScrollView e oferece atalho Agendar visita para o imovel'
    ],
    conexoes: ['DomusContext.tsx', 'formatters.ts', 'DomusInput.tsx', 'DomusButton.tsx']
  },
  {
    path: 'mobile/src/screens/AgendarScreen.tsx',
    camada: 'Mobile Telas',
    resumo: 'Fluxo principal de agendamento (Visita ou Retorno) com selecao inteligente de cliente/imovel, titulo automatico e integracao com Google Calendar.',
    responsabilidades: [
      'Recalcula o titulo automatico sempre que tipo, cliente ou imovel mudam (a menos que editado manualmente)',
      'Integra presets, DateTimePicker nativo e DomusWebPickerModal, alem de gerar link externo seguro (-03:00 / America/Recife)'
    ],
    conexoes: ['DomusContext.tsx', 'DomusDateTimePresets.tsx', 'DomusWebPickerModal.tsx', 'googleCalendarLink.ts']
  },
  {
    path: 'mobile/src/screens/AtendimentosScreen.tsx',
    camada: 'Mobile Telas',
    resumo: 'Painel de acompanhamento do corretor com metricas, filtros por status, conclusao inline e Bottom Sheet animado por gesto para programar retorno.',
    responsabilidades: [
      'Exibe cards de visaoGeral (pendentes, atrasados, concluidos) e lista filtravel via FlashList (ADR-002)',
      'Implementa Bottom Sheet com Reanimated + Gesture.Pan() (rubberband e projectVelocity) para reagendar retorno'
    ],
    conexoes: ['DomusContext.tsx', 'InlineConfirmButton.tsx', 'AvisoBanner.tsx', 'motion.ts']
  },

  // --------------------------------------------------------------------------
  // Mobile: Utilitarios (5)
  // --------------------------------------------------------------------------
  {
    path: 'mobile/src/utils/formatters.ts',
    camada: 'Mobile Utils',
    resumo: 'Funcoes puras de mascara, formatacao e validacao para CPF, telefone, moeda (R$), data dd/mm/aaaa e hora HH:MM.',
    responsabilidades: [
      'Formata entradas em tempo real nos formularios de Login, Clientes, Imoveis e Agendar',
      'Valida formatos brasileiros de data/hora e sanitiza digitos antes do envio para a API'
    ],
    conexoes: ['LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx']
  },
  {
    path: 'mobile/src/utils/googleCalendarLink.ts',
    camada: 'Mobile Utils',
    resumo: 'Construtor de URL oficial do Google Calendar com fuso horario -03:00 (America/Recife) e abertura segura via Linking.',
    responsabilidades: [
      'Valida protocolo https:// e verifica Linking.canOpenURL antes de tentar abrir o navegador/app externo',
      'Retorna link fallback para copia/abertura manual caso o aparelho bloqueie a abertura automatica'
    ],
    conexoes: ['AgendarScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/utils/haptics.ts',
    camada: 'Mobile Utils',
    resumo: 'Wrapper seguro sobre expo-haptics para resposta tatil em toques, confirmacoes e erros sem quebrar na Web ou em simuladores.',
    responsabilidades: [
      'Fornece triggerSelectionHaptic, triggerLightImpact, triggerMediumImpact, triggerSuccessHaptic e triggerErrorHaptic',
      'Envolve chamadas nativas em try/catch silencioso para degradacao graciosa'
    ],
    conexoes: ['DomusNavBar.tsx', 'DomusButton.tsx', 'InlineConfirmButton.tsx', 'DomusDateTimePresets.tsx']
  },
  {
    path: 'mobile/src/utils/motion.ts',
    camada: 'Mobile Utils',
    resumo: 'Funcoes matematicas marcadas como worklet para fisica de gestos na UI thread (curvas de easing, inercia e resistencia elastica).',
    responsabilidades: [
      'Define EASE_OUT, EASE_IN_OUT e EASE_SHEET padronizados',
      'Exporta projectVelocity() e rubberband() usados no arraste do DomusToast e do Bottom Sheet'
    ],
    conexoes: ['DomusToast.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/utils/safeHooks.ts',
    camada: 'Mobile Utils',
    resumo: 'Adaptadores useSafeState, useSafeRef e useSafeEffect que evitam quebra por "Invalid hook call" quando primitivas sao testadas como funcoes puras.',
    responsabilidades: [
      'Intercepta temporariamente console.error de hook invalido e retorna fallback seguro fora da arvore React',
      'Mantem comportamento identico aos hooks nativos do React durante execucao normal do app'
    ],
    conexoes: ['DomusHeader.tsx', 'DomusInput.tsx', 'InlineConfirmButton.tsx']
  },

  // --------------------------------------------------------------------------
  // Mobile: Suites de Teste (10)
  // --------------------------------------------------------------------------
  {
    path: 'mobile/src/__tests__/loginScreen.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest para LoginScreen cobrindo alternancia Entrar/Criar Conta, validacoes e chamada de login/cadastro.',
    responsabilidades: ['Valida feedback de erro, mascara de CPF, toggle de senha e submissao via contexto mockado'],
    conexoes: ['LoginScreen.tsx', 'mobile/jest.config.js']
  },
  {
    path: 'mobile/src/__tests__/cadastrosScreens.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest focada em ClientesScreen: cadastro, mascaras, canais, selecao de imoveis de interesse, filtro e contrato da FlashList.',
    responsabilidades: ['Verifica estrutura do container da FlashList (ADR-002), busca e disparo de onAgendarCliente'],
    conexoes: ['ClientesScreen.tsx', 'mobile/jest.config.js']
  },
  {
    path: 'mobile/src/__tests__/imoveisEAtendimentos.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest para ImoveisScreen e AtendimentosScreen cobrindo filtros, metricas, conclusao inline e Bottom Sheet.',
    responsabilidades: ['Testa chips de tipo/finalidade/status, mascara de valor e container delimitador da FlashList'],
    conexoes: ['ImoveisScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/__tests__/agendarScreen.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest de fluxo para AgendarScreen: pre-selecao, ordenacao de imoveis de interesse, titulo automatico e Google Calendar.',
    responsabilidades: ['Garante que titulo automatico acompanha mudancas de tipo/cliente/imovel e abre fallback seguro do Calendar'],
    conexoes: ['AgendarScreen.tsx', 'googleCalendarLink.ts']
  },
  {
    path: 'mobile/src/__tests__/agendarValidation.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest dedicada as regras de validacao de agendamento (obrigatoriedade de cliente, imovel em visita e data/hora valida).',
    responsabilidades: ['Impede envio com campos faltantes ou datas invalidas garantindo mensagens claras ao corretor'],
    conexoes: ['AgendarScreen.tsx', 'formatters.ts']
  },
  {
    path: 'mobile/src/__tests__/dateTimePicker.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest para DomusDateTimePresets, DomusWebPickerModal e integracao com DateTimePicker nativo.',
    responsabilidades: ['Valida selecao de atalhos Hoje/Amanha, mudanca de mes no modal Web e callbacks de data/hora'],
    conexoes: ['DomusDateTimePresets.tsx', 'DomusWebPickerModal.tsx']
  },
  {
    path: 'mobile/src/__tests__/components.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest das primitivas UI: DomusHeader, DomusNavBar, DomusButton, DomusInput, AvisoBanner e InlineConfirmButton.',
    responsabilidades: ['Valida fallback de logo no Header, dois toques do InlineConfirmButton e acessibilidade basica'],
    conexoes: ['mobile/src/components/*', 'safeHooks.ts']
  },
  {
    path: 'mobile/src/__tests__/novasTelasEPrimitivas.spec.tsx',
    camada: 'Testes & Build',
    resumo: 'Suite Jest de integracao visual das novas primitivas, shell DomusAppContent e ausencia de alertas bloqueantes.',
    responsabilidades: ['Valida renderizacao de DomusHeader + conteudo central + DomusNavBar quando autenticado'],
    conexoes: ['mobile/App.tsx', 'mobile/src/components/*']
  },
  {
    path: 'mobile/src/__tests__/domusApi.spec.ts',
    camada: 'Testes & Build',
    resumo: 'Suite Jest do cliente HTTP domusApi.ts cobrindo URL LAN, timeout, tratamento de HTTP 401 e payloads REST.',
    responsabilidades: ['Testa normalizarApiUrl, interpretarDataHora e integracao com fetch mockado'],
    conexoes: ['domusApi.ts', 'storage.ts']
  },
  {
    path: 'mobile/src/__tests__/themeAndTypes.spec.ts',
    camada: 'Testes & Build',
    resumo: 'Suite Jest de sanidade para tokens de design (DOMUS_THEME, DOMUS_SPACING, DOMUS_RADIUS) e contratos de tipos.',
    responsabilidades: ['Garante consistencia da escala de espacamento e definicao das cores do tema'],
    conexoes: ['tokens.ts', 'domus.ts']
  },

  // --------------------------------------------------------------------------
  // Mobile: Mocks Jest (10)
  // --------------------------------------------------------------------------
  {
    path: 'mobile/src/__mocks__/react-native.ts',
    camada: 'Mocks Jest',
    resumo: 'Mock de react-native para execucao em Node simulando View, Text, Pressable, TextInput, ScrollView, Modal, Platform e Linking.',
    responsabilidades: ['Permite inspecionar arvore React e disparar onPress/onChangeText sem ambiente nativo'],
    conexoes: ['mobile/jest.config.js']
  },
  {
    path: 'mobile/src/__mocks__/react-native-reanimated.ts',
    camada: 'Mocks Jest',
    resumo: 'Mock sincrono do Reanimated fornecendo useSharedValue, useAnimatedStyle, useReducedMotion, withSpring, withTiming e Animated.View.',
    responsabilidades: ['Evita dependencia de worklets nativos durante testes unitarios em Node'],
    conexoes: ['DomusToast.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/__mocks__/react-native-gesture-handler.ts',
    camada: 'Mocks Jest',
    resumo: 'Stub encadeavel de Gesture.Pan() e GestureDetector para testar componentes com gestos.',
    responsabilidades: ['Mantem API fluida (.onStart, .onUpdate, .onEnd) sem runtime nativo de gestos'],
    conexoes: ['DomusToast.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/__mocks__/flash-list.ts',
    camada: 'Mocks Jest',
    resumo: 'Stub de @shopify/flash-list que renderiza os itens de data com renderItem e exibe ListEmptyComponent quando vazio.',
    responsabilidades: ['Permite testar listas e estados vazios sem layout Yoga nem virtualizacao nativa'],
    conexoes: ['ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/__mocks__/datetimepicker.ts',
    camada: 'Mocks Jest',
    resumo: 'Stub de @react-native-community/datetimepicker para simular selecao de data/hora nos testes.',
    responsabilidades: ['Dispara callback onChange em ambiente Node durante testes da AgendarScreen e AtendimentosScreen'],
    conexoes: ['AgendarScreen.tsx', 'AtendimentosScreen.tsx']
  },
  {
    path: 'mobile/src/__mocks__/expo-haptics.ts',
    camada: 'Mocks Jest',
    resumo: 'Espioes jest.fn() para selectionAsync, impactAsync e notificationAsync.',
    responsabilidades: ['Permite verificar chamadas tateis sem hardware'],
    conexoes: ['haptics.ts']
  },
  {
    path: 'mobile/src/__mocks__/expo-constants.ts',
    camada: 'Mocks Jest',
    resumo: 'Simula expoConfig.hostUri para validar deteccao automatica do IP da API em rede local.',
    responsabilidades: ['Fornece metadados previsiveis para os testes de domusApi.spec.ts'],
    conexoes: ['domusApi.ts']
  },
  {
    path: 'mobile/src/__mocks__/expo-vector-icons.ts',
    camada: 'Mocks Jest',
    resumo: 'Stub renderizavel para Ionicons nos testes de componentes e telas.',
    responsabilidades: ['Evita carregamento de fontes vetoriais binarias durante a suite Jest'],
    conexoes: ['mobile/src/components/*', 'mobile/src/screens/*']
  },
  {
    path: 'mobile/src/__mocks__/react-native-safe-area-context.ts',
    camada: 'Mocks Jest',
    resumo: 'Fornece SafeAreaProvider, SafeAreaView e hook useSafeAreaInsets com valores fixos em teste.',
    responsabilidades: ['Permite renderizar App.tsx e DomusToast.tsx em testes sem erro de contexto de safe area'],
    conexoes: ['mobile/App.tsx', 'DomusToast.tsx']
  },
  {
    path: 'mobile/src/__mocks__/fileMock.ts',
    camada: 'Mocks Jest',
    resumo: 'Mock de importacao de assets estaticos (ex.: assets/logo.png) exigido pelo Jest.',
    responsabilidades: ['Retorna identificador estatico ao importar imagens com require()'],
    conexoes: ['DomusHeader.tsx', 'mobile/jest.config.js']
  },

  // --------------------------------------------------------------------------
  // Backend NestJS + Prisma
  // --------------------------------------------------------------------------
  {
    path: 'backend/src/main.ts',
    camada: 'Backend Core',
    resumo: 'Bootstrap da API NestJS 11 com configuracao centralizada (configurarApp), prefixo /api, CORS, ValidationPipe global e Swagger.',
    responsabilidades: [
      'Exporta configurarApp(app) reutilizada tanto na inicializacao real quanto nos testes E2E',
      'Habilita ValidationPipe com whitelist/transform e documentacao OpenAPI em /api/docs'
    ],
    conexoes: ['backend/src/app.module.ts', 'mobile/src/services/domusApi.ts']
  },
  {
    path: 'backend/src/app.module.ts',
    camada: 'Backend Core',
    resumo: 'Modulo raiz do NestJS que conecta ConfigModule, PrismaModule, modulos de dominio e registra guards globais JWT/Roles.',
    responsabilidades: [
      'Agrupa AuthModule, UsuariosModule, ClientesModule, ImoveisModule, AgendamentosModule e AvisosModule',
      'Aplica JwtAuthGuard e RolesGuard como APP_GUARD protegendo todas as rotas por padrao'
    ],
    conexoes: ['jwt-auth.guard.ts', 'roles.guard.ts', 'prisma.module.ts']
  },
  {
    path: 'backend/prisma/schema.prisma',
    camada: 'Backend Dados',
    resumo: 'Esquema Prisma ORM 6 em SQLite definindo os 5 modelos do dominio: Usuario, Cliente, Imovel, ClienteImovelInteresse e Agendamento.',
    responsabilidades: [
      'Modela relacionamentos N:N entre Cliente e Imovel via ClienteImovelInteresse e historico de Agendamento',
      'Serve de base para migrations versionadas e geracao de tipos do PrismaClient'
    ],
    conexoes: ['prisma.service.ts', 'Todos os services do backend']
  },
  {
    path: 'backend/src/prisma/prisma.module.ts',
    camada: 'Backend Dados',
    resumo: 'Modulo global que disponibiliza PrismaService para todos os modulos de dominio sem precisar reimportar.',
    responsabilidades: ['Marca PrismaModule com @Global() e exporta PrismaService'],
    conexoes: ['prisma.service.ts', 'app.module.ts']
  },
  {
    path: 'backend/src/prisma/prisma.service.ts',
    camada: 'Backend Dados',
    resumo: 'Wrapper de PrismaClient integrado ao ciclo de vida do NestJS (OnModuleInit / OnModuleDestroy).',
    responsabilidades: ['Abre e encerra conexoes com o banco SQLite (dev.db ou test.db) de forma limpa'],
    conexoes: ['schema.prisma', 'Backend services']
  },
  {
    path: 'backend/src/auth/auth.module.ts',
    camada: 'Backend Auth',
    resumo: 'Modulo de autenticacao configurando JwtModule e integracao com UsuariosModule.',
    responsabilidades: ['Registra AuthController, AuthService e estrategia de assinatura/validacao de tokens JWT'],
    conexoes: ['auth.controller.ts', 'auth.service.ts', 'usuarios.module.ts']
  },
  {
    path: 'backend/src/auth/auth.controller.ts',
    camada: 'Backend Auth',
    resumo: 'Endpoints de autenticacao (/api/auth/login, /api/auth/registrar, /api/auth/me e alteracao de senha).',
    responsabilidades: ['Marca rotas de login/registro com @Public() e delega validacao e emissao de JWT ao AuthService'],
    conexoes: ['auth.service.ts', 'public.decorator.ts', 'domusApi.ts']
  },
  {
    path: 'backend/src/auth/auth.service.ts',
    camada: 'Backend Auth',
    resumo: 'Logica de autenticacao: verificacao de credenciais com bcrypt, geracao de accessToken JWT e retorno de usuario sanitizado.',
    responsabilidades: ['Nunca expoe senhaHash utilizando sanitizacao de usuario e valida senha atual ao alterar senha'],
    conexoes: ['usuarios.service.ts', 'JwtService']
  },
  {
    path: 'backend/src/auth/guards/jwt-auth.guard.ts',
    camada: 'Backend Auth',
    resumo: 'Guard global que exige token Bearer JWT valido em todas as rotas, exceto endpoints anotados com @Public().',
    responsabilidades: ['Extrai e valida o JWT do cabecalho Authorization e injeta o usuario autenticado em request.user'],
    conexoes: ['app.module.ts', 'public.decorator.ts']
  },
  {
    path: 'backend/src/auth/guards/roles.guard.ts',
    camada: 'Backend Auth',
    resumo: 'Guard global de autorizacao baseado em perfis (ADMIN / CORRETOR) definidos pelo decorator @Roles().',
    responsabilidades: ['Bloqueia acesso com ForbiddenException quando o perfil do usuario nao satisfaz a rota'],
    conexoes: ['app.module.ts', 'roles.decorator.ts']
  },
  {
    path: 'backend/src/auth/decorators/public.decorator.ts',
    camada: 'Backend Auth',
    resumo: 'Decorator @Public() que marca rotas acessiveis sem token JWT (como login e registro).',
    responsabilidades: ['Define metadata IS_PUBLIC_KEY lida pelo JwtAuthGuard'],
    conexoes: ['jwt-auth.guard.ts', 'auth.controller.ts']
  },
  {
    path: 'backend/src/auth/decorators/roles.decorator.ts',
    camada: 'Backend Auth',
    resumo: 'Decorator @Roles(...) para restringir endpoints a perfis especificos de usuario.',
    responsabilidades: ['Define metadata ROLES_KEY lida pelo RolesGuard'],
    conexoes: ['roles.guard.ts', 'usuarios.controller.ts']
  },
  {
    path: 'backend/src/usuarios/usuarios.module.ts',
    camada: 'Backend Dominio',
    resumo: 'Modulo NestJS de gerenciamento de usuarios/corretores.',
    responsabilidades: ['Conecta UsuariosController e exporta UsuariosService para o AuthModule'],
    conexoes: ['usuarios.controller.ts', 'usuarios.service.ts', 'auth.module.ts']
  },
  {
    path: 'backend/src/usuarios/usuarios.controller.ts',
    camada: 'Backend Dominio',
    resumo: 'Rotas REST de usuarios (/api/usuarios) protegidas por autenticacao e controle de perfil.',
    responsabilidades: ['Expoe listagem, criacao e atualizacao de usuarios delegando regras ao UsuariosService'],
    conexoes: ['usuarios.service.ts', 'roles.decorator.ts']
  },
  {
    path: 'backend/src/usuarios/usuarios.service.ts',
    camada: 'Backend Dominio',
    resumo: 'Regras de persistencia de usuarios, hash de senha com bcrypt e helper sanitizarUsuario() para omitir senhaHash.',
    responsabilidades: ['Garante unicidade de email/CPF e sanitiza todo retorno de usuario da API'],
    conexoes: ['prisma.service.ts', 'auth.service.ts']
  },
  {
    path: 'backend/src/clientes/clientes.module.ts',
    camada: 'Backend Dominio',
    resumo: 'Modulo NestJS do dominio de clientes e vinculos de interesse imobiliario.',
    responsabilidades: ['Agrupa ClientesController e ClientesService'],
    conexoes: ['clientes.controller.ts', 'clientes.service.ts']
  },
  {
    path: 'backend/src/clientes/clientes.controller.ts',
    camada: 'Backend Dominio',
    resumo: 'Endpoints REST de clientes (/api/clientes) e associacao de imoveis de interesse.',
    responsabilidades: ['Recebe DTOs validados para criar, listar, atualizar e vincular imoveis ao cliente'],
    conexoes: ['clientes.service.ts', 'domusApi.ts']
  },
  {
    path: 'backend/src/clientes/clientes.service.ts',
    camada: 'Backend Dominio',
    resumo: 'Regras de negocio de clientes no Prisma incluindo pesquisa e sincronizacao de ClienteImovelInteresse.',
    responsabilidades: ['Valida existencia de imoveis ao vincular interesses e ordena clientes para consumo do mobile'],
    conexoes: ['prisma.service.ts', 'schema.prisma']
  },
  {
    path: 'backend/src/imoveis/imoveis.module.ts',
    camada: 'Backend Dominio',
    resumo: 'Modulo NestJS para catalogo de imoveis.',
    responsabilidades: ['Agrupa ImoveisController e ImoveisService'],
    conexoes: ['imoveis.controller.ts', 'imoveis.service.ts']
  },
  {
    path: 'backend/src/imoveis/imoveis.controller.ts',
    camada: 'Backend Dominio',
    resumo: 'Endpoints REST de imoveis (/api/imoveis) consumidos por ImoveisScreen e AgendarScreen.',
    responsabilidades: ['Expoe criacao, listagem e consulta de imoveis com validacao via DTOs'],
    conexoes: ['imoveis.service.ts', 'domusApi.ts']
  },
  {
    path: 'backend/src/imoveis/imoveis.service.ts',
    camada: 'Backend Dominio',
    resumo: 'Camada de servico de imoveis com validacao de codigo unico e operacoes CRUD no Prisma.',
    responsabilidades: ['Gerencia cadastro de tipo, finalidade, valor e status de disponibilidade do imovel'],
    conexoes: ['prisma.service.ts', 'schema.prisma']
  },
  {
    path: 'backend/src/agendamentos/agendamentos.module.ts',
    camada: 'Backend Dominio',
    resumo: 'Modulo NestJS responsavel por visitas, retornos e visao geral de atendimentos.',
    responsabilidades: ['Agrupa AgendamentosController e AgendamentosService'],
    conexoes: ['agendamentos.controller.ts', 'agendamentos.service.ts']
  },
  {
    path: 'backend/src/agendamentos/agendamentos.controller.ts',
    camada: 'Backend Dominio',
    resumo: 'Rotas de agenda (/api/agendamentos), visao geral (/visao-geral), programar retorno e concluir atendimento.',
    responsabilidades: ['Recebe DTOs de criacao, conclusao e retorno ligados ao fluxo da AgendarScreen e AtendimentosScreen'],
    conexoes: ['agendamentos.service.ts', 'domusApi.ts']
  },
  {
    path: 'backend/src/agendamentos/agendamentos.service.ts',
    camada: 'Backend Dominio',
    resumo: 'Logica de negocio da agenda: validacao de cliente/imovel em visitas, calculo de metricas, conclusao e programacao de retornos.',
    responsabilidades: ['Mantem consistencia de status (PENDENTE, ATRASADO, CONCLUIDO) e consolida contadores da visao geral'],
    conexoes: ['prisma.service.ts', 'schema.prisma']
  },
  {
    path: 'backend/src/avisos/avisos.module.ts',
    camada: 'Backend Dominio',
    resumo: 'Modulo NestJS de alertas e avisos de pendencias para o corretor.',
    responsabilidades: ['Agrupa AvisosController e AvisosService'],
    conexoes: ['avisos.controller.ts', 'avisos.service.ts']
  },
  {
    path: 'backend/src/avisos/avisos.controller.ts',
    camada: 'Backend Dominio',
    resumo: 'Rotas de consulta e disparo de avisos (/api/avisos/proximos e /api/avisos/disparar).',
    responsabilidades: ['Fornece ao mobile o resumo consumido pelo AvisoBanner no topo das telas'],
    conexoes: ['avisos.service.ts', 'domusApi.ts', 'AvisoBanner.tsx']
  },
  {
    path: 'backend/src/avisos/avisos.service.ts',
    camada: 'Backend Dominio',
    resumo: 'Agrega atendimentos atrasados, compromissos proximos e retornos sem data definida.',
    responsabilidades: ['Consulta agendamentos pendentes no Prisma e monta o objeto ResumoAvisosProximos'],
    conexoes: ['prisma.service.ts', 'agendamentos.service.ts']
  },

  // --------------------------------------------------------------------------
  // Infraestrutura e CI/CD
  // --------------------------------------------------------------------------
  {
    path: 'docker-compose.yml',
    camada: 'Infra & CI',
    resumo: 'Orquestracao de container Docker para subir a API DOMUS com healthcheck e persistencia local.',
    responsabilidades: [
      'Define servico backend, porta 3000, variaveis de ambiente e healthcheck em /api/avisos/proximos'
    ],
    conexoes: ['backend/src/main.ts']
  },
  {
    path: 'scripts/host-lan.js',
    camada: 'Infra & CI',
    resumo: 'Script Node auxiliar para desenvolvimento local que detecta o IPv4 da rede Wi-Fi e inicia o backend exposto na LAN.',
    responsabilidades: [
      'Imprime a URL local da API e do Swagger para conexao rapida do Expo Go ou APK em celular fisico',
      'Inicia npm run start:dev dentro de backend/ herdando o terminal'
    ],
    conexoes: ['backend/package.json', 'mobile/src/services/domusApi.ts']
  },
  {
    path: '.github/workflows/ci.yml',
    camada: 'Infra & CI',
    resumo: 'Pipeline principal de Integracao Continua no GitHub Actions executada em PRs e pushes.',
    responsabilidades: [
      'Roda typecheck, lint, build e testes unitarios/E2E do backend e do mobile com actions pinadas por SHA'
    ],
    conexoes: ['backend/package.json', 'mobile/package.json']
  },
  {
    path: '.github/workflows/ci-security.yml',
    camada: 'Infra & CI',
    resumo: 'Workflow dedicado de seguranca no GitHub Actions para auditoria de dependencias e checagens de seguranca.',
    responsabilidades: [
      'Verifica vulnerabilidades com npm audit (exigindo 0 vulnerabilities) com permissoes minimas de leitura'
    ],
    conexoes: ['package.json', 'backend/package.json', 'mobile/package.json']
  }
];
