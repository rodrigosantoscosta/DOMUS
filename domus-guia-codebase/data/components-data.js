// Dados estruturados dos 9 componentes UI de mobile/src/components/
window.DOMUS_COMPONENTS_DATA = [
  {
    id: 'DomusHeader',
    nome: 'DomusHeader',
    arquivo: 'mobile/src/components/DomusHeader.tsx',
    linhas: '1-209',
    categoria: 'Navegacao / Shell',
    resumo: 'Cabecalho superior fixo com logotipo (e fallback vetorial), titulo DOMUS, badge com o nome do usuario autenticado e botao Sair.',
    usadoEm: ['mobile/App.tsx'],
    oQueUsa: ['SafeAreaView', 'Image com fallback onError -> Ionicons', 'useSafeState (safeHooks)', 'Pressable com hitSlop e minHeight: 44'],
    porqueExiste: 'Garante barra superior consistente em todas as abas e evita quebra caso o asset logo.png falhe ao carregar ou em testes unitarios fora do bundler.',
    props: [
      { nome: 'titulo', tipo: 'string', padrao: "'DOMUS'", papel: 'Titulo principal exibido ao lado da marca.' },
      { nome: 'usuarioNome', tipo: 'string?', padrao: 'undefined', papel: 'Exibe o badge com icone person-circle-outline e nome do corretor.' },
      { nome: 'onLogout', tipo: '() => void', padrao: 'undefined', papel: 'Renderiza o botao Sair em vermelho suave quando fornecido.' },
      { nome: 'style', tipo: 'StyleProp<ViewStyle>', padrao: 'undefined', papel: 'Sobrescrita opcional do container SafeAreaView.' }
    ],
    tecnologias: ['react-native', 'safe-area', 'vector-icons', 'safe-hooks'],
    snippet: `const [logoErro, setLogoErro] = useSafeState<boolean>(false);
...
{!logoErro ? (
  <Image source={domusLogo} style={styles.brandLogo} onError={() => setLogoErro(true)} />
) : (
  <Ionicons name="home" size={20} color={DOMUS_THEME.primary} testID="icon-brand-home" />
)}`
  },
  {
    id: 'DomusNavBar',
    nome: 'DomusNavBar',
    arquivo: 'mobile/src/components/DomusNavBar.tsx',
    linhas: '1-150',
    categoria: 'Navegacao / Shell',
    resumo: 'Bottom Tab Bar com 4 abas fixas (Agendar, Imoveis, Atendimentos, Clientes), indicador superior terracota e haptic de selecao.',
    usadoEm: ['mobile/App.tsx'],
    oQueUsa: ['DOMUS_TABS array tipado', 'Ionicons (outline vs preenchido)', 'triggerSelectionHaptic', 'accessibilityRole="tab" + accessibilityState={{ selected }}'],
    porqueExiste: 'Substitui bibliotecas pesadas de navegacao por uma barra deterministica, leve e facil de testar em Jest.',
    props: [
      { nome: 'abaAtiva', tipo: 'AbaDomus', padrao: "'Agendar'", papel: 'Controla qual aba recebe barra superior #EA580C e icone ativo.' },
      { nome: 'onSelectTab', tipo: '(aba: AbaDomus) => void', padrao: 'undefined', papel: 'Disparado apos triggerSelectionHaptic() ao tocar em uma aba.' },
      { nome: 'style', tipo: 'StyleProp<ViewStyle>', padrao: 'undefined', papel: 'Estilos extras no container inferior.' }
    ],
    tecnologias: ['react-native', 'haptics', 'vector-icons'],
    snippet: `export const DOMUS_TABS: TabConfig[] = [
  { id: 'Agendar', label: 'Agendar', iconName: 'calendar-outline', iconActive: 'calendar' },
  { id: 'Imoveis', label: 'Imoveis', iconName: 'business-outline', iconActive: 'business' },
  { id: 'Atendimentos', label: 'Atendimentos', iconName: 'clipboard-outline', iconActive: 'clipboard' },
  { id: 'Clientes', label: 'Clientes', iconName: 'people-outline', iconActive: 'people' },
];`
  },
  {
    id: 'DomusButton',
    nome: 'DomusButton',
    arquivo: 'mobile/src/components/DomusButton.tsx',
    linhas: '1-263',
    categoria: 'Formulario / Acao',
    resumo: 'Botao principal do Design System com 4 variantes (primary, secondary, danger, outline), spinner de loading, estado success verde e escala tatil.',
    usadoEm: ['LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AtendimentosScreen.tsx'],
    oQueUsa: ['Pressable com scale(0.98)', 'ActivityIndicator', 'Ionicons checkmark-circle', 'accessibilityState={{ disabled, busy }}'],
    porqueExiste: 'Centraliza altura minima de 50px, hitSlop, feedback de carregamento e confirmacao positiva ("Cadastrado!") sem duplicar logica nas telas.',
    props: [
      { nome: 'title / label', tipo: 'string?', padrao: "''", papel: 'Texto do botao (aceita title ou label por compatibilidade).' },
      { nome: 'variant', tipo: "'primary' | 'secondary' | 'danger' | 'outline'", padrao: "'primary'", papel: 'Define paleta de fundo, borda e texto.' },
      { nome: 'loading / loadingLabel', tipo: 'boolean / string?', padrao: 'false', papel: 'Bloqueia cliques e exibe ActivityIndicator + texto opcional.' },
      { nome: 'success / successLabel', tipo: 'boolean / string?', padrao: 'false', papel: 'Exibe fundo verde #16A34A com checkmark-circle.' },
      { nome: 'disabled', tipo: 'boolean', padrao: 'false', papel: 'Aplica opacidade 0.55 e impede onPress.' },
      { nome: 'icon', tipo: 'React.ReactNode', padrao: 'undefined', papel: 'Icone a esquerda no estado padrao.' }
    ],
    tecnologias: ['react-native', 'design-tokens', 'vector-icons'],
    snippet: `const isBloqueado = disabled || loading;
...
{loading ? (
  <ActivityIndicator size="small" color={getIndicatorColor()} />
) : success ? (
  <Ionicons name="checkmark-circle" size={18} color={DOMUS_THEME.surface} />
) : (
  <Text>{buttonText}</Text>
)}`
  },
  {
    id: 'DomusInput',
    nome: 'DomusInput',
    arquivo: 'mobile/src/components/DomusInput.tsx',
    linhas: '1-214',
    categoria: 'Formulario / Entrada',
    resumo: 'Campo de texto padronizado com rotulo, borda de foco terracota, mensagem de erro inline, helperText e slot rightElement.',
    usadoEm: ['LoginScreen.tsx', 'ClientesScreen.tsx', 'ImoveisScreen.tsx', 'AgendarScreen.tsx', 'AtendimentosScreen.tsx'],
    oQueUsa: ['TextInputProps estendido', 'useSafeState para focado', 'Platform.OS === "web" outlineStyle: "none"', 'accessibilityRole="alert" para erro'],
    porqueExiste: 'Padroniza altura minima (48px), contraste de bordas (#E2E8F0 -> #EA580C no foco -> #DC2626 no erro) e permite embutir icones interativos (olho de senha, calendario, relogio) via rightElement.',
    props: [
      { nome: 'label', tipo: 'string?', padrao: 'undefined', papel: 'Rotulo acima do campo e accessibilityLabel.' },
      { nome: 'error', tipo: 'string?', padrao: 'undefined', papel: 'Aplica borda/fundo vermelho e exibe texto de alerta abaixo.' },
      { nome: 'helperText', tipo: 'string?', padrao: 'undefined', papel: 'Texto auxiliar discreto quando nao ha erro.' },
      { nome: 'rightElement', tipo: 'React.ReactNode?', padrao: 'undefined', papel: 'Renderiza um container flexRow envolvendo TextInput + elemento a direita.' },
      { nome: '...rest', tipo: 'TextInputProps', padrao: '-', papel: 'Repassa value, onChangeText, keyboardType, multiline, etc.' }
    ],
    tecnologias: ['react-native', 'safe-hooks', 'design-tokens'],
    snippet: `<View style={[styles.inputComIconeWrapper, focado && styles.inputFocado, error ? styles.inputError : null]}>
  <TextInput style={[styles.inputSemBorda, inputStyle, style]} ... />
  <View style={styles.rightElementWrapper}>{rightElement}</View>
</View>`
  },
  {
    id: 'DomusToast',
    nome: 'DomusToast',
    arquivo: 'mobile/src/components/DomusToast.tsx',
    linhas: '1-274',
    categoria: 'Feedback Nao-Bloqueante',
    resumo: 'Notificacao flutuante no topo com entrada spring, auto-dismiss de 3.2s e gesto de arrastar para cima para dispensar.',
    usadoEm: ['mobile/App.tsx', 'AgendarScreen.tsx (fallback)'],
    oQueUsa: ['react-native-reanimated (useSharedValue, withSpring, withTiming, useReducedMotion, runOnJS)', 'react-native-gesture-handler (Gesture.Pan)', 'useSafeAreaInsets', 'projectVelocity'],
    porqueExiste: 'Substitui alerts bloqueantes por um toast de alto contraste que respeita SafeArea (notch), acessibilidade (reducedMotion) e gestos na UI thread.',
    props: [
      { nome: 'visivel', tipo: 'boolean', padrao: '-', papel: 'Dispara animacao de entrada/saida e inicia timer.' },
      { nome: 'mensagem', tipo: 'string | null', padrao: '-', papel: 'Texto (ate 3 linhas) exibido no toast.' },
      { nome: 'tipo', tipo: "'sucesso' | 'erro' | 'info'", padrao: "'info'", papel: 'Define cor (#1B5E20, #B71C1C ou #0D47A1) e icone.' },
      { nome: 'durationMs', tipo: 'number', padrao: '3200', papel: 'Tempo para fechar automaticamente (com timer.unref()).' },
      { nome: 'onDismiss', tipo: '() => void', padrao: '-', papel: 'Callback chamado apos a animacao de saida via runOnJS.' }
    ],
    tecnologias: ['reanimated', 'gesture-handler', 'safe-area', 'haptics'],
    snippet: `const projected = translateY.get() + projectVelocity(e.velocityY);
if (projected < -24 || e.velocityY < -300) {
  translateY.set(withTiming(-80, { duration: 150, easing: EASE_OUT }, () => {
    runOnJS(onDismiss)();
  }));
}`
  },
  {
    id: 'AvisoBanner',
    nome: 'AvisoBanner',
    arquivo: 'mobile/src/components/AvisoBanner.tsx',
    linhas: '1-198',
    categoria: 'Feedback Nao-Bloqueante',
    resumo: 'Card ambar no topo de AtendimentosScreen resumindo compromissos proximos, atrasados e tarefas sem data com botao fechar.',
    usadoEm: ['AtendimentosScreen.tsx'],
    oQueUsa: ['Ionicons', 'MENSAGEM_BANNER_AVISOS (tokens.ts)', 'triggerLightImpact', 'Pills condicionais'],
    porqueExiste: 'Materializa o sistema de avisos de 48h do diagnostico de forma visivel, mas dispensavel sem interromper o fluxo.',
    props: [
      { nome: 'visivel', tipo: 'boolean', padrao: 'true', papel: 'Quando false retorna null.' },
      { nome: 'mensagem', tipo: 'string', padrao: 'MENSAGEM_BANNER_AVISOS', papel: 'Texto principal do lembrete.' },
      { nome: 'totalProximos', tipo: 'number', padrao: '0', papel: 'Pill ambar com pluralizacao automatica.' },
      { nome: 'totalAtrasados', tipo: 'number', padrao: '0', papel: 'Exibida apenas se > 0 (vermelho).' },
      { nome: 'totalSemData', tipo: 'number', padrao: '0', papel: 'Exibida apenas se > 0 (slate).' },
      { nome: 'onFechar', tipo: '() => void', padrao: 'undefined', papel: 'Exibe botao fechar 44x44 quando informado.' }
    ],
    tecnologias: ['react-native', 'haptics', 'design-tokens'],
    snippet: `<View style={[styles.pill, styles.pillProximos]}>
  <Ionicons name="time-outline" size={12} color="#B45309" />
  <Text style={styles.pillProximosText}>
    {\`\${totalProximos} \${totalProximos === 1 ? 'Proximo' : 'Proximos'}\`}
  </Text>
</View>`
  },
  {
    id: 'DomusDateTimePresets',
    nome: 'DomusDateTimePresets',
    arquivo: 'mobile/src/components/DomusDateTimePresets.tsx',
    linhas: '1-200',
    categoria: 'Data e Hora',
    resumo: 'Chips de atalho rapido em 1 toque para datas relativas (Hoje, Amanha, +3 dias, +7 dias) e horarios comerciais (09h as 17h).',
    usadoEm: ['AgendarScreen.tsx', 'AtendimentosScreen.tsx'],
    oQueUsa: ['adicionarDiasDataBr (formatters.ts)', 'useMemo', 'triggerSelectionHaptic', 'fontVariant: ["tabular-nums"]'],
    porqueExiste: 'Reduz o atrito de digitacao no celular: o corretor preenche data e hora comuns com dois toques do polegar.',
    props: [
      { nome: 'dataAtual / horaAtual', tipo: 'string', padrao: "''", papel: 'Destaca o chip correspondente quando o valor coincide.' },
      { nome: 'onSelectData / onSelectHora', tipo: '(val: string) => void', padrao: 'undefined', papel: 'Disparados ao tocar nos chips.' },
      { nome: 'mostrarData / mostrarHora', tipo: 'boolean', padrao: 'true', papel: 'Permite ocultar uma das secoes.' },
      { nome: 'testIDPrefix', tipo: 'string', padrao: "'agendar'", papel: 'Prefixo para testIDs de container.' }
    ],
    tecnologias: ['formatters', 'haptics', 'memoization'],
    snippet: `const presetsData = useMemo(() => [
  { id: 'hoje', label: 'Hoje', valor: adicionarDiasDataBr(0) },
  { id: 'amanha', label: 'Amanha', valor: adicionarDiasDataBr(1) },
  { id: '3dias', label: '+3 dias', valor: adicionarDiasDataBr(3) },
  { id: '7dias', label: '+7 dias', valor: adicionarDiasDataBr(7) },
], []);`
  },
  {
    id: 'DomusWebPickerModal',
    nome: 'DomusWebPickerModal',
    arquivo: 'mobile/src/components/DomusWebPickerModal.tsx',
    linhas: '1-571',
    categoria: 'Data e Hora',
    resumo: 'Modal customizado exclusivo para Expo Web (Platform.OS === "web") com grade de calendario mensal e seletor de horario com ajuste +-15m.',
    usadoEm: ['AgendarScreen.tsx', 'AtendimentosScreen.tsx'],
    oQueUsa: ['Modal transparente RN', 'gerarDiasCalendarioMes', 'ajustarMinutosHoraBr', 'HORARIOS_COMERCIAIS (18 slots)'],
    porqueExiste: 'O @react-native-community/datetimepicker e voltado a Android/iOS; na Web, esse modal entrega experiencia equivalente com datas DD/MM/AAAA e horarios comerciais.',
    props: [
      { nome: 'visivel', tipo: 'boolean', padrao: '-', papel: 'Controla exibicao do Modal.' },
      { nome: 'tipo', tipo: "'date' | 'time'", padrao: '-', papel: 'Alterna entre grade de calendario e painel de horario.' },
      { nome: 'valorAtual', tipo: 'string', padrao: '-', papel: 'Valor inicial sincronizado ao abrir.' },
      { nome: 'onConfirmar', tipo: '(novoValor: string) => void', padrao: '-', papel: 'Retorna DD/MM/AAAA ou HH:MM selecionado.' },
      { nome: 'onFechar', tipo: '() => void', padrao: '-', papel: 'Fecha no backdrop, Cancelar ou onRequestClose.' }
    ],
    tecnologias: ['react-native', 'formatters', 'haptics'],
    snippet: `const diasGrade = useMemo(() => gerarDiasCalendarioMes(ano, mes), [ano, mes]);
...
const handleAjustarHora = useCallback((deltaMin: number) => {
  triggerLightImpact();
  setHoraTemp((prev) => ajustarMinutosHoraBr(prev, deltaMin));
}, []);`
  },
  {
    id: 'InlineConfirmButton',
    nome: 'InlineConfirmButton',
    arquivo: 'mobile/src/components/InlineConfirmButton.tsx',
    linhas: '1-191',
    categoria: 'Seguranca de Acao / UX',
    resumo: 'Botao de confirmacao em 2 toques no proprio elemento (sem popup/confirm modal) com reset automatico apos 3.5s.',
    usadoEm: ['Componente reutilizavel da biblioteca UI (testado em components.spec.tsx e novasTelasEPrimitivas.spec.tsx)'],
    oQueUsa: ['useSafeState, useSafeRef, useSafeEffect', 'setTimeout com timer.unref()', 'triggerLightImpact (1o toque) + triggerMediumImpact (confirmacao)'],
    porqueExiste: 'Evita window.confirm/Alert.alert em acoes destrutivas ou sensiveis, exigindo um segundo toque consciente dentro da janela de timeoutMs.',
    props: [
      { nome: 'label', tipo: 'string', padrao: '-', papel: 'Texto inicial do botao.' },
      { nome: 'confirmLabel', tipo: 'string', padrao: "'Toque para confirmar'", papel: 'Texto exibido apos o primeiro toque.' },
      { nome: 'onConfirm', tipo: '() => void', padrao: '-', papel: 'Executado apenas no segundo toque dentro do timeout.' },
      { nome: 'variant', tipo: "'danger' | 'warning' | 'neutral'", padrao: "'danger'", papel: 'Esquema visual inicial.' },
      { nome: 'timeoutMs', tipo: 'number', padrao: '3500', papel: 'Tempo ate cancelar automaticamente o estado confirming.' }
    ],
    tecnologias: ['safe-hooks', 'haptics', 'design-tokens'],
    snippet: `if (!confirming) {
  limparTimer();
  setConfirming(true);
  triggerLightImpact();
  timerRef.current = setTimeout(() => setConfirming(false), timeoutMs);
} else {
  limparTimer();
  setConfirming(false);
  triggerMediumImpact();
  onConfirm();
}`
  }
];
