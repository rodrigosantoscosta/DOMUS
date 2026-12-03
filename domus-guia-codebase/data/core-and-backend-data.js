// Dados de Core Mobile, Utils, Testes/Mocks, Fluxos Ponta-a-Ponta, Stack e Backend Executivo

window.DOMUS_CORE_DATA = {
  coreModules: [
    {
      id: 'app-root',
      nome: 'App.tsx + index.ts',
      arquivo: 'mobile/App.tsx',
      linhas: '1-236',
      papel: 'Raiz visual, providers globais, roteamento por estado e tratamento de boot/erro de rede.',
      oQueUsa: ['GestureHandlerRootView', 'SafeAreaProvider + SafeAreaView', 'DomusProvider', 'useMemo para telaAtiva', 'registerRootComponent (index.ts)'],
      detalhes: [
        'GestureHandlerRootView envolve todo o app (requisito obrigatorio do React Native Gesture Handler 3 para os gestos do Bottom Sheet e do Toast).',
        'DomusAppContent le inicializando, usuario, erro e abaAtiva de useDomus() e decide entre: splash de carregamento, LoginScreen ou Shell autenticado.',
        'Armazena clientePreSelecionadoId e imovelPreSelecionadoId para os atalhos de agendamento direto vindos de ClientesScreen e ImoveisScreen.'
      ],
      snippet: `<GestureHandlerRootView style={styles.rootView}>
  <SafeAreaProvider>
    <DomusProvider>
      <DomusAppContent />
    </DomusProvider>
  </SafeAreaProvider>
</GestureHandlerRootView>`
    },
    {
      id: 'domus-context',
      nome: 'DomusContext (Estado Global)',
      arquivo: 'mobile/src/context/DomusContext.tsx',
      linhas: '1-433',
      papel: 'Store central via React Context API sincronizando sessao, listas em memoria, avisos, aba ativa e toast global.',
      oQueUsa: ['createContext / useContext', 'Promise.all em recarregarDados', 'montadoRef contra setState pos-unmount', 'registrarOnUnauthorized callback'],
      detalhes: [
        'recarregarDados() dispara 5 chamadas em paralelo via Promise.all: clientes, imoveis, agendamentos, visaoGeral e avisos/proximos (48h).',
        'Toda mutacao (criarCliente, criarImovel, criarAgendamento, programarRetorno, concluirAgendamento, sincronizarGoogleCalendar) chama recarregarDados() logo em seguida para manter todas as abas sincronizadas.',
        'criarDomusContextFallback() permite testar telas isoladamente sem Provider sem quebrar hooks.',
        'configurarApiUrl() valida a URL com testarConexao() antes de persistir.'
      ],
      snippet: `const [listaClientes, listaImoveis, listaAgendamentos, visao, resumoAvisos] =
  await Promise.all([
    domusApi.listarClientes(),
    domusApi.listarImoveis(),
    domusApi.listarAgendamentos(),
    domusApi.obterVisaoGeral(),
    domusApi.obterAvisosProximos(48),
  ]);`
    },
    {
      id: 'domus-api',
      nome: 'DomusApiService (HTTP Client)',
      arquivo: 'mobile/src/services/domusApi.ts',
      linhas: '1-616',
      papel: 'Cliente HTTP tipado, auto-descoberta de URL LAN, injecao de Bearer JWT, timeout e pre-validacao de regras.',
      oQueUsa: ['fetch nativo + AbortController (8000ms / ping 5000ms)', 'expo-constants (hostUri)', 'Platform.OS === "web"', 'URLSearchParams'],
      detalhes: [
        'obterApiBaseUrlPadrao() tenta na ordem: EXPO_PUBLIC_API_URL -> window.location.hostname na Web -> IP LAN extraido de Constants.expoConfig.hostUri no Expo Go -> localhost:3000/api.',
        'requisicaoApi() injeta Authorization: Bearer <token> exceto nas rotas publicas (/auth/login e POST /usuarios) e descarta tokens legados com prefixo domus-mock-token-.',
        'Quando recebe HTTP 401 em rota autenticada, apaga o token do storage e dispara onUnauthorizedCallback() para deslogar o app com toast de sessao expirada.',
        'interpretarDataHora() converte DD/MM/AAAA + HH:MM ou YYYY-MM-DD para Date validando calendario real e fuso -03:00.'
      ],
      snippet: `const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), HTTP_TIMEOUT_MS);
const res = await fetch(url, {
  method,
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: \`Bearer \${token}\` } : {}) },
  body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  signal: controller.signal,
});`
    },
    {
      id: 'domus-storage',
      nome: 'DomusStorage (Persistencia)',
      arquivo: 'mobile/src/services/storage.ts',
      linhas: '1-106',
      papel: 'Wrapper de persistencia para JWT (@domus:access_token) e URL customizada (@domus:api_base_url) com fallback automatico.',
      oQueUsa: ['@react-native-async-storage/async-storage', 'MemoryStorageDriver (Map)', 'JSON.parse / JSON.stringify'],
      detalhes: [
        'resolveStorageDriver() tenta carregar AsyncStorage dinamicamente; se falhar (ambiente Node/Jest ou erro nativo), cai de forma transparente para MemoryStorageDriver em Map.',
        'Protege getItem<T>() com try/catch ao redor do JSON.parse para nao quebrar o boot se houver dado corrompido.'
      ],
      snippet: `export class DomusStorage {
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.driver.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch { return null; }
  }
}`
    },
    {
      id: 'design-tokens',
      nome: 'Design Tokens (tokens.ts)',
      arquivo: 'mobile/src/theme/tokens.ts',
      linhas: '1-123',
      papel: 'Fonte unica de cores, sombras, espacamentos, raios e tipografia do aplicativo mobile.',
      oQueUsa: ['as const TypeScript objects', 'DOMUS_THEME (sistema atual)', 'DOMUS_COLORS (tokens legados)'],
      detalhes: [
        'DOMUS_THEME adota fundo agrupado estilo iOS (#F2F2F7), superficies brancas (#FFFFFF), primario terracota (#EA580C) e texto Slate (#0F172A / #475569).',
        'DOMUS_COLORS mantem tokens da primeira versao usados pontualmente em DomusToast e InlineConfirmButton.',
        'DOMUS_SPACING (xs:4 ate xxl:24), DOMUS_RADIUS (sm:4 ate pill:999) e DOMUS_SHADOWS (sm/md/lg) garantem consistencia geometrica.'
      ],
      snippet: `export const DOMUS_THEME = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  primary: '#EA580C',
  textPrimary: '#0F172A',
  danger: '#DC2626',
  success: '#16A34A',
  warning: '#D97706',
  info: '#2563EB',
} as const;`
    },
    {
      id: 'domain-types',
      nome: 'Tipos de Dominio (types/domus.ts)',
      arquivo: 'mobile/src/types/domus.ts',
      linhas: '1-284',
      papel: 'Contratos TypeScript espelhando as entidades Prisma, payloads de criacao, filtros e visoes agregadas.',
      oQueUsa: ['Union Types', 'Interfaces DTO de entrada/saida', 'VisaoGeralAtendimentos & ResumoAvisosProximos'],
      detalhes: [
        'Define todos os enums de dominio: TipoDocumento, CanalContato, TipoImovel, FinalidadeImovel, StatusImovel, TipoAgendamento, StatusAgendamento, TipoAviso, AbaDomus e PerfilUsuario.',
        'Garante seguranca de tipos de ponta a ponta entre telas, DomusContext e domusApi.ts.'
      ],
      snippet: `export type AbaDomus = 'Agendar' | 'Imoveis' | 'Atendimentos' | 'Clientes';
export type TipoAgendamento = 'VISITA' | 'RETORNO' | 'ATENDIMENTO';
export type StatusAgendamento = 'PENDENTE' | 'CONFIRMADO' | 'CONCLUIDO' | 'CANCELADO';`
    }
  ],
  tokensPalette: [
    { name: 'background', hex: '#F2F2F7', role: 'Fundo agrupado iOS das telas' },
    { name: 'surface', hex: '#FFFFFF', role: 'Cards, header e navbar' },
    { name: 'surfaceSubtle', hex: '#F1F5F9', role: 'Pills inativas e botoes secund.' },
    { name: 'primary', hex: '#EA580C', role: 'Laranja terracota principal' },
    { name: 'primarySoft', hex: '#FFF7ED', role: 'Fundo de chips selecionados' },
    { name: 'textPrimary', hex: '#0F172A', role: 'Titulos e textos principais' },
    { name: 'textSecondary', hex: '#475569', role: 'Subtitulos e icones secundarios' },
    { name: 'danger', hex: '#DC2626', role: 'Erros, logout e botoes destrutivos' },
    { name: 'success', hex: '#16A34A', role: 'Concluido e estado salvo' },
    { name: 'warning', hex: '#D97706', role: 'Avisos e itens sem data' },
    { name: 'info', hex: '#2563EB', role: 'Metricas e status Alugado' }
  ],
  utils: [
    {
      id: 'util-formatters',
      nome: 'formatters.ts',
      arquivo: 'mobile/src/utils/formatters.ts',
      linhas: '1-196',
      resumo: 'Mascaras brasileiras (CPF/CNPJ, telefone, moeda BRL, data DD/MM/AAAA, hora HH:MM), validacao de calendario real e gerador da grade mensal do Web Picker.',
      funcoes: [
        { nome: 'formatarCpfCnpj(valor)', papel: 'Aplica mascara de CPF (11 digitos) ou CNPJ (14 digitos) conforme o tamanho.' },
        { nome: 'formatarTelefone(valor)', papel: 'Formata (DD) 0000-0000 ou (DD) 90000-0000.' },
        { nome: 'formatarMoedaBrl(valor)', papel: 'Formata numero para "R$ X.XXX,XX" em pt-BR.' },
        { nome: 'formatarDataBr / formatarHora', papel: 'Mascaras progressivas enquanto o usuario digita DD/MM/AAAA e HH:MM.' },
        { nome: 'validarDataBr / validarHora', papel: 'Checa meses bissextos/dias do mes via new Date(ano, mes, 0).getDate().' },
        { nome: 'gerarDiasCalendarioMes(ano, mes)', papel: 'Gera grade completa de semanas (incluindo dias adjacentes) para DomusWebPickerModal.' },
        { nome: 'ajustarMinutosHoraBr(hora, delta)', papel: 'Soma/subtrai minutos com wrap-around de 24h (usado nos botoes -15m / +15m).' }
      ]
    },
    {
      id: 'util-gcal',
      nome: 'googleCalendarLink.ts',
      arquivo: 'mobile/src/utils/googleCalendarLink.ts',
      linhas: '1-47',
      resumo: 'Valida que links do Google Calendar usam HTTPS antes de chamar Linking.openURL e contorna restricoes do Android 11+ em cliques manuais.',
      funcoes: [
        { nome: 'validarUrlGoogleCalendarHttps(url)', papel: 'Usa new URL() e aceita exclusivamente protocol === "https:".' },
        { nome: 'abrirUrlGoogleCalendar(url, opcoes)', papel: 'Checa Linking.canOpenURL por padrao, mas aceita ignorarCanOpenUrl: true para o botao de fallback manual.' }
      ]
    },
    {
      id: 'util-haptics',
      nome: 'haptics.ts',
      arquivo: 'mobile/src/utils/haptics.ts',
      linhas: '1-41',
      resumo: 'Encapsula expo-haptics com try/catch silencioso para nunca quebrar na Web, simuladores ou aparelhos sem motor tatil.',
      funcoes: [
        { nome: 'triggerSelectionHaptic()', papel: 'Toque sutil ao trocar aba, chip ou preset.' },
        { nome: 'triggerLightImpact() / triggerMediumImpact()', papel: 'Impacto leve ao abrir/fechar e medio ao confirmar acao.' },
        { nome: 'triggerSuccessHaptic() / triggerErrorHaptic()', papel: 'Notificacao tatil de sucesso ou falha em envios.' }
      ]
    },
    {
      id: 'util-motion',
      nome: 'motion.ts',
      arquivo: 'mobile/src/utils/motion.ts',
      linhas: '1-15',
      resumo: 'Curvas de easing e funcoes matematicas em worklet para fisica de gestos na UI thread do Reanimated.',
      funcoes: [
        { nome: 'EASE_OUT / EASE_IN_OUT / EASE_SHEET', papel: 'Curvas Easing.out(quad) e cubic-bezier padronizadas.' },
        { nome: 'projectVelocity(velocity, decel)', papel: 'Projeta onde o gesto terminaria por inercia (usado no Toast e no Bottom Sheet).' },
        { nome: 'rubberband(overshoot, dim)', papel: 'Aplica resistencia elastica quando o usuario arrasta o Bottom Sheet acima do limite superior.' }
      ]
    },
    {
      id: 'util-safe-hooks',
      nome: 'safeHooks.ts',
      arquivo: 'mobile/src/utils/safeHooks.ts',
      linhas: '1-67',
      resumo: 'Wrappers de React.useState, useRef e useEffect que nao quebram quando componentes sao invocados como funcoes puras em testes legados.',
      funcoes: [
        { nome: 'useSafeState / useSafeRef / useSafeEffect', papel: 'Filtra "Invalid hook call" durante testes unitarios que executam o componente diretamente sem montar arvore React.' }
      ]
    }
  ],
  hooks: [
    {
      nome: 'useState',
      categoria: 'React Nativo',
      origem: 'react',
      oQueFaz: 'Armazena estado local reativo no componente. Quando o setter e chamado, agenda uma nova renderizacao com o valor atualizado.',
      ondeUsa: ['mobile/App.tsx', 'DomusContext.tsx', 'LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx', 'DomusWebPickerModal.tsx'],
      exemplo: `const [usuario, setUsuario] = useState<Usuario | null>(null);\nconst [abaAtiva, setAbaAtiva] = useState<AbaDomus>('Clientes');`
    },
    {
      nome: 'useEffect',
      categoria: 'React Nativo',
      origem: 'react',
      oQueFaz: 'Executa efeitos colaterais apos a renderizacao (busca de sessao, timers, limpeza de recursos, sincronizacao de titulo automatico e animacoes). O retorno da funcao limpa timers/listeners ao desmontar.',
      ondeUsa: ['DomusContext.tsx', 'LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx', 'DomusToast.tsx'],
      exemplo: `useEffect(() => {\n  return () => {\n    if (timerSucessoRef.current) clearTimeout(timerSucessoRef.current);\n  };\n}, []);`
    },
    {
      nome: 'useRef',
      categoria: 'React Nativo',
      origem: 'react',
      oQueFaz: 'Mantem uma referencia mutavel (.current) que persiste entre renderizacoes sem disparar re-render. No DOMUS, atua como guarda sincrona contra duplo envio (submetendoRef), controle de montagem (montadoRef) e referencia de timers.',
      ondeUsa: ['DomusContext.tsx', 'LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx', 'DomusToast.tsx'],
      exemplo: `const submetendoRef = useRef<boolean>(false);\nif (submetendoRef.current) return;\nsubmetendoRef.current = true;`
    },
    {
      nome: 'useMemo',
      categoria: 'React Nativo',
      origem: 'react',
      oQueFaz: 'Memoriza o resultado de calculos ou filtros caros entre renderizacoes, recalculando apenas quando as dependencias mudam (ex.: listas filtradas por busca/chip, metricas e presets de data).',
      ondeUsa: ['mobile/App.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx', 'DomusDateTimePresets.tsx', 'DomusWebPickerModal.tsx'],
      exemplo: `const clientesFiltrados = useMemo(() => {\n  const termo = busca.trim().toLowerCase();\n  return clientes.filter((c) => c.nomeCompleto.toLowerCase().includes(termo));\n}, [clientes, busca]);`
    },
    {
      nome: 'useCallback',
      categoria: 'React Nativo',
      origem: 'react',
      oQueFaz: 'Memoriza a referencia de funcoes/handlers para evitar recriacoes desnecessarias em filhos, FlashList (renderItem/keyExtractor) e dependencias de useEffect.',
      ondeUsa: ['DomusContext.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx', 'DomusDateTimePresets.tsx'],
      exemplo: `const keyExtractor = useCallback((item: Cliente) => String(item.id), []);`
    },
    {
      nome: 'useContext',
      categoria: 'React Nativo',
      origem: 'react',
      oQueFaz: 'Le o valor atual de um Context React sem prop drilling. No DOMUS, e encapsulado pelo hook customizado useDomus() dentro de DomusContext.tsx.',
      ondeUsa: ['mobile/src/context/DomusContext.tsx'],
      exemplo: `const context = useContext(DomusContext);`
    },
    {
      nome: 'useDomus',
      categoria: 'Customizado (DOMUS)',
      origem: 'mobile/src/context/DomusContext.tsx',
      oQueFaz: 'Hook de dominio que entrega sessao JWT, usuario autenticado, listas (clientes, imoveis, agendamentos, avisos), acoes REST e feedback global (toast/erro). Lanca erro explicito se usado fora de <DomusProvider>.',
      ondeUsa: ['mobile/App.tsx', 'LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx'],
      exemplo: `const { usuario, clientes, criarCliente, mostrarToast } = useDomus();`
    },
    {
      nome: 'useSafeState',
      categoria: 'Customizado (DOMUS)',
      origem: 'mobile/src/utils/safeHooks.ts',
      oQueFaz: 'Wrapper sobre React.useState com try/catch para "Invalid hook call". Permite que primitivas UI (como DomusHeader, DomusInput e InlineConfirmButton) sejam chamadas diretamente como funcoes em testes unitarios legados sem quebrar.',
      ondeUsa: ['DomusHeader.tsx', 'DomusInput.tsx', 'InlineConfirmButton.tsx'],
      exemplo: `const [logoErro, setLogoErro] = useSafeState<boolean>(false);`
    },
    {
      nome: 'useSafeRef',
      categoria: 'Customizado (DOMUS)',
      origem: 'mobile/src/utils/safeHooks.ts',
      oQueFaz: 'Wrapper sobre React.useRef que retorna { current: initialValue } como fallback caso o componente seja executado fora da arvore React durante testes unitarios.',
      ondeUsa: ['InlineConfirmButton.tsx'],
      exemplo: `const timerRef = useSafeRef<NodeJS.Timeout | null>(null);`
    },
    {
      nome: 'useSafeEffect',
      categoria: 'Customizado (DOMUS)',
      origem: 'mobile/src/utils/safeHooks.ts',
      oQueFaz: 'Wrapper sobre React.useEffect que vira no-op silencioso quando o componente e invocado como funcao pura fora do ciclo de montagem do React.',
      ondeUsa: ['InlineConfirmButton.tsx'],
      exemplo: `useSafeEffect(() => {\n  return () => { if (timerRef.current) clearTimeout(timerRef.current); };\n}, []);`
    },
    {
      nome: 'useSharedValue',
      categoria: 'Reanimated (UI Thread)',
      origem: 'react-native-reanimated',
      oQueFaz: 'Cria um valor reativo que vive na UI thread (60fps) sem passar pela bridge JS nem causar re-render React. Controla posicao (translateY), escala e opacidade de animacoes e gestos.',
      ondeUsa: ['DomusToast.tsx', 'AtendimentosScreen.tsx'],
      exemplo: `const translateY = useSharedValue(visivel ? 0 : -80);\nconst opacity = useSharedValue(visivel ? 1 : 0);`
    },
    {
      nome: 'useAnimatedStyle',
      categoria: 'Reanimated (UI Thread)',
      origem: 'react-native-reanimated',
      oQueFaz: 'Worklet que deriva estilos animados diretamente na UI thread a partir de SharedValues, garantindo fluidez em gestos de arrastar do Toast e do Bottom Sheet.',
      ondeUsa: ['DomusToast.tsx', 'AtendimentosScreen.tsx'],
      exemplo: `const animatedStyle = useAnimatedStyle(() => ({\n  transform: [{ translateY: translateY.value }, { scale: scale.value }],\n  opacity: opacity.value,\n}));`
    },
    {
      nome: 'useReducedMotion',
      categoria: 'Reanimated (UI Thread)',
      origem: 'react-native-reanimated',
      oQueFaz: 'Detecta se o usuario ativou "Reduzir movimento" nas configuracoes de acessibilidade do sistema operacional para desativar ou simplificar springs e transicoes.',
      ondeUsa: ['DomusToast.tsx', 'AtendimentosScreen.tsx'],
      exemplo: `const reducedMotion = useReducedMotion();`
    },
    {
      nome: 'useSafeAreaInsets',
      categoria: 'Layout / Safe Area',
      origem: 'react-native-safe-area-context',
      oQueFaz: 'Retorna as margens seguras do aparelho (top, bottom, left, right) para evitar que elementos flutuantes fiquem sob o notch, Dynamic Island ou barra de gestos.',
      ondeUsa: ['DomusToast.tsx'],
      exemplo: `const insets = useSafeAreaInsets();\n// Posiciona o toast abaixo da status bar/notch: top: insets.top + 8`
    }
  ],
  testingAndBuild: {
    jestConfigArquivo: 'mobile/jest.config.js',
    jestResumo: 'Usa preset ts-jest com testEnvironment: "node" (muito rapido, sem emulador) e moduleNameMapper redirecionando todas as bibliotecas nativas para mobile/src/__mocks__/.',
    mocks: [
      { arquivo: 'react-native.ts', papel: 'Simula View, Text, Pressable, TextInput, ScrollView, Modal, Platform, Linking e StyleSheet em Node.' },
      { arquivo: 'react-native-reanimated.ts', papel: 'Fornece useSharedValue, withSpring, withTiming, useReducedMotion, runOnJS e Animated.View sincronos.' },
      { arquivo: 'react-native-gesture-handler.ts', papel: 'Simula Gesture.Pan() encadeavel e GestureDetector para testes de Toast e Bottom Sheet.' },
      { arquivo: 'flash-list.ts', papel: 'Renderiza itens de data usando renderItem e ListEmptyComponent sem virtualizacao nativa.' },
      { arquivo: 'datetimepicker.ts', papel: 'Stub de @react-native-community/datetimepicker para testar callbacks de selecao.' },
      { arquivo: 'expo-haptics.ts', papel: 'Espioes jest.fn() para selectionAsync, impactAsync e notificationAsync.' },
      { arquivo: 'expo-constants.ts', papel: 'Simula hostUri para testar deteccao de IP LAN em domusApi.ts.' },
      { arquivo: 'expo-vector-icons.ts', papel: 'Stub de Ionicons renderizavel na arvore de teste.' },
      { arquivo: 'react-native-safe-area-context.ts', papel: 'Fornece SafeAreaProvider, SafeAreaView e insets fixos via useSafeAreaInsets.' },
      { arquivo: 'fileMock.ts', papel: 'Retorna string/objeto stub ao importar imagens como assets/logo.png.' }
    ],
    suites: [
      { arquivo: 'loginScreen.spec.tsx', foco: 'Alternancia Entrar/Cadastro, validacoes de CPF/senha/email, auto-login e toggle de visibilidade.' },
      { arquivo: 'cadastrosScreens.spec.tsx', foco: 'ClientesScreen: mascaras, canais, imoveis de interesse, cadastro e filtro da lista.' },
      { arquivo: 'imoveisEAtendimentos.spec.tsx', foco: 'ImoveisScreen e AtendimentosScreen: chips de tipo/finalidade/status, metricas, filtros e Bottom Sheet.' },
      { arquivo: 'agendarScreen.spec.tsx', foco: 'Pre-selecao, ordenacao por interesse, titulo automatico, criacao de agendamento e Google Calendar.' },
      { arquivo: 'agendarValidation.spec.tsx', foco: 'Regras RN08 (imovel + data/hora em VISITA), RN10 (cliente obrigatorio) e validacao de data/hora.' },
      { arquivo: 'dateTimePicker.spec.tsx', foco: 'DomusDateTimePresets, DomusWebPickerModal e integracao com DateTimePicker nativo.' },
      { arquivo: 'components.spec.tsx', foco: 'DomusHeader, DomusNavBar, DomusButton, DomusInput, AvisoBanner e InlineConfirmButton.' },
      { arquivo: 'novasTelasEPrimitivas.spec.tsx', foco: 'Primitivas UI, estados loading/success, feedback nao-bloqueante e contratos visuais.' },
      { arquivo: 'domusApi.spec.ts', foco: 'interpretarDataHora, normalizarApiUrl, timeout/AbortController, HTTP 401 e payloads REST.' },
      { arquivo: 'themeAndTypes.spec.ts', foco: 'Consistencia de tokens DOMUS_THEME, DOMUS_SPACING e tipos de dominio.' }
    ],
    buildFiles: [
      { arquivo: 'mobile/package.json', papel: 'React 19.3, React Native 0.88.1, Expo ~58.0.23, scripts start/test/typecheck/build:apk/export:web.' },
      { arquivo: 'mobile/app.json', papel: 'Bundle ID Android com.domus.mobile, permissoes INTERNET/ACCESS_NETWORK_STATE, icone e splash #FFE099.' },
      { arquivo: 'mobile/eas.json', papel: 'Perfis EAS Build: development (client interno), preview (APK direto) e production (AAB).' }
    ]
  }
};

window.DOMUS_FLOWS_DATA = [
  {
    id: 'flow-boot',
    titulo: '1. Boot do App e Auto-Deteccao da API',
    resumo: 'Como o app descobre o IP do backend na rede local, recupera o token JWT salvo e sincroniza os dados iniciais.',
    steps: [
      { camada: 'Entry / App', arquivo: 'mobile/App.tsx', acao: 'DomusProvider monta com verificarSessaoInicial=true; DomusAppContent exibe ActivityIndicator ("Verificando sessao...") enquanto inicializando === true.' },
      { camada: 'Contexto', arquivo: 'mobile/src/context/DomusContext.tsx', acao: 'useEffect registra callback onUnauthorized e chama domusApi.inicializar() seguido de domusApi.obterUsuarioLogado().' },
      { camada: 'Servico HTTP', arquivo: 'mobile/src/services/domusApi.ts', acao: 'Le @domus:api_base_url no DomusStorage ou resolve via EXPO_PUBLIC_API_URL / window.location.hostname / Constants.expoConfig.hostUri (IP LAN porta 3000).' },
      { camada: 'Persistencia', arquivo: 'mobile/src/services/storage.ts', acao: 'Busca @domus:access_token no AsyncStorage (ou MemoryStorageDriver). Remove tokens legados domus-mock-token-*.' },
      { camada: 'Backend NestJS', arquivo: 'backend/src/auth/auth.controller.ts', acao: 'GET /api/auth/me passa pelo JwtAuthGuard global, valida o JWT e retorna o objeto Usuario ativo.' },
      { camada: 'Sincronizacao', arquivo: 'mobile/src/context/DomusContext.tsx', acao: 'Se user existir, dispara recarregarDados() com 5 requisicoes paralelas via Promise.all e libera a aba Clientes.' }
    ]
  },
  {
    id: 'flow-login',
    titulo: '2. Login ou Criar Conta (Corretor)',
    resumo: 'Fluxo de entrada do usuario nao autenticado ate o carregamento completo da carteira.',
    steps: [
      { camada: 'Tela Login', arquivo: 'mobile/src/screens/LoginScreen.tsx', acao: 'Valida localmente campos vazios, e-mail, CPF (11 digitos se preenchido) e senha >= 6 chars. Trava submetendoRef contra duplo clique.' },
      { camada: 'Contexto', arquivo: 'mobile/src/context/DomusContext.tsx', acao: 'No modo Criar Conta chama cadastrarUsuario (POST /api/usuarios) e em seguida login(); no modo Entrar chama login() direto.' },
      { camada: 'Servico HTTP', arquivo: 'mobile/src/services/domusApi.ts', acao: 'POST /api/auth/login (rota @Public()) envia { login, senha }. Ao receber accessToken + usuario, grava o JWT em @domus:access_token.' },
      { camada: 'Backend + Prisma', arquivo: 'backend/prisma/schema.prisma', acao: 'AuthService verifica senhaHash (bcryptjs) na tabela Usuario, atualiza ultimoLogin e assina o token JWT.' },
      { camada: 'App Shell', arquivo: 'mobile/App.tsx', acao: 'setUsuario(res.usuario) faz App.tsx trocar LoginScreen pelo shell autenticado e DomusToast mostra "Login realizado com sucesso".' }
    ]
  },
  {
    id: 'flow-cliente',
    titulo: '3. Cadastrar Cliente + Interesses -> Atalho Agendar',
    resumo: 'Cadastro de cliente com mascara, vinculacao N:N de imoveis e salto direto para agendamento.',
    steps: [
      { camada: 'Tela Clientes', arquivo: 'mobile/src/screens/ClientesScreen.tsx', acao: 'Usuario preenche inputs (mascarados por formatarCpfCnpj e formatarTelefone), seleciona canalPrincipal e marca imoveisInteresseIds.' },
      { camada: 'Validacao Client', arquivo: 'mobile/src/services/domusApi.ts', acao: 'criarCliente() exige nomeCompleto e valida se cpfDocumento limpo possui 11 (CPF) ou 14 (CNPJ) digitos.' },
      { camada: 'Backend + Prisma', arquivo: 'backend/prisma/schema.prisma', acao: 'POST /api/clientes cria registro na tabela Cliente e conecta imoveisInteresse (relacao N:N "InteresseClienteImovel").' },
      { camada: 'Sincronizacao', arquivo: 'mobile/src/context/DomusContext.tsx', acao: 'recarregarDados() atualiza clientes e imoveis em memoria; ClientesScreen mostra "Cadastrado!" por 2.5s e toast verde.' },
      { camada: 'Atalho entre Abas', arquivo: 'mobile/App.tsx', acao: 'Tocar em "Agendar Visita / Retorno" no ClienteCardItem chama handleAgendarCliente -> preenche clientePreSelecionadoId e muda abaAtiva para "Agendar".' }
    ]
  },
  {
    id: 'flow-agendar',
    titulo: '4. Agendar Visita (RN08 + RN10 + Google Calendar RN16)',
    resumo: 'Caminho critico de criacao de compromisso com ordenacao de interesses e integracao externa.',
    steps: [
      { camada: 'Tela Agendar', arquivo: 'mobile/src/screens/AgendarScreen.tsx', acao: 'Pre-seleciona cliente, ordena imoveis de interesse do cliente no topo (idsImoveisInteresseCliente) e gera titulo automatico.' },
      { camada: 'Data e Hora', arquivo: 'mobile/src/components/DomusDateTimePresets.tsx', acao: 'Usuario escolhe atalho rapido (ex: Amanha 14:00), digita com mascara ou abre DateTimePicker (nativo) / DomusWebPickerModal (Web).' },
      { camada: 'Regras RN08/RN10', arquivo: 'mobile/src/screens/AgendarScreen.tsx', acao: 'Valida clienteId obrigatorio (RN10) e, se tipo === "VISITA", exige imovelId, data e hora validos (RN08).' },
      { camada: 'API + Banco', arquivo: 'backend/src/agendamentos/agendamentos.controller.ts', acao: 'POST /api/agendamentos valida DTO, salva Agendamento no SQLite e gera googleCalendarUrl se sincronizarGoogleCalendar === true (RN16).' },
      { camada: 'Link Externo', arquivo: 'mobile/src/utils/googleCalendarLink.ts', acao: 'validarUrlGoogleCalendarHttps() garante https:; abrirUrlGoogleCalendar() abre no app/navegador ou exibe botao de fallback manual no banner.' }
    ]
  },
  {
    id: 'flow-sheet',
    titulo: '5. Bottom Sheet: Programar Retorno (RN09) ou Concluir (RN12)',
    resumo: 'Acoes de pos-atendimento dentro de AtendimentosScreen com baixa automatica de avisos.',
    steps: [
      { camada: 'Lista + Gesto', arquivo: 'mobile/src/screens/AtendimentosScreen.tsx', acao: 'Toque em "Visualizar Detalhes" abre Modal com Animated.View controlada por Gesture.Pan() (Reanimated worklets).' },
      { camada: 'Programar Retorno', arquivo: 'mobile/src/services/domusApi.ts', acao: 'Modo retorno envia POST /api/agendamentos/:id/programar-retorno com data YYYY-MM-DD, hora e proximaAcao (cria registro com agendamentoOrigemId).' },
      { camada: 'Concluir (RN12)', arquivo: 'mobile/src/services/domusApi.ts', acao: 'Modo concluir envia PATCH /api/agendamentos/:id/concluir com observacaoConclusao; backend marca CONCLUIDO e da baixa nos Avisos pendentes.' },
      { camada: 'Refresh Global', arquivo: 'mobile/src/context/DomusContext.tsx', acao: 'recarregarDados() atualiza lista de agendamentos, cards de metricas e contadores do AvisoBanner.' }
    ]
  },
  {
    id: 'flow-401',
    titulo: '6. Expiracao de Sessao (401) e Recuperacao de Rede',
    resumo: 'Como o app lida com token expirado ou backend temporariamente inacessivel sem perder estabilidade.',
    steps: [
      { camada: 'Falha de Rede', arquivo: 'mobile/src/services/domusApi.ts', acao: 'Se fetch falhar ou AbortController estourar 8000ms, marca apiOnlineReal = false e lanca erro amigavel exibido no banner app-api-error-banner.' },
      { camada: 'Retry Seguro', arquivo: 'mobile/App.tsx', acao: 'Botao "Tentar novamente" no banner dispara recarregarDados() sem sair da tela atual.' },
      { camada: 'HTTP 401', arquivo: 'mobile/src/services/domusApi.ts', acao: 'Em rotas privadas, resposta 401 remove @domus:access_token do storage e invoca onUnauthorizedCallback().' },
      { camada: 'Reset de Estado', arquivo: 'mobile/src/context/DomusContext.tsx', acao: 'Callback limpa usuario, clientes, imoveis, agendamentos, retorna abaAtiva para "Clientes" e exibe DomusToast de erro.' }
    ]
  }
];

window.DOMUS_STACK_DATA = [
  { id: 'react-native', nome: 'React 19 + React Native 0.88', categoria: 'Base Mobile', oQueE: 'Framework de UI multiplataforma (Android, iOS e Web via react-native-web 0.21).', porqueUsado: 'Permite escrever telas e componentes uma unica vez em TypeScript e gerar APK Android ou bundle Web.', ondeVer: ['mobile/package.json', 'mobile/App.tsx'] },
  { id: 'expo', nome: 'Expo ~58 + expo-constants', categoria: 'Base Mobile', oQueE: 'Plataforma e runtime sobre React Native com APIs prontas, Metro bundler e EAS Build.', porqueUsado: 'Facilita execucao no Expo Go/LAN (Constants.expoConfig.hostUri descobre o IP do servidor) e build de APK via eas.json.', ondeVer: ['mobile/app.json', 'mobile/eas.json', 'mobile/src/services/domusApi.ts'] },
  { id: 'context-api', nome: 'React Context API (DomusContext)', categoria: 'Estado', oQueE: 'Provedor centralizado de estado reativo e acoes assincronas sem Redux/Zustand.', porqueUsado: 'Para 4 abas compartilhando clientes, imoveis, agendamentos e avisos, Context + hooks mantem a arquitetura simples e testavel.', ondeVer: ['mobile/src/context/DomusContext.tsx'] },
  { id: 'flash-list', nome: '@shopify/flash-list 2.3', categoria: 'Performance UI', oQueE: 'Lista de alta performance que recicla celulas nativas com estimatedItemSize.', porqueUsado: 'Evita lentidao em carteiras grandes de clientes, imoveis e atendimentos em aparelhos Android intermediarios.', ondeVer: ['mobile/src/screens/ClientesScreen.tsx', 'mobile/src/screens/ImoveisScreen.tsx', 'mobile/src/screens/AtendimentosScreen.tsx'] },
  { id: 'reanimated', nome: 'React Native Reanimated 4.7', categoria: 'Animacao / Gestos', oQueE: 'Motor de animacoes 60/120fps rodando em worklets na UI thread.', porqueUsado: 'Anima DomusToast e o Bottom Sheet de AtendimentosScreen respeitando useReducedMotion do sistema.', ondeVer: ['mobile/src/components/DomusToast.tsx', 'mobile/src/screens/AtendimentosScreen.tsx', 'mobile/src/utils/motion.ts'] },
  { id: 'gesture-handler', nome: 'React Native Gesture Handler 3.3', categoria: 'Animacao / Gestos', oQueE: 'Reconhecedor nativo de gestos (Gesture.Pan + GestureDetector).', porqueUsado: 'Permite arrastar o Bottom Sheet com fisica de rubberband/inercia e dispensar o DomusToast deslizando para cima.', ondeVer: ['mobile/App.tsx', 'mobile/src/components/DomusToast.tsx', 'mobile/src/screens/AtendimentosScreen.tsx'] },
  { id: 'haptics', nome: 'expo-haptics 58', categoria: 'UX Tatil', oQueE: 'Feedback vibratorio nativo (selection, light, medium, success, error).', porqueUsado: 'Da resposta tatil em chips, abas, confirmacao em 2 cliques e submissoes, com try/catch silencioso na Web.', ondeVer: ['mobile/src/utils/haptics.ts'] },
  { id: 'datetimepicker', nome: '@react-native-community/datetimepicker + Web Picker', categoria: 'Entrada de Dados', oQueE: 'Seletor nativo Android/iOS pareado com DomusWebPickerModal para navegadores.', porqueUsado: 'Garante escolha visual de data e hora tanto no celular quanto no Expo Web.', ondeVer: ['mobile/src/screens/AgendarScreen.tsx', 'mobile/src/components/DomusWebPickerModal.tsx'] },
  { id: 'vector-icons', nome: '@expo/vector-icons (Ionicons)', categoria: 'Visual', oQueE: 'Biblioteca vetorial Ionicons embutida no Expo.', porqueUsado: 'Substitui emojis por icones vetoriais nitidos em headers, abas, chips, banners e inputs.', ondeVer: ['mobile/src/components/DomusHeader.tsx', 'mobile/src/components/DomusNavBar.tsx'] },
  { id: 'safe-area', nome: 'react-native-safe-area-context', categoria: 'Layout', oQueE: 'Provedor e hook useSafeAreaInsets para respeitar notch, Dynamic Island e barras do sistema.', porqueUsado: 'Evita que header, botoes e o DomusToast flutuante fiquem sobrepostos a barra de status.', ondeVer: ['mobile/App.tsx', 'mobile/src/components/DomusToast.tsx'] },
  { id: 'async-storage', nome: 'AsyncStorage + MemoryStorageDriver', categoria: 'Persistencia', oQueE: 'Armazenamento chave-valor assincrono com fallback automatico em memoria.', porqueUsado: 'Persiste JWT e URL da API no dispositivo e continua funcionando em testes Node sem modulo nativo.', ondeVer: ['mobile/src/services/storage.ts'] },
  { id: 'design-tokens', nome: 'Design Tokens (DOMUS_THEME)', categoria: 'Arquitetura UI', oQueE: 'Dicionario tipado com as const para cores, espacamentos, raios, sombras e tipografia.', porqueUsado: 'Mantem identidade visual uniforme entre todas as 5 telas e os 9 componentes.', ondeVer: ['mobile/src/theme/tokens.ts'] },
  { id: 'memoization', nome: 'React.memo + useCallback + useMemo', categoria: 'Performance UI', oQueE: 'Memoizacao de itens de lista, filtros derivados e handlers.', porqueUsado: 'Impede que digitar em um campo de busca ou formulario re-renderize todos os cards da FlashList.', ondeVer: ['mobile/src/screens/ClientesScreen.tsx', 'mobile/src/screens/AtendimentosScreen.tsx'] },
  { id: 'safe-hooks', nome: 'useSafeState / useSafeRef / useSafeEffect', categoria: 'Testabilidade', oQueE: 'Wrappers tolerantes a chamadas fora do ciclo normal de renderizacao React.', porqueUsado: 'Permite compatibilidade com testes unitarios legados que invocam componentes funcionais diretamente.', ondeVer: ['mobile/src/utils/safeHooks.ts'] },
  { id: 'abort-fetch', nome: 'Fetch + AbortController + Timeout', categoria: 'Rede', oQueE: 'Cliente HTTP sem Axios, com timeout de 8s (5s no ping) e tratamento centralizado de HTTP 401.', porqueUsado: 'Evita telas presas esperando servidor offline na rede Wi-Fi e mantem bundle enxuto.', ondeVer: ['mobile/src/services/domusApi.ts'] },
  { id: 'linking-https', nome: 'Linking HTTPS + Fallback Android 11+', categoria: 'Integracao Externa', oQueE: 'Validacao estrita de URL https: antes de abrir links do Google Calendar no SO.', porqueUsado: 'Protege contra esquemas inseguros e oferece botao manual se canOpenURL retornar false no Android 11+.', ondeVer: ['mobile/src/utils/googleCalendarLink.ts'] },
  { id: 'formatters', nome: 'Formatters e Validadores PT-BR', categoria: 'Dominio', oQueE: 'Funcoes puras de mascara e validacao de CPF/CNPJ, telefone, moeda BRL, data e hora.', porqueUsado: 'Centraliza regras de formatacao e evita datas invalidas como 31/02 antes mesmo da requisicao.', ondeVer: ['mobile/src/utils/formatters.ts'] },
  { id: 'typescript', nome: 'TypeScript 6 (Mobile) / 5.7 (Backend)', categoria: 'Linguagem', oQueE: 'Tipagem estatica estrita com generics (ex: OpcaoChip<T>) e interfaces de dominio.', porqueUsado: 'Detecta divergencias de contrato entre telas, Context e API durante npm run typecheck.', ondeVer: ['mobile/src/types/domus.ts', 'mobile/src/screens/ImoveisScreen.tsx'] },
  { id: 'jest-mocks', nome: 'Jest 30 + ts-jest + Mocks Nativos', categoria: 'Qualidade', oQueE: 'Suite de testes em ambiente Node com 10 mocks mapeados em jest.config.js.', porqueUsado: 'Roda os 10 arquivos *.spec.ts(x) em segundos tanto localmente quanto no GitHub Actions.', ondeVer: ['mobile/jest.config.js'] },
  { id: 'nestjs', nome: 'NestJS 11 + ValidationPipe + Swagger', categoria: 'Backend', oQueE: 'Framework modular TypeScript com DTOs validados (whitelist + forbidNonWhitelisted) e docs em /api/docs.', porqueUsado: 'Estrutura endpoints REST por dominio (auth, usuarios, clientes, imoveis, agendamentos, avisos).', ondeVer: ['backend/src/main.ts', 'backend/src/app.module.ts'] },
  { id: 'jwt-guards', nome: 'JWT + Guards Globais (@Public / @Roles)', categoria: 'Seguranca', oQueE: 'JwtAuthGuard e RolesGuard aplicados globalmente via APP_GUARD no AppModule.', porqueUsado: 'Protege todas as rotas por padrao; apenas /auth/login, /status e POST /usuarios usam @Public().', ondeVer: ['backend/src/app.module.ts'] },
  { id: 'prisma-sqlite', nome: 'Prisma ORM 6 + SQLite', categoria: 'Banco de Dados', oQueE: 'Schema declarativo com 5 modelos relacionais e migracoes versionadas em SQLite.', porqueUsado: 'Zero configuracao externa de banco para rodar local, em Docker ou no CI.', ondeVer: ['backend/prisma/schema.prisma'] },
  { id: 'docker-lan-ci', nome: 'Docker Compose + host-lan.js + GitHub Actions', categoria: 'Infra & DevOps', oQueE: 'Containerizacao do backend, script de exposicao na rede Wi-Fi para o APK e 2 pipelines de CI/Seguranca.', porqueUsado: 'Permite testar o APK no celular fisico na mesma LAN e garante typecheck, lint, testes e npm audit em todo push.', ondeVer: ['docker-compose.yml', 'scripts/host-lan.js'] }
];

window.DOMUS_BACKEND_DATA = {
  pipeline: [
    { id: 'pipe-main', etapa: '1. Bootstrap & Prefixo', arquivo: 'backend/src/main.ts', resumo: 'Prefixo global /api, CORS habilitado, ValidationPipe (whitelist, forbidNonWhitelisted, transform) e Swagger em /api/docs. Escuta em 0.0.0.0:3000.' },
    { id: 'pipe-jwt', etapa: '2. JwtAuthGuard (APP_GUARD)', arquivo: 'backend/src/app.module.ts', resumo: 'Intercepta toda requisicao. Libera rotas com @Public(); caso contrario valida Authorization: Bearer <JWT> via Passport.' },
    { id: 'pipe-roles', etapa: '3. RolesGuard (APP_GUARD)', arquivo: 'backend/src/app.module.ts', resumo: 'Verifica @Roles(...) do controller/rota contra os perfis do usuario autenticado (CORRETOR, CADASTRADOR).' },
    { id: 'pipe-ctrl', etapa: '4. Controller + DTO', arquivo: 'backend/src/app.module.ts', resumo: 'Roteia para Usuarios, Auth, Clientes, Imoveis, Agendamentos ou Avisos com payload ja validado pelo class-validator.' },
    { id: 'pipe-prisma', etapa: '5. Service + PrismaService -> SQLite', arquivo: 'backend/prisma/schema.prisma', resumo: 'Aplica regras de negocio (RN08-RN16) e persiste no banco SQLite via Prisma Client.' }
  ],
  endpoints: [
    { modulo: 'Status', metodo: 'GET', rota: '/api/status', acesso: '@Public()', mobileApi: 'Healthcheck manual / Swagger', tela: 'Infra' },
    { modulo: 'Auth', metodo: 'POST', rota: '/api/auth/login', acesso: '@Public()', mobileApi: 'domusApi.login()', tela: 'LoginScreen' },
    { modulo: 'Auth', metodo: 'GET', rota: '/api/auth/me', acesso: 'JWT', mobileApi: 'domusApi.obterUsuarioLogado()', tela: 'App.tsx (Boot)' },
    { modulo: 'Auth', metodo: 'PATCH', rota: '/api/auth/alterar-senha', acesso: 'JWT', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Usuarios', metodo: 'POST', rota: '/api/usuarios', acesso: '@Public()', mobileApi: 'domusApi.cadastrarUsuario()', tela: 'LoginScreen (Cadastro)' },
    { modulo: 'Usuarios', metodo: 'GET', rota: '/api/usuarios', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Usuarios', metodo: 'GET', rota: '/api/usuarios/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Usuarios', metodo: 'PATCH', rota: '/api/usuarios/:id', acesso: 'CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Usuarios', metodo: 'DELETE', rota: '/api/usuarios/:id', acesso: 'CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Clientes', metodo: 'POST', rota: '/api/clientes', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.criarCliente()', tela: 'ClientesScreen' },
    { modulo: 'Clientes', metodo: 'GET', rota: '/api/clientes', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.listarClientes()', tela: 'ClientesScreen / Context' },
    { modulo: 'Clientes', metodo: 'GET', rota: '/api/clientes/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Clientes', metodo: 'PATCH', rota: '/api/clientes/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Clientes', metodo: 'POST', rota: '/api/clientes/:id/imoveis-interesse', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.vincularImoveisInteresse()', tela: 'domusApi' },
    { modulo: 'Clientes', metodo: 'DELETE', rota: '/api/clientes/:id/imoveis-interesse/:imovelId', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Clientes', metodo: 'DELETE', rota: '/api/clientes/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Imoveis', metodo: 'POST', rota: '/api/imoveis', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.criarImovel()', tela: 'ImoveisScreen' },
    { modulo: 'Imoveis', metodo: 'GET', rota: '/api/imoveis', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.listarImoveis()', tela: 'ImoveisScreen / Context' },
    { modulo: 'Imoveis', metodo: 'GET', rota: '/api/imoveis/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Imoveis', metodo: 'PATCH', rota: '/api/imoveis/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Imoveis', metodo: 'DELETE', rota: '/api/imoveis/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Agendamentos', metodo: 'POST', rota: '/api/agendamentos', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.criarAgendamento()', tela: 'AgendarScreen' },
    { modulo: 'Agendamentos', metodo: 'GET', rota: '/api/agendamentos', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.listarAgendamentos()', tela: 'AtendimentosScreen / Context' },
    { modulo: 'Agendamentos', metodo: 'GET', rota: '/api/agendamentos/visao-geral', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.obterVisaoGeral()', tela: 'DomusContext' },
    { modulo: 'Agendamentos', metodo: 'GET', rota: '/api/agendamentos/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Agendamentos', metodo: 'POST', rota: '/api/agendamentos/:id/programar-retorno', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.programarRetorno()', tela: 'AtendimentosScreen (Sheet)' },
    { modulo: 'Agendamentos', metodo: 'PATCH', rota: '/api/agendamentos/:id/concluir', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.concluirAgendamento()', tela: 'AtendimentosScreen (Sheet)' },
    { modulo: 'Agendamentos', metodo: 'POST', rota: '/api/agendamentos/:id/sincronizar-google-calendar', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.sincronizarGoogleCalendar()', tela: 'AtendimentosScreen (Sheet)' },
    { modulo: 'Agendamentos', metodo: 'PATCH', rota: '/api/agendamentos/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Agendamentos', metodo: 'DELETE', rota: '/api/agendamentos/:id', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Avisos', metodo: 'GET', rota: '/api/avisos/proximos', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.obterAvisosProximos() / testarConexao()', tela: 'AtendimentosScreen / AvisoBanner' },
    { modulo: 'Avisos', metodo: 'POST', rota: '/api/avisos/disparar', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.dispararAvisos()', tela: 'domusApi' },
    { modulo: 'Avisos', metodo: 'GET', rota: '/api/avisos', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'Backend pronto', tela: '-' },
    { modulo: 'Avisos', metodo: 'PATCH', rota: '/api/avisos/:id/dispensar', acesso: 'CORRETOR, CADASTRADOR', mobileApi: 'domusApi.dispensarAviso()', tela: 'domusApi' }
  ],
  prismaModels: [
    {
      nome: 'Usuario',
      papel: 'Corretores e cadastradores autenticados via JWT.',
      campos: ['id (PK)', 'nome', 'login (@unique)', 'cpf (@unique?)', 'email (@unique)', 'senhaHash', 'perfis (CSV, default CORRETOR)', 'ativo', 'ultimoLogin?'],
      relacoes: ['1:N Imovel (CorretorCaptador)', '1:N Agendamento (CorretorAgendamento)', '1:N Aviso']
    },
    {
      nome: 'Cliente',
      papel: 'Leads, compradores e proprietarios com canal principal de contato.',
      campos: ['id (PK)', 'nomeCompleto', 'cpfDocumento (@unique)', 'tipoDocumento (CPF|CNPJ)', 'telefone', 'celular?', 'email?', 'canalPrincipalContato', 'observacoes?'],
      relacoes: ['1:N Imovel (ProprietarioImovel)', 'N:N Imovel (InteresseClienteImovel)', '1:N Agendamento (onDelete: Cascade)']
    },
    {
      nome: 'Imovel',
      papel: 'Unidades da carteira imobiliaria com dados fisicos, valor e status.',
      campos: ['id (PK)', 'numeroInscricao (@unique?)', 'tipoImovel', 'finalidade', 'endereco', 'bairro?', 'numero?', 'areaTotal?', 'comodos', 'banheiros', 'valor', 'statusImovel', 'proprietarioId?', 'corretorCaptadorId?'],
      relacoes: ['N:1 Cliente (proprietario, SetNull)', 'N:1 Usuario (corretorCaptador, SetNull)', 'N:N Cliente (clientesInteressados)', '1:N Agendamento (SetNull)']
    },
    {
      nome: 'Agendamento',
      papel: 'Visitas, retornos e atendimentos com historico encadeado e sync Google Calendar.',
      campos: ['id (PK)', 'titulo', 'tipo (VISITA|RETORNO|ATENDIMENTO)', 'status (PENDENTE|CONFIRMADO|CONCLUIDO|CANCELADO)', 'dataHora?', 'duracaoMinutos (60)', 'proximaAcao?', 'sincronizarGoogleCalendar', 'googleCalendarUrl?', 'clienteId', 'imovelId?', 'corretorId?', 'agendamentoOrigemId?'],
      relacoes: ['N:1 Cliente (Cascade)', 'N:1 Imovel (SetNull)', 'N:1 Usuario (SetNull)', 'Auto-relacao 1:N HistoricoRetorno', '1:N Aviso (Cascade)']
    },
    {
      nome: 'Aviso',
      papel: 'Alertas de compromissos proximos, retornos atrasados e tarefas sem data.',
      campos: ['id (PK)', 'tipoAviso (COMPROMISSO_PROXIMO|RETORNO_ATRASADO|TAREFA_SEM_DATA)', 'titulo', 'mensagem', 'status (PENDENTE|DISPENSADO)', 'agendamentoId', 'usuarioId?', 'disparadoEm', 'dispensadoEm?'],
      relacoes: ['N:1 Agendamento (Cascade)', 'N:1 Usuario (SetNull)', '@@unique([agendamentoId, tipoAviso])']
    }
  ],
  infra: [
    {
      nome: 'Docker Compose (docker-compose.yml)',
      arquivo: 'docker-compose.yml',
      resumo: 'Sobe o servico domus-backend na porta 3000, monta ./backend/prisma:/app/prisma para persistir dev.db no host e monitora saude com healthcheck em /api/avisos/proximos.'
    },
    {
      nome: 'Exposicao na Rede Local (scripts/host-lan.js)',
      arquivo: 'scripts/host-lan.js',
      resumo: 'Detecta o IPv4 da interface Wi-Fi/LAN via os.networkInterfaces(), imprime a URL da API/Swagger e inicia npm run start:dev no backend para o APK ou Expo Go conectar sem cabo.'
    },
    {
      nome: 'Pipelines GitHub Actions (.github/workflows)',
      arquivo: 'backend/src/main.ts',
      resumo: 'ci.yml roda jobs backend (typecheck, lint, build, prisma:migrate:deploy, unit tests, E2E) e mobile (typecheck, jest --ci --runInBand). ci-security.yml adiciona npm audit --audit-level=low em push, PR e toda segunda-feira.'
    }
  ]
};
