import type { AnimalId } from './animals'

export type Note = {
  id: string
  title: string
  body: string
  updated: number
}

export type Category = { id: string; name: string; notes: Note[] }
export type Workspace = {
  id: string
  name: string
  icon: AnimalId
  categories: Category[]
}

type Examples = [string, string][]
const offsets = [0, 1, 3, 5, 8]

function category(id: string, name: string, items: Examples): Category {
  return {
    id,
    name,
    notes: items.map(([title, body], i) => {
      const date = new Date()
      date.setDate(date.getDate() - offsets[i])
      return { id: id + '-' + i, title, body, updated: date.getTime() }
    }),
  }
}

export function examples(): Workspace[] {
  return [
    { id: 'personal', name: 'Pessoal', icon: 'tatu', categories: [
      category('general', 'Geral', [
        ['Viagem para Paraty', 'Reservar uma pousada perto do centro histórico.\n\nQuero passar a manhã de sábado na Praia do Sono.\n\nVoltar a tempo de ver o pôr do sol no cais.'],
        ['Ideias para o apartamento', 'Uma prateleira de madeira acima da mesa, plantas perto da janela e uma luminária de piso para o canto de leitura. Medir a parede antes de comprar qualquer coisa.'],
        ['Receita de pão de queijo', '500 g de polvilho azedo, 250 ml de leite, 100 ml de óleo, 2 ovos e bastante queijo meia cura. Escaldar o polvilho e esperar esfriar antes de misturar os ovos.'],
        ['Fotografia de rua', 'Sair com a câmera no fim da tarde e fotografar só reflexos. Procurar vitrines, poças de chuva e janelas de ônibus pelo caminho.'],
        ['Almoço de domingo', 'A Júlia vai trazer a sobremesa. Passar na feira cedo para comprar tomates, manjericão e limão. Lembrar de pegar a travessa azul na casa da mãe.'],
      ]),
      category('ideas', 'Ideias', [
        ['Clube de cartas', 'Todo mês, cada pessoa envia uma carta com uma foto impressa e uma pergunta para a próxima pessoa responder.'],
        ['Mapa dos cafés do bairro', 'Montar um mapa com os lugares que têm mesas na calçada, tomadas e um bom café coado. Voltar em dias de chuva para testar.'],
        ['Um segundo por dia', 'Gravar um segundo de cada dia durante um ano. No último dia de dezembro, juntar tudo em um filme curto.'],
        ['Caderno de receitas da família', 'Pedir para cada pessoa escrever a própria receita à mão e contar em que ocasião aprendeu a fazer aquele prato.'],
        ['Horta na varanda', 'Começar com três vasos de temperos e acompanhar quantas horas de sol cada canto da varanda recebe.'],
      ]),
      category('books', 'Leituras', [
        ['A vida invisível de Eurídice Gusmão', 'Gostei de como os pequenos projetos de Eurídice vão ocupando a casa. Levar para a conversa do clube do livro.'],
        ['O avesso da pele', 'Reparar em como o narrador se dirige ao pai. Reler as páginas iniciais depois de terminar o livro.'],
        ['A paixão segundo G.H.', 'Ler devagar, poucas páginas por vez. Anotar as imagens que aparecem de novo a cada capítulo.'],
        ['As cidades invisíveis', 'Voltar aos capítulos sobre memória e desenhar uma das cidades sem olhar o texto de novo.'],
        ['Na fila da biblioteca', 'Levar a carteira de estudante para renovar o cadastro. Procurar Torto arado, A cabeça do santo e Niketche.'],
      ]),
    ] },
    { id: 'work', name: 'Trabalho', icon: 'arara', categories: [
      category('office', 'Geral', [
        ['Prioridades da semana', 'Fechar a proposta da página de projetos e preparar o roteiro das entrevistas. Deixar a sexta de manhã livre para revisar os textos.'],
        ['Guia de boas-vindas', 'Reunir os links dos documentos, o calendário da equipe e uma lista curta de pessoas que podem ajudar nos primeiros dias.'],
        ['Revisão do portfólio', 'Trocar as imagens antigas pela versão nova do produto e explicar melhor por que mudamos o fluxo de cadastro.'],
        ['Pedido de equipamento', 'Conferir as medidas do monitor e pedir um adaptador para a sala de reunião antes da próxima apresentação.'],
        ['Organização dos arquivos', 'Separar projetos ativos, entregas encerradas e referências. Manter os arquivos originais junto dos materiais exportados.'],
      ]),
      category('projects', 'Projetos', [
        ['Biblioteca de componentes', 'Começar pelos campos de formulário. Documentar a aparência de cada campo vazio, preenchido, em foco e com erro.'],
        ['Pesquisa com leitores', 'Entrevistar uma estudante que lê no ônibus a caminho da aula. Observar como ela encontra o ponto onde parou de ler.'],
        ['Página de busca', 'Experimentar resultados agrupados por assunto e uma versão em ordem cronológica. Comparar o tempo até abrir o primeiro item.'],
        ['Nova identidade', 'Preparar arquivos em fundo claro e escuro. Conferir o símbolo no menor tamanho antes de fechar a entrega.'],
        ['Relatório de acessibilidade', 'Registrar problemas de navegação por teclado com a sequência exata de teclas e uma captura de cada tela.'],
      ]),
      category('meetings', 'Reuniões', [
        ['Revisão com o time de produto', 'Decidimos simplificar a primeira tela. A próxima rodada de testes vai avaliar se as pessoas conseguem criar um projeto sem ajuda.'],
        ['Planejamento mensal', 'O primeiro ciclo fica reservado para a pesquisa. O segundo começa com uma oficina para organizar o que aprendemos.'],
        ['Conversa com a equipe de suporte', 'As dúvidas mais frequentes aparecem na troca de conta. Pedir exemplos de mensagens para rever os rótulos.'],
        ['Encontro de design', 'Cada pessoa vai trazer uma tela que usa todos os dias e explicar uma pequena decisão de design que faz diferença.'],
        ['Retrospectiva', 'Manter a revisão em dupla e reservar mais tempo para testar as entregas em telas pequenas.'],
      ]),
    ] },
    { id: 'study', name: 'Estudos', icon: 'coruja', categories: [
      category('school', 'Geral', [
        ['Plano de estudos', 'Alternar sessões de leitura com exercícios curtos. Na sexta-feira, revisar apenas as questões que ficaram sem resposta.'],
        ['Trabalho em grupo', 'A gente se encontra na biblioteca depois da aula. Levar o esboço da apresentação e dividir as partes da pesquisa.'],
        ['Referências para a pesquisa', 'Organizar os artigos por tema. Para cada um, registrar a pergunta central e a página com o trecho mais útil.'],
        ['Revisão da prova', 'Refazer a lista sem olhar o gabarito. Marcar os pontos em que precisei consultar o caderno e voltar a eles amanhã.'],
        ['Materiais do semestre', 'Separar os cadernos das duas disciplinas e conferir as datas de devolução dos livros. Renovar a carteira de estudante.'],
      ]),
      category('chemistry', 'Química', [
        ['Elétrons', 'Revisar a distribuição dos elétrons em níveis de energia. Fazer um desenho comparando o átomo neutro de sódio com o íon positivo.'],
        ['Tabela periódica', 'Separar os elementos por família e observar como as propriedades mudam ao longo de um período.'],
        ['Ligações químicas', 'Comparar a ligação iônica do sal de cozinha com as ligações covalentes da molécula de água.'],
        ['Ácidos e bases', 'Rever a escala de pH e organizar os exemplos da aula em uma tabela com três colunas.'],
        ['Equilíbrio químico', 'Desenhar um gráfico mostrando as velocidades das reações direta e inversa até atingirem o equilíbrio.'],
      ]),
      category('history', 'História', [
        ['Brasil colonial', 'Marcar no mapa os principais portos e caminhos que ligavam o litoral às regiões de mineração.'],
        ['Revolução Industrial', 'Comparar os horários e as condições de trabalho nas oficinas e nas primeiras fábricas.'],
        ['Cidades medievais', 'Observar como as feiras, as muralhas e as rotas comerciais influenciavam o crescimento das cidades.'],
        ['História oral', 'Preparar perguntas abertas sobre as mudanças do bairro. Pedir autorização para gravar antes de começar cada entrevista.'],
        ['Fontes históricas', 'Escolher uma fotografia, uma carta e um jornal da mesma época. Anotar o que cada documento mostra e o que deixa de fora.'],
      ]),
    ] },
  ]
}

export function dateLabel(time: number) {
  const today = new Date()
  const date = new Date(time)
  if (date.toDateString() === today.toDateString()) return 'Hoje'
  today.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Ontem'
  return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')
}

export function notePreview(text: string) {
  return text.replace(/\n{2,}/g, '\n').replace(/^#{1,6} +|^> |^`{3}.*$|^\*{3}$/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/~~(.+?)~~|`([^`]+)`/g, '$1$2')
    .replace(/^[-*] \[([ x])\] /gm, (_, checked) => checked === 'x' ? '☑ ' : '☐ ')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/([*_])([^*_\n]+?)\1/g, '$2').replace(/^[-*] /gm, '• ')
}

export function normalized(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function defaultCategory(categories: Category[]) {
  return categories.find(item => normalized(item.name) === 'geral') ?? categories[0]
}
