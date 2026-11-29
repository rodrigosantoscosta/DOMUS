# Prototipo Mobile Expo - Tela de Cadastro de Clientes

Documentacao da interface grafica do aplicativo movel **DOMUS** em execucao no **Expo SDK 58** (React Native 0.78 / TypeScript), demonstrando a entrega das telas de **Cadastro de Login**, **Cadastro de Clientes**, **Cadastro de Imovéis**, **Cadastro de Agendar** e  **Cadastro de Atendimento** validada no estudo de caso academico (UNIESP).

---

## 1. Comparativo Visual: Wireframe vs. Aplicativo Real

| Wireframe Original do Diagnostico | Prototipo Real em Execucao no Expo Go |
| :---: | :---: |
| ![Wireframe Original](../05-login.png) | ![Prototipo Expo](tela-login-atual-expo.png) |
| *`docs/prototipos/05-login.png`* | *`docs/prototipos/expo/tela-login-atual-expo.png`* |
| ![Wireframe Original](../01-cadastro-cliente.png) | ![Prototipo Expo](tela-clientes-atual-expo.png) |
| *`docs/prototipos/01-cadastro-cliente.png`* | *`docs/prototipos/expo/tela-clientes-atual-expo.png`* |
| ![Wireframe Original](../06-cadastro-imoveis.png) | ![Prototipo Expo](tela-imoveis-atual-expo.png) |
| *`docs/prototipos/06-cadastro-imoveis.png`* | *`docs/prototipos/expo/tela-imoveis-atual-expo.png`* |
| ![Wireframe Original](../02-agendar-compromisso.png) | ![Prototipo Expo](tela-agendar-atual-expo.png) |
| *`docs/prototipos/02-agendar-compromisso.png`* | *`docs/prototipos/expo/tela-agendar-atual-expo.png`* |
| ![Wireframe Original](../03-visualizacao-atendimentos.png) | ![Prototipo Expo](tela-atendimentos-atual-expo.png) |
| *`docs/prototipos/03-visualizacao-atendimentos.png`* | *`docs/prototipos/expo/tela-atendimentos-atual-expo.png`* |

---

## 2. Elementos e Regras Entregues na Interface

A versao atual do prototipo contempla o fluxo completo de autenticacao e as quatro abas principais do aplicativo, todas conectadas ao contexto global (`DomusContext`) e a API NestJS.

### 2.1. Autenticacao (`LoginScreen`)

1. **Seletor segmentado `Entrar` / `Criar Conta`:** alterna entre os dois formularios sem recarregar a tela.
2. **Login:** identificacao por usuario ou e-mail e senha, com botao para exibir/ocultar a senha e feedback de erro inline.
3. **Cadastro:** nome completo, login, e-mail, CPF opcional com mascara, senha e confirmacao de senha; contas publicas entram com perfil `CORRETOR`.
4. **Sessao JWT:** restauracao automatica da sessao na abertura (`Verificando sessao...`) e logout no cabecalho.
5. **Fallback visual:** logotipo oficial com icone substituto caso a imagem nao carregue.

### 2.2. Cabecalho e Navegacao (`DomusHeader` / `DomusNavBar`)

1. **Cabecalho institucional:** linha unica compacta com logotipo, marca `DOMUS`, corretor autenticado e botao `Sair`.
2. **Barra inferior de abas:** `Agendar`, `Imoveis`, `Atendimentos` e `Clientes`, no padrao Apple HIG (`minHeight: 54`, touch targets `>= 44pt`), com indicador da aba ativa e haptics.
3. **Estado de conexao:** banner nao bloqueante com mensagem de erro de API e ação `Tentar novamente`.

### 2.3. Aba Clientes (`ClientesScreen`)

1. **Formulario de cadastro:** `Nome Completo`, `CPF` com mascara **000.000.000-00** e validacao de tamanho/formato, `Telefone` com mascara **(00) 00000-0000**, `E-mail`, `Canal Principal de Contato` em chips (`WhatsApp`, `Telefone`, `Rede Social`, `E-mail`, `Presencial`), `Observacoes` e `Imoveis de Interesse`.
2. **Regras:** validacao de campos obrigatorios e formato de CPF/telefone (RN04/RN05), com feedback inline e toast.
3. **Listagem virtualizada:** `@shopify/flash-list` com busca por nome, telefone ou CPF, cards com contato, tag de canal preferencial e atalho `Agendar Visita`.

### 2.4. Aba Imoveis (`ImoveisScreen`)

1. **Formulario de cadastro:** `Numero de Inscricao`, `Endereco`, `Bairro`, `Numero`, `Complemento`, `Valor`, `Area Total`, `Comodos` e `Banheiros`.
2. **Seletores em chips:** tipo (`Casa`, `Apartamento`, `Terreno`, `Comercial`), finalidade (`Venda`, `Aluguel`, `Ambos`) e status (`Disponivel`, `Reservado`, `Vendido`, `Alugado`, `Inativo`).
3. **Proprietario:** selecao do cliente proprietario em lista com rolagem interna e icones de telefone e CPF em cada opcao.
4. **Listagem virtualizada:** `@shopify/flash-list` com busca por tipo, endereco, bairro, inscricao, proprietario ou valor, cards com status, valor, localizacao e atalho `Agendar Visita`; a lista possui altura limitada e rolagem interna para nao estender a pagina.

### 2.5. Aba Agendar (`AgendarScreen`)

1. **Tipo de compromisso:** `Visita`, `Retorno` e `Atendimento`, com descricao da regra de cada um.
2. **Cliente:** busca por nome ou CPF, selecao tatil e botao `Trocar`; o cliente pode vir pre-selecionado a partir das abas Clientes/Imoveis.
3. **Imovel:** busca por endereco, bairro ou tipo, com destaque para imoveis de interesse do cliente e botao `Trocar`; obrigatorio em `Visita` (RN08).
4. **Titulo automatico:** gerado a partir do tipo + cliente/imovel e recalculado ao trocar cliente ou imovel, sem exigir nova selecao do tipo.
5. **Data e hora:** entrada manual (`DD/MM/AAAA` e `HH:MM`), seletores nativos, atalhos rapidos (`DomusDateTimePresets`) e modal de calendario/relogio no ambiente web.
6. **Detalhes:** `Duracao`, `Proxima Acao` e `Observacoes`.
7. **Google Calendar:** toggle de sincronizacao (RN16) com abertura do link do evento e fallback inline caso o navegador bloqueie a abertura automatica.
8. **Validacoes e feedback:** regras RN08/RN10, banners de erro/sucesso, toasts, limpeza automatica do formulario apos o envio e protecao contra submissoes duplicadas.

### 2.6. Aba Atendimentos (`AtendimentosScreen`)

1. **Aviso nao bloqueante (`AvisoBanner`):** resumo de compromissos proximos, atrasados e sem data, dispensavel pelo usuario.
2. **Metricas rapidas:** cards `Total`, `Pendentes` e `Sem Data`.
3. **Filtros segmentados:** `Todos`, `Por Cliente`, `Por Imovel` e `Sem Data`, em pills horizontais.
4. **Busca e listagem virtualizada:** busca por compromisso, cliente ou imovel em `@shopify/flash-list`, com rolagem interna limitada.
5. **Detalhes do atendimento:** painel inferior (bottom sheet) com cliente, imovel, data/hora, descricao e proxima acao.
6. **Acoes:** `Programar Retorno` (nova data/hora e proxima acao), `Concluir Atendimento` (observacao de conclusao, RN12) e `Sincronizar Google Calendar`, com feedback inline e haptics.

### 2.7. Componentes Reutilizaveis e Ergonomia

1. **Primitivas:** `DomusInput`, `DomusButton`, `DomusToast`, `InlineConfirmButton`, `DomusDateTimePresets` e `DomusWebPickerModal`.
2. **Interacoes:** haptics em selecoes, estados pressionados com escala/opacidade e touch targets `>= 44pt`.
3. **Feedback:** mensagens inline e toasts nao bloqueantes, sem dialogs nativos que interrompam o fluxo.
