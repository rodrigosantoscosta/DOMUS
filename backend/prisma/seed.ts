import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados DOMUS (Persona Junior)...');

  const senhaHash = await bcrypt.hash('Domus@2026', 10);

  const junior = await prisma.usuario.upsert({
    where: { login: 'junior.corretor' },
    update: {},
    create: {
      nome: 'Junior (Corretor Autônomo - João Pessoa/PB)',
      login: 'junior.corretor',
      cpf: '11122233344',
      email: 'junior@domus.com.br',
      senhaHash,
      perfis: 'CORRETOR,CADASTRADOR',
      ativo: true,
    },
  });

  // 7 clientes para garantir rolagem > 200pt na selecao de proprietario,
  // incluindo 1 cliente sem CPF cadastrado e 1 CNPJ para validacao visual.
  const clientesSeed = [
    {
      nomeCompleto: 'Carlos Eduardo Mendes',
      cpfDocumento: '98765432100',
      tipoDocumento: 'CPF',
      telefone: '(83) 99988-7766',
      celular: '(83) 99988-7766',
      email: 'carlos.mendes@email.com',
      canalPrincipalContato: 'WHATSAPP',
      observacoes: 'Procura apartamento 3 quartos em Manaíra, posição nascente.',
    },
    {
      nomeCompleto: 'Mariana Silva Costa',
      cpfDocumento: '12345678909',
      tipoDocumento: 'CPF',
      telefone: '(83) 98811-2233',
      celular: '(83) 98811-2233',
      email: 'mariana.costa@email.com',
      canalPrincipalContato: 'TELEFONE',
      observacoes: 'Proprietária de casa em Cabo Branco e interessada em cobertura.',
    },
    {
      nomeCompleto: 'Roberto Almeida Neto',
      cpfDocumento: '',
      tipoDocumento: 'CPF',
      telefone: '(83) 99123-4567',
      celular: '(83) 99123-4567',
      email: 'roberto.almeida@email.com',
      canalPrincipalContato: 'PRESENCIAL',
      observacoes: 'Cliente cadastrado em atendimento presencial sem CPF informado.',
    },
    {
      nomeCompleto: 'Fernanda Oliveira Lima',
      cpfDocumento: '23456789012',
      tipoDocumento: 'CPF',
      telefone: '(83) 98765-4321',
      celular: '(83) 98765-4321',
      email: 'fernanda.lima@email.com',
      canalPrincipalContato: 'EMAIL',
      observacoes: 'Investidora buscando terrenos no Bessa e Altiplano.',
    },
    {
      nomeCompleto: 'João Pedro Vasconcelos',
      cpfDocumento: '34567890123',
      tipoDocumento: 'CPF',
      telefone: '(83) 99654-3210',
      celular: '(83) 99654-3210',
      email: 'joao.vasconcelos@email.com',
      canalPrincipalContato: 'REDE_SOCIAL',
      observacoes: 'Contato via rede social; busca apartamento para locação em Tambaú.',
    },
    {
      nomeCompleto: 'Construtora Atlântico Ltda',
      cpfDocumento: '11222333000181',
      tipoDocumento: 'CNPJ',
      telefone: '(83) 3222-4455',
      celular: '(83) 99800-1122',
      email: 'contato@atlantico.com.br',
      canalPrincipalContato: 'EMAIL',
      observacoes: 'Parceira comercial com unidades no Altiplano e Centro.',
    },
    {
      nomeCompleto: 'Patrícia Nóbrega Rocha',
      cpfDocumento: '45678901234',
      tipoDocumento: 'CPF',
      telefone: '(83) 99333-8899',
      celular: '(83) 99333-8899',
      email: 'patricia.rocha@email.com',
      canalPrincipalContato: 'WHATSAPP',
      observacoes: 'Proprietária de sala comercial no Centro e interessada em imóveis na orla.',
    },
  ];

  const clientesByDoc = new Map<string, Awaited<ReturnType<typeof prisma.cliente.upsert>>>();
  for (const clienteData of clientesSeed) {
    const cliente = await prisma.cliente.upsert({
      where: { cpfDocumento: clienteData.cpfDocumento },
      update: {},
      create: clienteData,
    });
    clientesByDoc.set(clienteData.cpfDocumento, cliente);
  }

  const clienteCarlos = clientesByDoc.get('98765432100')!;
  const clienteMariana = clientesByDoc.get('12345678909')!;
  const clienteFernanda = clientesByDoc.get('23456789012')!;
  const clienteJoao = clientesByDoc.get('34567890123')!;
  const clienteAtlantico = clientesByDoc.get('11222333000181')!;
  const clientePatricia = clientesByDoc.get('45678901234')!;

  // 6 imoveis variados para ultrapassar 380pt na FlashList e validar busca/agendamento
  const imoveisSeed = [
    {
      numeroInscricao: 'JP-MAN-2026-01',
      tipoImovel: 'APARTAMENTO',
      finalidade: 'VENDA',
      cep: '58038-000',
      endereco: 'Av. Gov. Flávio Ribeiro Coutinho',
      bairro: 'Manaíra',
      numero: '500',
      complemento: 'Apto 802',
      areaTotal: 110,
      comodos: 3,
      banheiros: 2,
      valor: 620000,
      posicoes: 'NASCENTE,NORTE',
      statusImovel: 'DISPONIVEL',
      proprietarioId: clienteAtlantico.id,
      corretorCaptadorId: junior.id,
    },
    {
      numeroInscricao: 'JP-CAB-2026-02',
      tipoImovel: 'CASA',
      finalidade: 'VENDA',
      cep: '58045-010',
      endereco: 'Av. Cabo Branco',
      bairro: 'Cabo Branco',
      numero: '1420',
      complemento: 'Casa Duplex',
      areaTotal: 260,
      comodos: 5,
      banheiros: 4,
      valor: 1450000,
      posicoes: 'NASCENTE,LESTE',
      statusImovel: 'DISPONIVEL',
      proprietarioId: clienteMariana.id,
      corretorCaptadorId: junior.id,
    },
    {
      numeroInscricao: 'JP-TAM-2026-03',
      tipoImovel: 'APARTAMENTO',
      finalidade: 'ALUGUEL',
      cep: '58039-000',
      endereco: 'Av. Epitácio Pessoa',
      bairro: 'Tambaú',
      numero: '2100',
      complemento: 'Apto 404',
      areaTotal: 78,
      comodos: 2,
      banheiros: 2,
      valor: 3200,
      posicoes: 'NORTE',
      statusImovel: 'DISPONIVEL',
      proprietarioId: clienteJoao.id,
      corretorCaptadorId: junior.id,
    },
    {
      numeroInscricao: 'JP-BES-2026-04',
      tipoImovel: 'TERRENO',
      finalidade: 'VENDA',
      cep: '58035-150',
      endereco: 'Rua Argemiro de Figueiredo',
      bairro: 'Bessa',
      numero: '350',
      complemento: 'Lote 12 Quadra B',
      areaTotal: 450,
      comodos: 0,
      banheiros: 0,
      valor: 540000,
      posicoes: 'NASCENTE',
      statusImovel: 'RESERVADO',
      proprietarioId: clienteFernanda.id,
      corretorCaptadorId: junior.id,
    },
    {
      numeroInscricao: 'JP-ALT-2026-05',
      tipoImovel: 'APARTAMENTO',
      finalidade: 'AMBOS',
      cep: '58046-310',
      endereco: 'Rua Empresário João Rodrigues Alves',
      bairro: 'Altiplano',
      numero: '880',
      complemento: 'Torre Sul Apto 1501',
      areaTotal: 165,
      comodos: 4,
      banheiros: 3,
      valor: 1120000,
      posicoes: 'NASCENTE,SUL',
      statusImovel: 'DISPONIVEL',
      proprietarioId: clienteAtlantico.id,
      corretorCaptadorId: junior.id,
    },
    {
      numeroInscricao: 'JP-CTR-2026-06',
      tipoImovel: 'COMERCIAL',
      finalidade: 'ALUGUEL',
      cep: '58013-240',
      endereco: 'Av. Getúlio Vargas',
      bairro: 'Centro',
      numero: '195',
      complemento: 'Sala 301',
      areaTotal: 64,
      comodos: 2,
      banheiros: 1,
      valor: 2600,
      posicoes: 'SUL',
      statusImovel: 'ALUGADO',
      proprietarioId: clientePatricia.id,
      corretorCaptadorId: junior.id,
    },
  ];

  const imoveisByInscricao = new Map<string, Awaited<ReturnType<typeof prisma.imovel.upsert>>>();
  for (const imovelData of imoveisSeed) {
    const imovel = await prisma.imovel.upsert({
      where: { numeroInscricao: imovelData.numeroInscricao },
      update: {},
      create: imovelData,
    });
    imoveisByInscricao.set(imovelData.numeroInscricao, imovel);
  }

  const imovelManaira = imoveisByInscricao.get('JP-MAN-2026-01')!;
  const imovelCaboBranco = imoveisByInscricao.get('JP-CAB-2026-02')!;
  const imovelBessa = imoveisByInscricao.get('JP-BES-2026-04')!;

  await prisma.cliente.update({
    where: { id: clienteCarlos.id },
    data: {
      imoveisInteresse: {
        connect: [{ id: imovelManaira.id }, { id: imovelCaboBranco.id }],
      },
    },
  });

  const amanha = new Date(Date.now() + 24 * 3600_000);
  const depoisDeAmanha = new Date(Date.now() + 48 * 3600_000);
  const emTresDias = new Date(Date.now() + 72 * 3600_000);

  const agendamentosSeed = [
    {
      titulo: 'Visita ao Apto Manaíra com Carlos',
      descricao: 'Apresentar imóvel e documentação inicial',
      descricaoCurta: 'Apresentar imóvel e documentação inicial',
      tipo: 'VISITA',
      status: 'CONFIRMADO',
      dataHora: amanha,
      duracaoMinutos: 60,
      observacao: 'Confirmado via WhatsApp',
      canalContato: 'WHATSAPP',
      proximaAcao: 'Enviar simulação de financiamento após a visita',
      clienteId: clienteCarlos.id,
      imovelId: imovelManaira.id,
      corretorId: junior.id,
    },
    {
      titulo: 'Retorno com Mariana Silva Costa',
      descricao: 'Alinhar disponibilidade de chaves para visita na casa em Cabo Branco',
      descricaoCurta: 'Alinhar chaves da casa em Cabo Branco',
      tipo: 'RETORNO',
      status: 'PENDENTE',
      dataHora: depoisDeAmanha,
      duracaoMinutos: 30,
      observacao: 'Ligar no período da manhã',
      canalContato: 'TELEFONE',
      proximaAcao: 'Confirmar horário com interessados',
      clienteId: clienteMariana.id,
      imovelId: imovelCaboBranco.id,
      corretorId: junior.id,
    },
    {
      titulo: 'Atendimento com Fernanda Oliveira Lima',
      descricao: 'Apresentação de opções de terrenos na região do Bessa',
      descricaoCurta: 'Apresentação de terrenos no Bessa',
      tipo: 'ATENDIMENTO',
      status: 'PENDENTE',
      dataHora: emTresDias,
      duracaoMinutos: 45,
      observacao: 'Enviar matrícula atualizada por e-mail',
      canalContato: 'EMAIL',
      proximaAcao: 'Preparar comparativo de m²',
      clienteId: clienteFernanda.id,
      imovelId: imovelBessa.id,
      corretorId: junior.id,
    },
  ];

  for (const agendamentoData of agendamentosSeed) {
    const existente = await prisma.agendamento.findFirst({
      where: {
        titulo: agendamentoData.titulo,
        clienteId: agendamentoData.clienteId,
      },
    });
    if (!existente) {
      await prisma.agendamento.create({ data: agendamentoData });
    }
  }

  console.log('Seed concluído com sucesso! (7 clientes, 6 imóveis, 3 agendamentos base)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
