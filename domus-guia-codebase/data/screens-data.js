// Dados estruturados para o Raio-X das 5 telas e do App Shell do DOMUS Mobile
window.DOMUS_SCREENS_DATA = [
  {
    id: 'shell',
    titulo: 'App Shell',
    subtitulo: 'Orquestracao raiz, boot de sessao e navegacao por abas',
    arquivo: 'mobile/App.tsx',
    linhas: '1-236',
    resumo: 'Ponto de entrada visual do app. Envolve toda a arvore em GestureHandlerRootView, SafeAreaProvider e DomusProvider, decidindo entre splash de carregamento, LoginScreen ou o shell autenticado com header fixo, banner de erro de rede, tela da aba ativa, barra inferior e toast global.',
    submodos: [
      { id: 'autenticado', label: 'Autenticado (Shell)' },
      { id: 'boot', label: 'Boot / Verificando Sessao' }
    ],
    hotspots: [
      {
        id: 'shell-header',
        numero: 1,
        nome: 'Cabecalho Fixo (DomusHeader)',
        componente: 'DomusHeader',
        arquivo: 'mobile/src/components/DomusHeader.tsx',
        linhas: '29-108',
        resumo: 'Barra superior fixa com o logotipo DOMUS, o nome do corretor autenticado e o botao Sair.',
        oQueRepresenta: 'Identidade visual persistente e controle rapido de encerramento de sessao em todas as 4 abas.',
        comoFunciona: 'Recebe usuarioNome e onLogout de DomusAppContent (mobile/App.tsx:107-111). Ao sair, App.tsx limpa clientePreSelecionadoId e imovelPreSelecionadoId antes de chamar domus.logout().',
        propsEEstados: [
          'titulo: "DOMUS"',
          'usuarioNome: usuario.nome (vindo de useDomus())',
          'onLogout: handleLogout (limpa pre-selecoes e encerra sessao)'
        ],
        tecnologias: ['react-native', 'safe-area', 'vector-icons', 'safe-hooks'],
        regrasDeNegocio: ['Sessao autenticada via JWT armazenado em AsyncStorage'],
        snippet: `<DomusHeader
  titulo="DOMUS"
  usuarioNome={usuario.nome}
  onLogout={handleLogout}
/>`
      },
      {
        id: 'shell-error-banner',
        numero: 2,
        nome: 'Banner de Erro de API',
        componente: 'View + Pressable (app-api-error-banner)',
        arquivo: 'mobile/App.tsx',
        linhas: '114-138',
        resumo: 'Faixa vermelha nao-bloqueante exibida abaixo do header quando erro != null no DomusContext.',
        oQueRepresenta: 'Sinalizacao nao-bloqueante de falha de sincronizacao com o backend sem travar o uso do app.',
        comoFunciona: 'Renderizado condicionalmente quando erro esta preenchido. Oferece o botao "Tentar novamente" com area de toque minima de 44px que chama recarregarDados() em paralelo via Promise.all.',
        propsEEstados: [
          'erro: string | null (estado global do DomusContext)',
          'recarregarDados: () => Promise<void>',
          'accessibilityRole="alert"'
        ],
        tecnologias: ['react-native', 'context-api', 'vector-icons'],
        regrasDeNegocio: ['Feedback nao-bloqueante sem window.alert ou modal travando a tela'],
        snippet: `{erro ? (
  <View style={styles.apiErrorBanner} testID="app-api-error-banner" accessibilityRole="alert">
    <View style={styles.apiErrorRow}>
      <Ionicons name="cloud-offline-outline" size={18} color={DOMUS_THEME.danger} />
      <Text style={styles.apiErrorText}>{erro}</Text>
    </View>
    <Pressable onPress={() => recarregarDados()} style={styles.apiErrorBtn}>
      <Text style={styles.apiErrorBtnText}>Tentar novamente</Text>
    </Pressable>
  </View>
) : null}`
      },
      {
        id: 'shell-content',
        numero: 3,
        nome: 'Slot Dinamico da Aba Ativa',
        componente: 'DomusAppContent (useMemo telaAtiva)',
        arquivo: 'mobile/App.tsx',
        linhas: '57-75 e 140-142',
        resumo: 'Area central flex: 1 que alterna entre ClientesScreen, ImoveisScreen, AgendarScreen e AtendimentosScreen.',
        oQueRepresenta: 'Roteamento leve baseado em estado (abaAtiva no DomusContext) sem dependencia pesada de React Navigation.',
        comoFunciona: 'Um switch memoizado em useMemo instancia apenas a tela correspondente a abaAtiva. Tambem repassa callbacks handleAgendarCliente e handleAgendarImovel para preencher clientePreSelecionadoId/imovelPreSelecionadoId ao saltar para Agendar.',
        propsEEstados: [
          'abaAtiva: "Agendar" | "Imoveis" | "Atendimentos" | "Clientes"',
          'clientePreSelecionadoId: number | undefined',
          'imovelPreSelecionadoId: number | undefined'
        ],
        tecnologias: ['react-native', 'context-api', 'memoization'],
        regrasDeNegocio: ['Atalho direto de Cliente ou Imovel para novo Agendamento'],
        snippet: `const telaAtiva = useMemo(() => {
  switch (abaAtiva) {
    case 'Clientes':
      return <ClientesScreen onAgendarCliente={handleAgendarCliente} />;
    case 'Imoveis':
      return <ImoveisScreen onAgendarImovel={handleAgendarImovel} />;
    case 'Agendar':
      return <AgendarScreen clientePreSelecionadoId={clientePreSelecionadoId} imovelPreSelecionadoId={imovelPreSelecionadoId} />;
    case 'Atendimentos':
      return <AtendimentosScreen onNovoAgendamento={() => setAbaAtiva('Agendar')} />;
  }
}, [abaAtiva, clientePreSelecionadoId, imovelPreSelecionadoId, setAbaAtiva]);`
      },
      {
        id: 'shell-navbar',
        numero: 4,
        nome: 'Barra Inferior (DomusNavBar)',
        componente: 'DomusNavBar',
        arquivo: 'mobile/src/components/DomusNavBar.tsx',
        linhas: '38-91',
        resumo: 'Barra de navegacao inferior com 4 abas: Agendar, Imoveis, Atendimentos e Clientes.',
        oQueRepresenta: 'Navegacao principal com foco na ergonomia de polegar (altura minima 54px por aba e feedback tatil).',
        comoFunciona: 'Itera sobre DOMUS_TABS, destaca a aba ativa com barra superior terracota (#EA580C) e icone preenchido, dispara triggerSelectionHaptic() e chama setAbaAtiva.',
        propsEEstados: [
          'abaAtiva: AbaDomus',
          'onSelectTab: setAbaAtiva',
          'DOMUS_TABS: configuracao estatica de ids, labels e icones'
        ],
        tecnologias: ['react-native', 'haptics', 'vector-icons'],
        regrasDeNegocio: ['Acesso em 1 toque as 4 rotinas comerciais do corretor'],
        snippet: `<DomusNavBar abaAtiva={abaAtiva} onSelectTab={setAbaAtiva} />`
      },
      {
        id: 'shell-toast',
        numero: 5,
        nome: 'Toast Flutuante Global (DomusToast)',
        componente: 'DomusToast',
        arquivo: 'mobile/src/components/DomusToast.tsx',
        linhas: '39-223',
        resumo: 'Notificacao flutuante animada no topo da tela controlada pelo estado toast do DomusContext.',
        oQueRepresenta: 'Canal unico de confirmacoes e alertas temporarios (sucesso, erro ou info) sem sobreposicao entre telas.',
        comoFunciona: 'Renderizado tanto no estado nao-autenticado quanto no autenticado em App.tsx. Usa Reanimated (withSpring/withTiming) e Gesture.Pan() para o usuario arrastar para cima e fechar.',
        propsEEstados: [
          'visivel: !!toast',
          'mensagem: toast?.texto || null',
          'tipo: "sucesso" | "erro" | "info"',
          'onDismiss: fecharToast'
        ],
        tecnologias: ['reanimated', 'gesture-handler', 'safe-area', 'haptics'],
        regrasDeNegocio: ['Auto-dismiss em 3200ms com timer.unref() seguro para testes'],
        snippet: `<DomusToast
  visivel={!!toast}
  mensagem={toast?.texto || null}
  tipo={toast?.tipo}
  onDismiss={fecharToast || (() => {})}
/>`
      }
    ]
  },
  {
    id: 'login',
    titulo: 'LoginScreen',
    subtitulo: 'Autenticacao JWT e auto-cadastro de corretores',
    arquivo: 'mobile/src/screens/LoginScreen.tsx',
    linhas: '1-600',
    resumo: 'Tela inicial exibida quando usuario === null no DomusContext. Permite alternar entre o modo "Entrar" (login com usuario ou e-mail) e "Criar Conta" (cadastro publico com perfil CORRETOR e login automatico em seguida).',
    submodos: [
      { id: 'entrar', label: 'Modo Entrar' },
      { id: 'cadastro', label: 'Modo Criar Conta' }
    ],
    hotspots: [
      {
        id: 'login-brand',
        numero: 1,
        nome: 'Cabecalho da Marca DOMUS',
        componente: 'brandSection (Image + Ionicons fallback)',
        arquivo: 'mobile/src/screens/LoginScreen.tsx',
        linhas: '231-259',
        resumo: 'Apresenta o logotipo dentro de um card terracota suave, titulo DOMUS e subtitulo institucional.',
        oQueRepresenta: 'Ancoragem visual imediata antes do formulario de autenticacao.',
        comoFunciona: 'Tenta carregar assets/logo.png; se onError disparar, seta logoErro = true e exibe o icone home do Ionicons como fallback resiliente.',
        propsEEstados: ['logoErro: boolean (useState)'],
        tecnologias: ['react-native', 'design-tokens', 'vector-icons'],
        regrasDeNegocio: [],
        snippet: `{!logoErro ? (
  <Image source={domusLogo} style={styles.logoImage} resizeMode="contain" onError={() => setLogoErro(true)} />
) : (
  <Ionicons name="home" size={28} color={DOMUS_THEME.primary} testID="login-icon-fallback" />
)}`
      },
      {
        id: 'login-segmented',
        numero: 2,
        nome: 'Seletor Segmentado (Entrar / Criar Conta)',
        componente: 'segmentedRow (Pressable)',
        arquivo: 'mobile/src/screens/LoginScreen.tsx',
        linhas: '76-81 e 263-306',
        resumo: 'Alterna o formulario exibido entre login tradicional e registro de nova conta.',
        oQueRepresenta: 'Separacao clara de fluxos dentro do mesmo card sem empilhar navegacao extra.',
        comoFunciona: 'Chama alternarModo("entrar" | "cadastro"), dispara triggerSelectionHaptic() e limpa erroLocal para evitar erros antigos de um modo aparecerem no outro.',
        propsEEstados: [
          'modo: "entrar" | "cadastro"',
          'accessibilityState={{ selected: modo === ... }}'
        ],
        tecnologias: ['react-native', 'haptics'],
        regrasDeNegocio: ['Cadastro publico disponivel direto no app para novos corretores'],
        snippet: `const alternarModo = (novoModo: ModoAuth) => {
  if (novoModo === modo) return;
  void triggerSelectionHaptic();
  setModo(novoModo);
  setErroLocal(null);
};`
      },
      {
        id: 'login-error',
        numero: 3,
        nome: 'Caixa de Erro Inline',
        componente: 'errorBox (login-error-box)',
        arquivo: 'mobile/src/screens/LoginScreen.tsx',
        linhas: '308-324',
        resumo: 'Bloco vermelho suave exibido no topo do card quando ha falha de validacao local ou erro HTTP da API.',
        oQueRepresenta: 'Feedback inline imediato sem popup bloqueante.',
        comoFunciona: 'Sempre que o usuario altera qualquer campo de entrada, o callback limpa erroLocal automaticamente (if (erroLocal) setErroLocal(null)).',
        propsEEstados: ['erroLocal: string | null'],
        tecnologias: ['react-native', 'design-tokens', 'vector-icons'],
        regrasDeNegocio: ['Validacao previa de campos vazios, formato de e-mail, CPF de 11 digitos e senha >= 6 chars'],
        snippet: `{erroLocal ? (
  <View style={styles.errorBox} testID="login-error-box" accessibilityRole="alert">
    <View style={styles.errorHeaderRow}>
      <Ionicons name="alert-circle-outline" size={18} color={DOMUS_THEME.danger} />
      <Text style={styles.errorText}>{erroLocal}</Text>
    </View>
  </View>
) : null}`
      },
      {
        id: 'login-inputs',
        numero: 4,
        nome: 'Campos Controlados (DomusInput)',
        componente: 'DomusInput + toggleSenhaButton',
        arquivo: 'mobile/src/screens/LoginScreen.tsx',
        linhas: '205-220 e 326-446',
        resumo: 'Conjunto de inputs para login (identificador + senha) ou cadastro (nome, login, e-mail, CPF opcional, senha e confirmacao).',
        oQueRepresenta: 'Entrada de credenciais com mascaramento automatico de CPF e alternancia de visibilidade de senha.',
        comoFunciona: 'Usa rightElement do DomusInput para embutir o botao de olho (mostrarSenha) dentro da borda do input. No cadastro, aplica formatarCpfCnpj(text).slice(0, 14) no campo CPF.',
        propsEEstados: [
          'identificador, senhaLogin (modo entrar)',
          'nome, loginUsuario, email, cpf, senhaCadastro, confirmarSenha (modo cadastro)',
          'mostrarSenha: boolean'
        ],
        tecnologias: ['react-native', 'formatters', 'haptics'],
        regrasDeNegocio: ['CPF no cadastro e opcional; se informado, exige 11 digitos'],
        snippet: `<DomusInput
  label="Senha"
  value={senhaLogin}
  onChangeText={(text) => { setSenhaLogin(text); if (erroLocal) setErroLocal(null); }}
  secureTextEntry={!mostrarSenha}
  rightElement={toggleSenhaButton('btn-toggle-senha')}
  testID="input-login-senha"
/>`
      },
      {
        id: 'login-submit',
        numero: 5,
        nome: 'Botao Principal e Trava Anti-Duplo-Clique',
        componente: 'DomusButton + submetendoRef',
        arquivo: 'mobile/src/screens/LoginScreen.tsx',
        linhas: '88-203 e 356-462',
        resumo: 'Executa POST /auth/login ou POST /usuarios seguido de login automatico.',
        oQueRepresenta: 'Protecao contra envios duplicados e transicao fluida pos-cadastro.',
        comoFunciona: 'Antes de chamar domus.login ou domus.cadastrarUsuario, checa submetendoRef.current || enviando. No cadastro, envia perfis: ["CORRETOR"] e tenta autenticar automaticamente; se o auto-login falhar, muda para a aba Entrar ja preenchendo o login.',
        propsEEstados: [
          'enviando: boolean',
          'submetendoRef: useRef<boolean>(false)'
        ],
        tecnologias: ['context-api', 'abort-fetch', 'haptics'],
        regrasDeNegocio: ['Contas publicas recebem perfil CORRETOR; senha minima de 6 caracteres'],
        snippet: `await domus.cadastrarUsuario({
  nome: nomeLimpo, login: loginLimpo, email: emailLimpo,
  cpf: cpfLimpo || undefined, senha: senhaCadastro, confirmarSenha,
  perfis: ['CORRETOR'],
});
await domus.login({ loginOuEmail: loginLimpo, senha: senhaCadastro });`
      }
    ]
  },
  {
    id: 'clientes',
    titulo: 'ClientesScreen',
    subtitulo: 'Cadastro completo, vinculo de imoveis de interesse e lista rapida',
    arquivo: 'mobile/src/screens/ClientesScreen.tsx',
    linhas: '1-1034',
    resumo: 'Primeira aba padrao apos login. Combina formulario de cadastro de cliente (com mascaras e chips de canal/imoveis) no topo e lista pesquisavel com FlashList + atalho direto para agendar visita/retorno.',
    submodos: [],
    hotspots: [
      {
        id: 'clientes-form',
        numero: 1,
        nome: 'Formulario de Cadastro + Mascaras',
        componente: 'formCard + DomusInput',
        arquivo: 'mobile/src/screens/ClientesScreen.tsx',
        linhas: '475-563',
        resumo: 'Campos Nome Completo, CPF/CNPJ, Telefone, E-mail e Observacoes com feedback inline de erro/sucesso.',
        oQueRepresenta: 'Coleta padronizada dos dados do lead/cliente com formatacao em tempo real.',
        comoFunciona: 'CPF/CNPJ usa formatarCpfCnpj(text) e Telefone usa formatarTelefone(text). Os campos obrigatorios validam nome, CPF/CNPJ (11 ou 14 digitos no domusApi) e telefone antes da requisicao.',
        propsEEstados: [
          'nomeCompleto, cpfDocumento, telefone, email, observacoes',
          'erroLocal, sucessoLocal'
        ],
        tecnologias: ['react-native', 'formatters', 'design-tokens'],
        regrasDeNegocio: ['Nome, CPF/CNPJ e Telefone sao obrigatorios'],
        snippet: `<DomusInput
  label="CPF"
  value={cpfDocumento}
  onChangeText={(text) => { setCpfDocumento(formatarCpfCnpj(text)); setErroLocal(null); }}
  keyboardType="numeric"
  testID="input-cliente-cpf"
/>`
      },
      {
        id: 'clientes-canais',
        numero: 2,
        nome: 'Chips de Canal Principal (React.memo)',
        componente: 'CanalChipButton',
        arquivo: 'mobile/src/screens/ClientesScreen.tsx',
        linhas: '39-104 e 539-551',
        resumo: 'Seletor em chips para WHATSAPP (padrao), TELEFONE, REDE_SOCIAL, EMAIL e PRESENCIAL.',
        oQueRepresenta: 'Registro do canal preferido de contato do cliente.',
        comoFunciona: 'Cada chip e memoizado com React.memo para evitar re-renders desnecessarios ao digitar nos inputs acima. Tem minHeight: 44 para atender alvo de toque confortavel.',
        propsEEstados: [
          'canalPrincipal: CanalContato (padrao "WHATSAPP")',
          'CANAIS_CONTATO: lista fixa com id, label e icone Ionicons'
        ],
        tecnologias: ['react-native', 'memoization', 'haptics'],
        regrasDeNegocio: ['Canal principal ajuda o corretor a priorizar o retorno no meio certo'],
        snippet: `export const CanalChipButton = React.memo<CanalChipButtonProps>(
  ({ canal, selecionado, onPress }) => (
    <Pressable onPress={() => { triggerSelectionHaptic(); onPress(canal.id); }} ... />
  )
);`
      },
      {
        id: 'clientes-interesses',
        numero: 3,
        nome: 'Selecao de Imoveis de Interesse',
        componente: 'ScrollView nested + ImovelInteresseChip',
        arquivo: 'mobile/src/screens/ClientesScreen.tsx',
        linhas: '106-176 e 566-590',
        resumo: 'Lista rolavel interna exibindo os imoveis cadastrados para selecao multipla de interesse.',
        oQueRepresenta: 'Relacao N:N entre Cliente e Imovel no Prisma, usada depois para destacar imoveis no AgendarScreen.',
        comoFunciona: 'Usa nestedScrollEnabled para permitir rolar os chips dentro do ScrollView principal da tela. toggleImovelInteresse adiciona/remove o id do array imoveisInteresseIds.',
        propsEEstados: [
          'imoveisInteresseIds: number[]',
          'domus.imoveis: Imovel[]'
        ],
        tecnologias: ['react-native', 'memoization', 'formatters'],
        regrasDeNegocio: ['Vinculo opcional enviado em imoveisInteresseIds no POST /clientes'],
        snippet: `const toggleImovelInteresse = useCallback((imovelId: number) => {
  setImoveisInteresseIds((prev) =>
    prev.includes(imovelId) ? prev.filter((id) => id !== imovelId) : [...prev, imovelId]
  );
}, []);`
      },
      {
        id: 'clientes-submit',
        numero: 4,
        nome: 'Botao Cadastrar com Estado Success',
        componente: 'DomusButton + timerSucessoRef',
        arquivo: 'mobile/src/screens/ClientesScreen.tsx',
        linhas: '329-402 e 592-603',
        resumo: 'Submete o cliente para domus.criarCliente, limpa os campos e mostra "Cadastrado!" verde por 2.5s.',
        oQueRepresenta: 'Confirmacao visual tatil e nao-bloqueante no proprio botao de envio.',
        comoFunciona: 'Dispara triggerSuccessHaptic(), exibe toast global e seta sucessoBotao = true com setTimeout(..., 2500) guardado em timerSucessoRef e limpo no unmount.',
        propsEEstados: [
          'salvando: boolean',
          'sucessoBotao: boolean',
          'submetendoRef: useRef<boolean>'
        ],
        tecnologias: ['context-api', 'haptics'],
        regrasDeNegocio: ['Apos criar cliente, DomusContext chama recarregarDados() automaticamente'],
        snippet: `<DomusButton
  title="Cadastrar"
  loading={salvando}
  loadingLabel="Cadastrando..."
  success={sucessoBotao}
  successLabel="Cadastrado!"
  onPress={handleCadastrarCliente}
/>`
      },
      {
        id: 'clientes-list',
        numero: 5,
        nome: 'Busca + FlashList + Atalho Agendar',
        componente: 'FlashList + ClienteCardItem',
        arquivo: 'mobile/src/screens/ClientesScreen.tsx',
        linhas: '178-277, 404-436 e 606-645',
        resumo: 'Lista performatica com filtro instantaneo por nome, telefone, CPF ou e-mail e card rico com atalho.',
        oQueRepresenta: 'Carteira de clientes pronta para consulta e acao imediata de agendamento.',
        comoFunciona: 'clientesFiltrados usa useMemo. FlashList renderiza ClienteCardItem (estimatedItemSize={148}) com avatar de iniciais, canal, numero de imoveis vinculados e o botao "Agendar Visita / Retorno" que chama onAgendarCliente(cliente) para abrir Agendar ja preenchido.',
        propsEEstados: [
          'busca: string',
          'clientesFiltrados: Cliente[] (useMemo)',
          'onAgendarCliente: (cliente: Cliente) => void'
        ],
        tecnologias: ['flash-list', 'memoization', 'react-native'],
        regrasDeNegocio: ['Pull-to-refresh sincronizado via RefreshControl'],
        snippet: `<FlashList
  data={clientesFiltrados}
  renderItem={renderClienteItem}
  keyExtractor={keyExtractor}
  estimatedItemSize={148}
/>`
      }
    ]
  },
  {
    id: 'imoveis',
    titulo: 'ImoveisScreen',
    subtitulo: 'Cadastro tecnico de imoveis, seletores de dominio e carteira',
    arquivo: 'mobile/src/screens/ImoveisScreen.tsx',
    linhas: '1-1213',
    resumo: 'Segunda aba do app. Gerencia o cadastro detalhado de imoveis (tipo, finalidade, status, valor monetario, area, comodos, banheiros e proprietario) e exibe a carteira filtravel com atalho de visita.',
    submodos: [],
    hotspots: [
      {
        id: 'imoveis-form',
        numero: 1,
        nome: 'Campos Tecnicos e Mascara Monetaria',
        componente: 'formCard + formatarValorInput / parsearValor',
        arquivo: 'mobile/src/screens/ImoveisScreen.tsx',
        linhas: '107-130 e 580-690',
        resumo: '9 inputs cobrindo inscricao, endereco (obrigatorio), bairro, numero, complemento, valor, area, comodos e banheiros.',
        oQueRepresenta: 'Ficha imobiliaria completa com conversao segura entre texto formatado e numeros para a API.',
        comoFunciona: 'formatarValorInput remove nao-digitos e divide por 100 antes de chamar formatarMoedaBrl; no envio, parsearValor, parsearArea (troca virgula por ponto) e parsearInteiro convertem para float/int.',
        propsEEstados: [
          'numeroInscricao, endereco, bairro, numero, complemento',
          'valor (string formatada R$), areaTotal, comodos, banheiros'
        ],
        tecnologias: ['react-native', 'formatters'],
        regrasDeNegocio: ['Endereco e o unico campo textual obrigatorio no cadastro de imovel'],
        snippet: `function formatarValorInput(texto: string): string {
  const numeros = texto.replace(/\\D/g, '');
  if (!numeros) return '';
  return formatarMoedaBrl(Number(numeros) / 100);
}`
      },
      {
        id: 'imoveis-chips',
        numero: 2,
        nome: 'Chips Genericos (OpcaoChip<T>)',
        componente: 'OpcaoChip<T extends string>',
        arquivo: 'mobile/src/screens/ImoveisScreen.tsx',
        linhas: '45-96, 132-179 e 692-737',
        resumo: 'Componente generico reutilizado para selecionar Tipo (4), Finalidade (3) e Status do Imovel (5).',
        oQueRepresenta: 'Evita duplicacao de codigo usando TypeScript Generics para enums diferentes.',
        comoFunciona: 'OpcaoChip<T> aceita TIPOS_IMOVEL, FINALIDADES ou STATUS_IMOVEL. Cada status tambem possui mapas de cor (COR_STATUS, FUNDO_STATUS, BORDA_STATUS) usados nos cards.',
        propsEEstados: [
          'tipoImovel: "CASA" | "APARTAMENTO" | "TERRENO" | "COMERCIAL"',
          'finalidade: "VENDA" | "ALUGUEL" | "AMBOS"',
          'statusImovel: "DISPONIVEL" | "RESERVADO" | "VENDIDO" | "ALUGADO" | "INATIVO"'
        ],
        tecnologias: ['typescript', 'react-native', 'haptics'],
        regrasDeNegocio: ['Valores padrao: CASA, VENDA e DISPONIVEL'],
        snippet: `function OpcaoChip<T extends string>({ opcao, selecionado, onPress, testIDPrefix }: OpcaoChipProps<T>) {
  return (
    <Pressable testID={\`\${testIDPrefix}-\${opcao.id}\`} onPress={() => { triggerSelectionHaptic(); onPress(opcao.id); }} ... />
  );
}`
      },
      {
        id: 'imoveis-proprietario',
        numero: 3,
        nome: 'Vinculo de Proprietario (ProprietarioChip)',
        componente: 'ProprietarioChip',
        arquivo: 'mobile/src/screens/ImoveisScreen.tsx',
        linhas: '181-256 e 740-764',
        resumo: 'Permite escolher um cliente ja cadastrado como proprietario do imovel.',
        oQueRepresenta: 'Relacao N:1 Imovel -> Cliente ("ProprietarioImovel" no Prisma).',
        comoFunciona: 'toggleProprietario alterna proprietarioId entre o id clicado e null (selecao unica com possibilidade de desmarcar).',
        propsEEstados: [
          'proprietarioId: number | null',
          'domus.clientes: Cliente[]'
        ],
        tecnologias: ['react-native', 'memoization', 'haptics'],
        regrasDeNegocio: ['Opcional; se nao houver clientes cadastrados a secao nao aparece'],
        snippet: `const toggleProprietario = useCallback((clienteId: number) => {
  setProprietarioId((prev) => (prev === clienteId ? null : clienteId));
}, []);`
      },
      {
        id: 'imoveis-list',
        numero: 4,
        nome: 'Carteira de Imoveis + Atalho Visita',
        componente: 'FlashList + ImovelCardItem',
        arquivo: 'mobile/src/screens/ImoveisScreen.tsx',
        linhas: '258-369, 498-546 e 781-830',
        resumo: 'Busca multi-campo e FlashList com cards coloridos por status e botao "Agendar Visita".',
        oQueRepresenta: 'Visao consolidada da carteira com acao rapida para agendar visita ao imovel.',
        comoFunciona: 'imoveisFiltrados filtra por tipo, endereco, bairro, inscricao, nome do proprietario e valor. O botao "Agendar Visita" chama onAgendarImovel(imovel), pre-selecionando o imovel na aba Agendar.',
        propsEEstados: [
          'busca: string',
          'imoveisFiltrados: Imovel[]',
          'onAgendarImovel: (imovel: Imovel) => void'
        ],
        tecnologias: ['flash-list', 'memoization', 'formatters'],
        regrasDeNegocio: ['Badge de status usa cores semanticas do DOMUS_THEME'],
        snippet: `<ImovelCardItem imovel={item} onAgendar={handleAgendarParaImovel} />`
      }
    ]
  },
  {
    id: 'agendar',
    titulo: 'AgendarScreen',
    subtitulo: 'Criacao de visitas/retornos/atendimentos com RN08, RN10 e Google Calendar',
    arquivo: 'mobile/src/screens/AgendarScreen.tsx',
    linhas: '1-1588',
    resumo: 'Formulario mais complexo do app. Aplica regras de negocio (RN08, RN10, RN16), ordena imoveis de interesse do cliente no topo, gera titulo automatico e escolhe o picker de data/hora conforme a plataforma (nativo vs Web).',
    submodos: [],
    hotspots: [
      {
        id: 'agendar-tipo',
        numero: 1,
        nome: 'Seletor de Tipo e Titulo Automatico',
        componente: 'TIPOS_AGENDAMENTO + gerarTituloAutomatico',
        arquivo: 'mobile/src/screens/AgendarScreen.tsx',
        linhas: '58-100, 179-185 e 620-661',
        resumo: 'Alterna entre VISITA, RETORNO e ATENDIMENTO, ajustando obrigatoriedade e sugerindo o titulo.',
        oQueRepresenta: 'Controle de regras de negocio dinamicas por tipo de compromisso.',
        comoFunciona: 'Sempre que muda tipo, cliente ou imovel, atualizarTituloAutomatico recalcula o titulo (ex: "Visita ao imovel (APARTAMENTO - Manaira)"), a menos que tituloEditadoManualmenteRef.current seja true.',
        propsEEstados: [
          'tipo: "VISITA" | "RETORNO" | "ATENDIMENTO"',
          'tituloEditadoManualmenteRef: useRef<boolean>'
        ],
        tecnologias: ['react-native', 'haptics'],
        regrasDeNegocio: ['RN08: tipo VISITA exige imovel, data e hora obrigatorios'],
        snippet: `const atualizarTituloAutomatico = useCallback(
  (tipoAtual, cliente, imovel) => {
    if (tituloEditadoManualmenteRef.current) return;
    setTitulo(gerarTituloAutomatico(tipoAtual, cliente, imovel));
  },
  []
);`
      },
      {
        id: 'agendar-cliente',
        numero: 2,
        nome: 'Selecao Obrigatoria de Cliente (RN10)',
        componente: 'Busca + Card Entidade Selecionada',
        arquivo: 'mobile/src/screens/AgendarScreen.tsx',
        linhas: '188-210, 222-233 e 663-754',
        resumo: 'Busca clientes por nome, CPF ou telefone e colapsa em um card compacto apos selecionar.',
        oQueRepresenta: 'Cumprimento da regra RN10 (todo agendamento precisa de um cliente) com suporte a pre-selecao via ClientesScreen.',
        comoFunciona: 'Quando clientePreSelecionadoId chega por prop, o useEffect seleciona o cliente e fecha a lista (mostrarListaClientes = false). O botao "Trocar" reabre a busca.',
        propsEEstados: [
          'clienteId: number | null',
          'mostrarListaClientes: boolean',
          'buscaCliente: string'
        ],
        tecnologias: ['react-native', 'formatters', 'memoization'],
        regrasDeNegocio: ['RN10: Cliente obrigatorio para qualquer tipo de agendamento'],
        snippet: `if (!clienteId) {
  const msg = 'Cliente e obrigatorio para criar o agendamento (RN10)';
  setErroLocal(msg);
  exibirToast(msg, 'erro');
  return;
}`
      },
      {
        id: 'agendar-imovel',
        numero: 3,
        nome: 'Selecao de Imovel Priorizada por Interesse',
        componente: 'imoveisFiltrados + idsImoveisInteresseCliente',
        arquivo: 'mobile/src/screens/AgendarScreen.tsx',
        linhas: '212-252 e 756-886',
        resumo: 'Lista ate 5 imoveis filtrados colocando os imoveis de interesse do cliente selecionado no topo.',
        oQueRepresenta: 'Inteligencia contextual de UX ligando o cadastro de Clientes ao Agendamento.',
        comoFunciona: 'idsImoveisInteresseCliente cria um Set<number> com clienteSelecionado.imoveisInteresse. O sort() em imoveisFiltrados sobe esses itens e exibe o badge [INTERESSE DO CLIENTE].',
        propsEEstados: [
          'idsImoveisInteresseCliente: Set<number>',
          'imovelId: number | null'
        ],
        tecnologias: ['memoization', 'react-native', 'formatters'],
        regrasDeNegocio: ['RN08: Imovel obrigatorio para VISITA; opcional para RETORNO e ATENDIMENTO'],
        snippet: `return filtrados.sort((a, b) => {
  const aInteresse = idsImoveisInteresseCliente.has(a.id) ? 1 : 0;
  const bInteresse = idsImoveisInteresseCliente.has(b.id) ? 1 : 0;
  return bInteresse - aInteresse;
});`
      },
      {
        id: 'agendar-datetime',
        numero: 4,
        nome: 'Data, Hora, Picker Multi-Plataforma e Presets',
        componente: 'DomusInput + DomusDateTimePresets + DateTimePicker / DomusWebPickerModal',
        arquivo: 'mobile/src/screens/AgendarScreen.tsx',
        linhas: '307-373, 913-982 e 1090-1131',
        resumo: 'Campos Data (DD/MM/AAAA) e Hora (HH:MM) com mascara, atalhos de 1 toque e picker nativo ou modal Web.',
        oQueRepresenta: 'Entrada rapida com o polegar e compatibilidade total entre Android, iOS e Expo Web.',
        comoFunciona: 'Se Platform.OS === "web", abrir o icone abre DomusWebPickerModal; em Android/iOS abre @react-native-community/datetimepicker. DomusDateTimePresets oferece Hoje, Amanha, +3 dias, +7 dias e 6 horarios comerciais.',
        propsEEstados: [
          'data, hora, duracaoMinutos',
          'mostrarDatePicker, mostrarTimePicker (nativo)',
          'webPickerVisivel, webPickerTipo (web)'
        ],
        tecnologias: ['datetimepicker', 'formatters', 'react-native'],
        regrasDeNegocio: ['RN08: Data e hora obrigatorias quando tipo === "VISITA"'],
        snippet: `if (Platform.OS === 'web') {
  setWebPickerTipo('date');
  setWebPickerVisivel(true);
  return;
}
setMostrarTimePicker(false);
setMostrarDatePicker(true);`
      },
      {
        id: 'agendar-google',
        numero: 5,
        nome: 'Switch Google Calendar (RN16) + Fallback HTTPS',
        componente: 'Pressable switch + abrirUrlGoogleCalendar',
        arquivo: 'mobile/src/screens/AgendarScreen.tsx',
        linhas: '507-516, 590-615 e 1017-1061',
        resumo: 'Switch acessivel que pede ao backend o link do Google Calendar e tenta abrir no dispositivo.',
        oQueRepresenta: 'Integracao externa segura com plano B caso o Android 11+ restrinja Linking.canOpenURL.',
        comoFunciona: 'Valida o protocolo https: via validarUrlGoogleCalendarHttps(). Se abrirUrlGoogleCalendar falhar automaticamente, exibe o botao de fallback manual no banner de sucesso usando ignorarCanOpenUrl: true.',
        propsEEstados: [
          'sincronizarGoogleCalendar: boolean',
          'linkGoogleFallback: string | null'
        ],
        tecnologias: ['linking-https', 'haptics', 'react-native'],
        regrasDeNegocio: ['RN16: Integracao opcional com Google Calendar por evento'],
        snippet: `const urlGoogleSegura = validarUrlGoogleCalendarHttps(novo?.googleCalendarUrl);
if (deveSincronizarGoogle && urlGoogleSegura) {
  const aberto = await abrirUrlGoogleCalendar(urlGoogleSegura);
  if (!aberto) setLinkGoogleFallback(urlGoogleSegura);
}`
      },
      {
        id: 'agendar-submit',
        numero: 6,
        nome: 'Validacao, Envio e Toast de Fallback',
        componente: 'handleSubmeterAgendamento + DomusToast local',
        arquivo: 'mobile/src/screens/AgendarScreen.tsx',
        linhas: '393-548 e 1063-1143',
        resumo: 'Valida titulo, RN10, RN08 e formatos DD/MM/AAAA + HH:MM, envia a API e reseta o formulario.',
        oQueRepresenta: 'Fluxo completo de submissao seguro contra race conditions e funcionando mesmo se a tela for testada isolada sem Provider.',
        comoFunciona: 'Se domus.mostrarToast existir (execucao normal no app), usa o toast global de App.tsx; caso contrario (teste isolado), usa toastLocal embutido.',
        propsEEstados: ['salvando', 'erroLocal', 'sucessoLocal', 'toastLocal'],
        tecnologias: ['context-api', 'reanimated', 'formatters'],
        regrasDeNegocio: ['Limpa campos apos sucesso, mantendo pre-selecao apenas se veio por prop'],
        snippet: `const novo = await domus.criarAgendamento(inputAgendamento);
setTitulo(''); setData(''); setHora('');
exibirToast(msgSucesso, tipoToastSucesso);`
      }
    ]
  },
  {
    id: 'atendimentos',
    titulo: 'AtendimentosScreen',
    subtitulo: 'Metricas, avisos, filtros e Bottom Sheet com gestos Reanimated',
    arquivo: 'mobile/src/screens/AtendimentosScreen.tsx',
    linhas: '1-1681',
    resumo: 'Painel operacional do corretor. Mostra avisos nao-bloqueantes, 3 cards de metricas, filtros em pills, busca, lista com FlashList e um Bottom Sheet arrastavel para programar retornos (RN09), concluir (RN12) ou sincronizar com Google Calendar.',
    submodos: [
      { id: 'lista', label: 'Lista de Atendimentos' },
      { id: 'sheet', label: 'Bottom Sheet Aberto' }
    ],
    hotspots: [
      {
        id: 'atendimentos-banner',
        numero: 1,
        nome: 'Banner de Avisos (AvisoBanner)',
        componente: 'AvisoBanner',
        arquivo: 'mobile/src/components/AvisoBanner.tsx',
        linhas: '29-101',
        resumo: 'Exibido no topo quando domus.bannerVisivel && domus.avisos?.possuiAvisos e verdadeiro.',
        oQueRepresenta: 'Alerta proativo de compromissos proximos (48h), retornos atrasados e tarefas sem data.',
        comoFunciona: 'Recebe contadores calculados pelo backend em GET /avisos/proximos?horasAntecedencia=48 e permite dispensar localmente via domus.fecharBanner.',
        propsEEstados: [
          'domus.avisos.totalProximos, totalAtrasados, totalSemData',
          'domus.bannerVisivel'
        ],
        tecnologias: ['context-api', 'haptics', 'design-tokens'],
        regrasDeNegocio: ['Disparo/consulta com janela padrao de 48 horas'],
        snippet: `{domus.bannerVisivel && domus.avisos?.possuiAvisos ? (
  <AvisoBanner
    visivel={true}
    mensagem={domus.avisos.mensagemBanner || undefined}
    totalProximos={domus.avisos.totalProximos}
    totalAtrasados={domus.avisos.totalAtrasados}
    totalSemData={domus.avisos.totalSemData}
    onFechar={domus.fecharBanner}
  />
) : null}`
      },
      {
        id: 'atendimentos-metricas',
        numero: 2,
        nome: 'Cards de Metricas Rapidas',
        componente: 'metricCardsRow',
        arquivo: 'mobile/src/screens/AtendimentosScreen.tsx',
        linhas: '408-416 e 646-671',
        resumo: 'Tres cartoes mostrando Total, Pendentes e Sem Data calculados sobre domus.agendamentos.',
        oQueRepresenta: 'Resumo instantaneo de pendencias operacionais sem depender de outra tela.',
        comoFunciona: 'totalPendentes e totalSemData sao derivados via useMemo diretamente do array domus.agendamentos.',
        propsEEstados: ['totalAtendimentos', 'totalPendentes', 'totalSemData'],
        tecnologias: ['memoization', 'react-native', 'vector-icons'],
        regrasDeNegocio: [],
        snippet: `const totalPendentes = useMemo(
  () => domus.agendamentos.filter((a) => a.status === 'PENDENTE').length,
  [domus.agendamentos]
);`
      },
      {
        id: 'atendimentos-filtros',
        numero: 3,
        nome: 'Pills de Filtro e Busca',
        componente: 'ScrollView horizontal + DomusInput',
        arquivo: 'mobile/src/screens/AtendimentosScreen.tsx',
        linhas: '418-448 e 673-808',
        resumo: 'Alterna entre Todos, Por Cliente (ordenado), Por Imovel (com imovelId) e Sem Data / Pendentes, combinado com busca textual.',
        oQueRepresenta: 'Segmentacao rapida das visoes solicitadas no diagnostico do projeto.',
        comoFunciona: 'atendimentosFiltrados combina o switch de filtro com busca por titulo, nome do cliente ou endereco do imovel.',
        propsEEstados: [
          'filtro: "TODOS" | "CLIENTE" | "IMOVEL" | "SEM_DATA"',
          'busca: string'
        ],
        tecnologias: ['memoization', 'react-native', 'haptics'],
        regrasDeNegocio: ['Visao por cliente, por imovel e tarefas sem data'],
        snippet: `case 'SEM_DATA':
  base = base.filter((a) => !a.dataHora || a.status === 'PENDENTE');
  break;`
      },
      {
        id: 'atendimentos-list',
        numero: 4,
        nome: 'Lista de Cards (AtendimentoCardItem)',
        componente: 'FlashList + AtendimentoCardItem',
        arquivo: 'mobile/src/screens/AtendimentosScreen.tsx',
        linhas: '79-201 e 810-824',
        resumo: 'Renderiza cada agendamento com icone de status, badges de tipo/status, imovel, data amigavel e botao Visualizar Detalhes.',
        oQueRepresenta: 'Item de lista otimizado que abre o Bottom Sheet ao tocar em Visualizar Detalhes.',
        comoFunciona: 'AtendimentoCardItem e memoizado com React.memo. Tocar no botao aciona abrirDetalhes(item), resetando translateY para 0 e exibindo o Modal.',
        propsEEstados: ['atendimentoSelecionado: Agendamento | null'],
        tecnologias: ['flash-list', 'memoization', 'react-native'],
        regrasDeNegocio: [],
        snippet: `<FlashList
  data={atendimentosFiltrados}
  renderItem={renderAtendimentoItem}
  keyExtractor={keyExtractor}
  estimatedItemSize={140}
/>`
      },
      {
        id: 'atendimentos-sheet',
        numero: 5,
        nome: 'Bottom Sheet Gestual + Retorno / Conclusao',
        componente: 'Modal + Animated.View + Gesture.Pan',
        arquivo: 'mobile/src/screens/AtendimentosScreen.tsx',
        linhas: '317-405, 450-585 e 828-1154',
        resumo: 'Gaveta inferior com alca arrastavel na UI thread (Reanimated worklets) e 3 modos internos: visualizar, retorno e concluir.',
        oQueRepresenta: 'Fluxo completo de pos-atendimento sem sair da lista: programar retorno (RN09), concluir com baixa de avisos (RN12) e sincronizar Google Calendar.',
        comoFunciona: 'Gesture.Pan() aplica rubberband ao puxar para cima e calcula projectVelocity(e.velocityY) ao soltar para decidir se fecha com withSpring(SHEET_HEIGHT) ou volta para 0. No modo retorno usa DomusDateTimePresets e pickers nativo/web.',
        propsEEstados: [
          'modoAcaoSheet: "visualizar" | "retorno" | "concluir"',
          'translateY, dragContext (SharedValue)',
          'dataRetorno, horaRetorno, proximaAcaoRetorno, obsConclusao'
        ],
        tecnologias: ['reanimated', 'gesture-handler', 'datetimepicker', 'context-api'],
        regrasDeNegocio: [
          'RN09: Programar retorno cria novo agendamento vinculado via agendamentoOrigemId',
          'RN12: Concluir marca CONCLUIDO e dispensa avisos relacionados'
        ],
        snippet: `const panGesture = useMemo(() =>
  Gesture.Pan()
    .activeOffsetY([-10, 10])
    .onUpdate((e) => {
      'worklet';
      const next = dragContext.get() + e.translationY;
      translateY.set(next < 0 ? rubberband(next, SHEET_HEIGHT, 0.55) : next);
    })
    .onEnd((e) => {
      'worklet';
      const projected = translateY.get() + projectVelocity(e.velocityY);
      if (projected > SHEET_HEIGHT * 0.35 || e.velocityY > 500) { ... }
    }), [dragContext, translateY, reducedMotion, fecharSheet]);`
      }
    ]
  }
];
