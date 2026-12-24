---
name: Diacho Calango
description: Protótipo da lista de notas e do editor.
colors:
  background: "#ffffff"
  paper: "#fffefb"
  foreground: "#202026"
  primary: "#6744d9"
  purple: "#5e3bc9"
  chosen: "#ede9fc"
  work: "#086c63"
  work-primary: "#087c70"
  work-chosen: "#def2ed"
  study: "#a54824"
  study-primary: "#b3532e"
  study-chosen: "#fceae0"
  border: "#e9e9ef"
  destructive: "#be3341"
typography:
  title:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(1.5rem, 5.5cqw, 2.12rem)"
    fontWeight: 400
    lineHeight: 1.13
  body:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: "clamp(24px, 4.6cqw, 29px)"
rounded:
  md: "0.375rem"
  workspace: "999px"
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.background}", rounded: "{rounded.md}" }
  button-destructive: { backgroundColor: "{colors.destructive}", textColor: "{colors.background}", rounded: "{rounded.md}" }
  input: { rounded: "{rounded.md}", height: "2.25rem" }
  workspace-active: { backgroundColor: "{colors.paper}", textColor: "{colors.foreground}", rounded: "{rounded.workspace}" }
  category-active: { textColor: "{colors.purple}" }
  note-title: { textColor: "{colors.foreground}", typography: "{typography.title}" }
---

# Diacho Calango · Interface do protótipo

## Overview

**A lista é o espaço de leitura.** O desenho de referência orienta a divisão entre navegação e notas. As cores e a fonte registram a versão atual do protótipo e podem mudar.

- Cada nota mostra o título e o conteúdo na mesma coluna.
- Ao lado de **Nova nota**, o botão **Visão geral** abre a [grade numerada](docs/interface.md#visão-geral). As folhas preservam os furos, as pautas e o tom do workspace. A posição de cada uma acompanha o arraste e as últimas voltam primeiro ao fechar.
- As categorias aparecem como texto na barra superior.
- **Ctrl + K** abre a [busca](docs/interface.md#busca-por-notas) no cabeçalho. A cor e o animal identificam cada grupo de notas. O nome do workspace acompanha a rolagem. Ao abrir um resultado, o editor mantém o destaque amarelo no título e no texto e leva a pessoa à primeira ocorrência.

## Capas de workspace

O [catálogo da fauna brasileira](docs/fauna.md) reúne 30 animais. Consulte as miniaturas e busque o nome científico antes de criar outra capa. O calango da abertura apoia as quatro patas na pedra. O perfil da cabeça, com a garganta amarela e as pintas azuis, identifica a marca no cabeçalho e o ícone da aba.

Cada capa combina um tom de céu, uma folha de caderno e um animal em pose natural. O lápis de cor e a aquarela deixam falhas por onde aparecem as pautas. A imagem transparente contém apenas o desenho. O componente `WorkspaceCover` mantém a mesma folha na lista e no workspace aberto. As três capas iniciais continuam associadas a Pessoal, Trabalho e Estudos.

O [modal de criação](docs/interface.md#novo-workspace) reproduz a paleta em uma grade de duas a cinco colunas. Cada opção combina a miniatura na folha pautada, a textura da seção, o nome e o hexadecimal. A seleção usa contorno e marca de confirmação. No rodapé, a amostra de cor acompanha o nome da capa, mesmo com a grade rolada.

No workspace, a engrenagem preserva o degradê do botão de criação da home. O seletor central indica a posição pela linha sob o nome. Nas [configurações](docs/interface.md#configurações-do-workspace), a miniatura abre a paleta com a capa atual selecionada. O modal usa o mesmo fundo marfim, títulos em Instrument Serif e controles em Geist. As categorias ocupam linhas separadas por fios finos. Em telas baixas o conteúdo rola entre o título e as ações.

## Colors

**Fundos.** A [paleta das 30 capas](docs/paleta.png) usa tons pastéis inspirados nas próprias ilustrações. O azul das asas da arara, a menta das nadadeiras da tartaruga e a lavanda da cauda do beija-flor dão continuidade à paleta da referência. Os tons quentes vêm da plumagem, dos pelos e dos cascos. O [catálogo](src/features/covers/animals.json) concentra o valor hexadecimal em `color`. A home e o workspace aberto combinam esse valor com a mesma textura de luz difusa de `.home-sky`. Consulte o [guia de manutenção](docs/fauna.md#cor-de-cada-capa) para ajustar uma cor ou cadastrar um animal.

**Controles.** O papel claro destaca o texto escuro. As cores de destaque abaixo identificam os três workspaces iniciais. Os novos usam o violeta nos controles. O vermelho identifica erros e a confirmação de exclusão.

| Workspace | Cor | Texto e ícone | Ação principal | Fundo da seleção |
| --- | --- | --- | --- | --- |
| Pessoal | Violeta | `#5e3bc9` | `#6744d9` | `#ede9fc` |
| Trabalho | Verde-petróleo | `#086c63` | `#087c70` | `#def2ed` |
| Estudos | Terracota | `#a54824` | `#b3532e` | `#fceae0` |

## Typography

Instrument Serif identifica o título da nota e do editor. Imbue aparece na navegação e nas datas. Geist é a fonte de leitura e dos controles de formulário. Na lista, o tamanho do título acompanha a largura do contêiner e a prévia alinha as linhas às pautas da [folha](src/styles/paper.css).

## Layout

A home ocupa uma janela por seção. O cabeçalho mantém marca, seletor central e conta. No workspace, o seletor percorre as categorias. A capa fica à esquerda e a [coluna de notas](src/features/notes/notebook.css) usa a metade direita. A largura padrão das folhas tem limite de 735 px.

- Em janelas quadradas ou verticais, a capa sobe e a coluna ocupa toda a largura disponível.
- O [editor](src/features/notes/editor/sheet-editor.css) usa até 860 × 880 px em paisagem ampla. Até 790 px de largura ou em retrato, usa 92% da altura dinâmica e 18 px de margem lateral. Até 600 px, as margens passam a 8 px nas laterais e 12 px em cima e embaixo. Em paisagem com até 520 px de altura, a folha usa 96% da altura dinâmica.

## Components

**Use shadcn/ui em toda a interface.** Para manter a identidade do Calango, adapte as variantes, a composição e os estilos. Uma implementação própria ou de outra biblioteca só cabe quando o shadcn/ui não oferece o componente. O [mapa de componentes](docs/interface.md) registra as escolhas do protótipo.

- **Navegação** — A seção ativa usa a cor da capa e o seletor indica sua posição por um traço. Na [troca de categoria](docs/interface.md#troca-de-categoria), as folhas enrolam da direita até os furos à esquerda. O nome e as notas mudam quando o papel fecha. As novas folhas desenrolam para a direita.
- **Notas** — Cada nota ocupa uma folha pautada. Durante a [rolagem vertical](docs/interface.md#rolagem-das-notas), a folha se curva como uma esteira no topo e no rodapé. No centro ela continua plana e nítida. A inércia permite que as folhas saiam de vista pelas duas pontas e voltem suavemente ao fim do gesto. Clicar na folha abre o editor. Ao [excluir uma nota](docs/interface.md#exclusão-de-uma-nota), a folha enrola até os furos e desaparece. As seguintes sobem suavemente para ocupar o espaço.
- **Editor** — A nota nova desenrola da margem perfurada para a direita. Se a pessoa fechar a folha vazia, ela volta a enrolar e desaparece. Ao fechar a nota nova já salva, a lista desliza até o topo e abre espaço para a folha encolher até a primeira posição. O título e o corpo da nota ficam alinhados. O título varia de 2,35 a 3,25rem e passa a 2rem até 600 px. O estado de salvamento fica ao lado de “Salvar”. A formatação aparece junto ao texto selecionado. O comando `/` abre o menu na posição do cursor.
- **Blocos** — A alça de seis pontos fica na margem esquerda e aparece ao passar o ponteiro ou receber foco. Em telas de toque, a alça permanece visível. Durante o arraste, o bloco fica translúcido e uma linha na cor do workspace indica o destino.
