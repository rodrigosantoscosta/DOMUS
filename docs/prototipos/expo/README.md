# Protótipo Mobile Expo - Telas Entregues do DOMUS

> [!NOTE]
> **TL;DR:** Documentação das interfaces entregues do aplicativo móvel **DOMUS** no **Expo SDK 58** (React Native 0.88 / TypeScript), cobrindo o fluxo online-first JWT (`Login/Cadastro`, `Clientes`, `Imóveis`, `Agendar` e `Atendimentos`) e o comparativo entre os wireframes originais e as capturas reais em execução.

---

## 1. Comparativo Visual: Wireframe vs. Aplicativo Real

| Wireframe Original do Diagnóstico | Protótipo Real em Execução no Expo Go |
| :---: | :---: |
| ![Wireframe Login](../05-login.png) | ![Protótipo Expo Login](tela-login-atual-expo.png) |
| *`docs/prototipos/05-login.png`* | *`docs/prototipos/expo/tela-login-atual-expo.png`* |
| ![Wireframe Clientes](../01-cadastro-cliente.png) | ![Protótipo Expo Clientes](tela-clientes-atual-expo.png) |
| *`docs/prototipos/01-cadastro-cliente.png`* | *`docs/prototipos/expo/tela-clientes-atual-expo.png`* |
| ![Wireframe Imóveis](../06-cadastro-imoveis.png) | ![Protótipo Expo Imóveis](tela-imoveis-atual-expo.png) |
| *`docs/prototipos/06-cadastro-imoveis.png`* | *`docs/prototipos/expo/tela-imoveis-atual-expo.png`* |
| ![Wireframe Agendar](../02-agendar-compromisso.png) | ![Protótipo Expo Agendar](tela-agendar-atual-expo.png) |
| *`docs/prototipos/02-agendar-compromisso.png`* | *`docs/prototipos/expo/tela-agendar-atual-expo.png`* |
| ![Wireframe Atendimentos](../03-visualizacao-atendimentos.png) | ![Protótipo Expo Atendimentos](tela-atendimentos-atual-expo.png) |
| *`docs/prototipos/03-visualizacao-atendimentos.png`* | *`docs/prototipos/expo/tela-atendimentos-atual-expo.png`* |
| ![Wireframe Aviso de Agendamentos Próximos](../04-aviso-agendamentos-proximos.png) | ![Protótipo Expo AvisoBanner em Atendimentos](tela-atendimentos-atual-expo.png) |
| *`docs/prototipos/04-aviso-agendamentos-proximos.png`* | *`AvisoBanner` integrado no topo de `tela-atendimentos-atual-expo.png`* |

---

## 2. Elementos e Regras Entregues na Interface

A versão atual do protótipo contempla o fluxo completo de autenticação e as quatro abas principais do aplicativo, todas conectadas ao contexto global (`DomusContext`) e à API NestJS.

### 2.1. Autenticação (`LoginScreen`)

1. **Seletor segmentado `Entrar` / `Criar Conta`:** alterna entre os dois formulários sem recarregar a tela.
2. **Login:** identificação por usuário ou e-mail e senha, com botão para exibir/ocultar a senha e feedback de erro inline.
3. **Cadastro:** nome completo, login, e-mail, CPF opcional com máscara, senha e confirmação de senha; contas públicas entram com perfil `CORRETOR`.
4. **Sessão JWT:** restauração automática da sessão na abertura (`Verificando sessao...`) e logout no cabeçalho.
5. **Fallback visual:** logotipo oficial com ícone substituto caso a imagem não carregue.

### 2.2. Cabeçalho e Navegação (`DomusHeader` / `DomusNavBar`)

1. **Cabeçalho institucional:** linha única compacta com logotipo, marca `DOMUS`, corretor autenticado e botão `Sair`.
2. **Barra inferior de abas:** `Agendar`, `Imóveis`, `Atendimentos` e `Clientes`, no padrão Apple HIG (`minHeight: 54`, touch targets `>= 44pt`), com indicador da aba ativa e haptics.
3. **Estado de conexão:** banner não bloqueante com mensagem de erro de API e ação `Tentar novamente`.

### 2.3. Aba Clientes (`ClientesScreen`)

1. **Formulário de cadastro:** `nome Completo`, `CPF/CNPJ` com máscara e validação de 11 ou 14 dígitos, `Telefone` com máscara **(00) 00000-0000**, `E-mail`, `Canal Principal de Contato` em chips (`WhatsApp`, `Telefone`, `Rede Social`, `E-mail`, `Presencial`), `Observações` e `Imóveis de Interesse`.
2. **Regras:** validação de campos obrigatórios e de dígitos de CPF/CNPJ, com máscara automática no telefone, feedback inline e toast.
3. **Listagem virtualizada:** `@shopify/flash-list` com busca por nome, telefone, CPF ou e-mail, cards com contato, tag de canal preferencial e atalho `Agendar Visita / Retorno`.

### 2.4. Aba Imóveis (`ImoveisScreen`)

1. **Formulário de cadastro:** `Número de Inscrição`, `Endereço`, `Bairro`, `Número`, `Complemento`, `Valor`, `Área Total`, `Cômodos` e `Banheiros`.
2. **Seletores em chips:** tipo (`Casa`, `Apartamento`, `Terreno`, `Comercial`), finalidade (`Venda`, `Aluguel`, `Ambos`) e status (`Disponível`, `Reservado`, `Vendido`, `Alugado`, `Inativo`).
3. **Proprietário:** seleção do cliente proprietário em lista com rolagem interna e ícones de telefone e CPF em cada opção.
4. **Listagem virtualizada:** `@shopify/flash-list` com busca por tipo, endereço, bairro, inscrição, proprietário ou valor, cards com status, valor, localização e atalho `Agendar Visita`; a lista possui altura limitada e rolagem interna para não estender a página.

### 2.5. Aba Agendar (`AgendarScreen`)

1. **Tipo de compromisso:** `Visita`, `Retorno` e `Atendimento`, com descrição da regra de cada um.
2. **Cliente:** busca por nome ou CPF, seleção tátil e botão `Trocar`; o cliente pode vir pré-selecionado a partir das abas Clientes/Imóveis.
3. **Imóvel:** busca por endereço, bairro ou tipo, com destaque para imóveis de interesse do cliente e botão `Trocar`; obrigatório em `Visita` (regra de negócio RN08).
4. **Título automático:** gerado a partir do tipo + cliente/imóvel e recalculado ao trocar cliente ou imóvel, sem exigir nova seleção do tipo.
5. **Data e hora:** entrada manual (`DD/MM/AAAA` e `HH:MM`), seletores nativos, atalhos rápidos (`DomusDateTimePresets`) e modal de calendário/relogio no ambiente web.
6. **Detalhes:** `Descrição`, `Duração`, `Próxima Ação` e `Observação`.
7. **Google Calendar:** toggle de sincronização (regra de negócio RN16) com abertura do link do evento e fallback inline caso o navegador bloqueie a abertura automática.
8. **Validações e feedback:** regras de obrigatoriedade de imóvel em visita e cliente no agendamento, banners de erro/sucesso, toasts, limpeza automática do formulário após o envio e proteção contra submissões duplicadas.

### 2.6. Aba Atendimentos (`AtendimentosScreen`)

1. **Aviso não bloqueante (`AvisoBanner`):** resumo de compromissos próximos, atrasados e sem data, dispensável pelo usuário.
2. **Métricas rápidas:** cards `Total`, `Pendentes` e `Sem Data`.
3. **Filtros segmentados:** `Todos`, `Por Cliente`, `Por Imóvel` e `Sem Data / Pendentes`, em pills horizontais.
4. **Busca e listagem virtualizada:** busca por compromisso, cliente ou imóvel em `@shopify/flash-list`.
5. **Detalhes do atendimento:** painel inferior (bottom sheet) com cliente, imóvel, data/hora, descrição e próxima ação.
6. **Ações:** `Programar Retorno` (nova data/hora e próxima ação), `Concluir Atendimento` (observação de conclusão) e `Sincronizar Google Calendar`, com feedback inline e haptics.

### 2.7. Componentes Reutilizáveis e Ergonomia

1. **Primitivas:** `DomusInput`, `DomusButton`, `DomusToast`, `InlineConfirmButton`, `DomusDateTimePresets` e `DomusWebPickerModal`.
2. **Interações:** haptics em seleções, estados pressionados com escala/opacidade e touch targets `>= 44pt`.
3. **Feedback:** mensagens inline e toasts não bloqueantes, sem dialogs nativos que interrompam o fluxo.
