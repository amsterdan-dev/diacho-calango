# Interface com shadcn/ui

[Planejamento](../README.md) · [Guia visual](../DESIGN.md)

**Use o shadcn/ui para todo componente de interface que exista no [catálogo oficial](https://ui.shadcn.com/docs/components).** Só crie uma implementação própria ou use outra biblioteca quando o shadcn/ui não tiver equivalente, inclusive por composição. Uma diferença de aparência se resolve com variantes e estilos.

## Como aplicar a regra

1. Procure o componente em [src/components/ui](../src/components/ui) e no catálogo. Se faltar no projeto, instale com `npx shadcn add nome-do-componente`, seguindo a configuração em [components.json](../components.json).
2. Monte a funcionalidade nos componentes do app. Use Tailwind e as variáveis de [styles.css](../src/styles.css) para manter a tipografia, o espaçamento e as cores dos workspaces. Preserve os estados de foco, seleção e teclado.
3. Se o recurso não existir no catálogo, registre aqui a lacuna e limite a exceção à parte que precisa dela.

## Componentes usados

| Área | Componentes do shadcn/ui |
| --- | --- |
| Escolha de workspace | `ScrollArea` com seções de uma tela, `Button` com `Link` do TanStack Router, `Separator`, `Avatar`, `DropdownMenu` e `Dialog` |
| Novo workspace | `Dialog`, `Field`, `Input`, `FieldError`, `ScrollArea`, `ToggleGroup` de escolha única, `ToggleGroupItem` e `Button` |
| Configurações do workspace | `Dialog`, `ScrollArea`, `Field`, `FieldLabel`, `Input`, `FieldError`, `Button`, seletor de capas e `AlertDialog` |
| Cabeçalho compartilhado | `Button`, `Link` do TanStack Router, `Avatar`, `DropdownMenu` e `Dialog` |
| Categorias | `Button`, `DropdownMenu` e `Separator` para as setas, o índice e o indicador da categoria atual |
| Busca | `Button`, `KbdGroup`, `Kbd`, `Dialog`, `ToggleGroup`, `ToggleGroupItem`, `Command`, `CommandInput`, `CommandList`, `CommandGroup` e `CommandItem` |
| Lista e leitura | `ScrollArea`, `ItemGroup`, `Item`, `ItemContent`, `ItemHeader`, `ItemTitle`, `ItemDescription`, `ItemActions`, `DropdownMenu` e `Empty` |
| Visão geral | `Button`, `Dialog`, `DialogTitle`, `DialogClose`, `ScrollArea`, `ItemGroup`, `Item`, `ItemTitle` e `ItemDescription` |
| Criação e edição de nomes | `Dialog`, `Field`, `FieldLabel`, `FieldError`, `Input` e `Button` |
| Exclusão, erros e carregamento | `AlertDialog`, `Alert` e `Skeleton` |
| Modal de escrita | `Dialog`, `DialogContent`, `DialogTitle`, `DialogClose`, `ScrollArea`, `Textarea` e `Button` |
| Seleção de texto e links | `ButtonGroup`, `Toggle`, `Separator`, `Button`, `Dialog` e `Input` |
| Menu de blocos com `/` | `Popover`, `PopoverAnchor`, `PopoverContent`, `Command`, `CommandInput`, `CommandList`, `CommandItem` e `CommandEmpty` |
| Tarefas, tabelas e divisores | `Checkbox`, `Table`, `TableBody`, `TableRow`, `TableHead`, `TableCell` e `Separator` |

## Navegação entre workspaces

A página inicial abre com o nome **Diacho Calango** e um [calango sobre uma pedra](../public/calango.webp), desenhado a lápis de cor. Nas telas horizontais, o nome dá espaço à ilustração entre as duas palavras. Nas verticais, fica acima dela. As próximas seções mostram um workspace por tela, com encaixe vertical. O nome à direita fica centralizado na altura da tela. Apenas o link no nome e na seta ao lado abre o workspace.

O seletor fica no topo no computador e no rodapé no celular. Clicar no centro abre um índice para ir a qualquer seção. As setas, a roda do mouse, o toque e as teclas de navegação percorrem as seções. **Home** e a marca voltam à abertura. **End** leva ao último workspace.

A [marca do cabeçalho](../public/calango-marca.png) mostra o perfil do calango na home e nos workspaces. O mesmo desenho identifica o atalho na tela de início e o [favicon](../public/favicon.ico) de 16, 32 e 48 pixels.

Na home, as fontes Imbue e Instrument Serif são locais. O [Motion](https://motion.dev/) acompanha a rolagem para misturar as cores do céu e movimentar as ilustrações. Com movimento reduzido, as setas levam direto à seção e os animais ficam imóveis. Os controles continuam sendo componentes do shadcn/ui.

Cada workspace tem uma folha de caderno ilustrada. Em Pessoal, o tom canela vem do casco do tatu. Em Trabalho, o azul vem das asas da arara. Em Estudos, o tom de mel vem dos olhos da coruja. Voltar de um workspace retoma sua seção.

O [catálogo da fauna](fauna.md) reúne seis aves, seis mamíferos, seis répteis, seis peixes e seis insetos. O identificador salvo no workspace mantém a capa ao recarregar, editar notas ou mudar de tela.

A [paleta](paleta.png) vem do campo `color` de cada animal em [animals.json](../src/features/covers/animals.json). O Motion interpola apenas a cor de fundo da seção. Ao abrir o workspace, a interface usa a mesma cor sob os mesmos seis gradientes radiais de [`.home-sky`](../src/features/workspaces/workspaces.css). A textura permanece fixa. As cores de destaque dos controles permanecem em [styles.css](../src/styles.css).

Os [desenhos dos animais](../public/animais) são arquivos WebP com fundo transparente. O [componente de capa](../src/features/covers/workspace-cover.tsx) coloca cada desenho em uma folha horizontal de proporção 4:3 e preserva as proporções do animal. A folha usa a mesma classe `.sheet` das notas e do editor. A textura, as perfurações, a margem colorida e as pautas vêm do [CSS compartilhado](../src/styles/paper.css). Assim, o papel aparece entre os traços de lápis e aquarela.

## Novo workspace

[Ver no computador](novo-workspace.png) · [Ver no celular](novo-workspace-celular.png)

Na home, o botão **Novo workspace** abre o [modal de criação](../src/features/workspaces/workspace-cover-dialog.tsx). A grade mostra o animal na folha, o fundo, o nome e o código hexadecimal. A seleção inclui o animal e sua cor. O nome do workspace e a ação de criar continuam visíveis ao rolar as capas.

O app sugere um animal livre ou, quando todos já aparecem na biblioteca, um dos menos usados. Uma borda e uma marca de seleção indicam a escolha. Ao selecionar uma capa repetida, o rodapé informa onde ela aparece. Um erro no nome mantém a escolha para que a pessoa possa corrigir o campo e tentar de novo.

Clique, toque ou use as setas com a grade em foco. **Home** e **End** levam à primeira e à última capa. **Esc** ou o botão de fechar descartam a escolha. **Criar workspace** salva o nome e a chave do animal, cria a categoria Geral e leva à seção correspondente na lista. A entrada continua sendo pelo nome do workspace.

## Configurações do workspace

As capturas abaixo registram o modal. A barra ao fundo é anterior à busca no cabeçalho e à visão geral.

[Ver no computador](configuracoes-workspace.png) · [Ver no celular](configuracoes-workspace-celular.png)

No workspace aberto, a engrenagem ao lado do perfil abre as [configurações](../src/features/workspaces/workspace-settings-dialog.tsx). **Trocar capa** abre a mesma galeria da criação, com o animal atual marcado. **Usar capa** atualiza a prévia. **Salvar** aplica o nome, a capa e as categorias ao workspace. Fechar o modal descarta as edições pendentes. O endereço permanece o mesmo.

**Nova categoria** abre um campo na lista. O lápis edita o nome na própria linha. A tecla **Enter** ou a marca de confirmação aceita a edição. **Esc** cancela a edição da linha. Nomes repetidos, vazios, iniciados por ponto ou com barras são recusados.

**Excluir uma categoria apaga todas as notas dela.** A confirmação mostra o nome da categoria e, se houver notas, quantas serão apagadas. A exclusão só se aplica ao clicar em **Salvar**. Até lá, fechar as configurações descarta a mudança. Se a categoria excluída estava aberta, a lista passa para **Geral** ou para a primeira categoria restante. A última categoria fica protegida.

**Excluir workspace** tem confirmação própria e efeito imediato. Remove o workspace e suas notas do armazenamento deste navegador e volta à home. O protótipo não altera repositórios do GitHub. Os [testes das configurações](../tests/settings.spec.ts) cobrem a gravação, o cancelamento, a exclusão e o uso em telas pequenas.

As duas capturas acima mostram o protótipo no Chrome com os dados de demonstração e a arara do [catálogo](fauna.md).

## Workspace e editor

A seção da home e o workspace usam o mesmo componente de ilustração. Apenas o animal daquela seção aparece na cena, com o mesmo tamanho e na mesma posição. A coluna de leitura fica à direita em telas horizontais e abaixo da ilustração em telas verticais. O calango continua na marca do cabeçalho.

Ao abrir o workspace, o nome da seção desaparece, o seletor sobe e a coluna de notas entra pela direita. O seletor de categorias desce após uma breve pausa. Ao voltar, as notas saem pela direita e o título da seção reaparece. A marca, a conta, o fundo e o animal ficam imóveis. O TanStack Router usa a API View Transitions do navegador para animar somente as partes que mudam. A navegação continua disponível sem a animação quando o navegador não oferece a API ou quando a pessoa prefere movimento reduzido.

Os títulos das notas usam Instrument Serif. Imbue identifica o workspace, o seletor e as datas. As prévias e o corpo do editor usam Geist. O cabeçalho da folha aberta mantém o workspace, a categoria e o estado do salvamento à vista durante a rolagem.

O botão **Voltar aos workspaces** fica abaixo da marca, na altura do nome do workspace. Em telas verticais ou muito baixas, a seta fica ao lado do título. Tanto ela quanto a marca levam de volta à mesma capa na home.

O controle central percorre as categorias horizontalmente. A linha sob o nome indica a posição da categoria ativa. O nome abre o índice e a ação **Nova categoria**. A primeira categoria desativa a seta para a esquerda. A última desativa a seta para a direita.

Cada categoria começa no topo.

Os [testes de navegação](../tests/workspaces.spec.ts) cobrem a escolha, o retorno, a separação das notas e endereços desconhecidos.

### Visão geral

[Ver no computador](visao-geral.png) · [Ver no celular](visao-geral-celular.png)

**Visão geral**, ao lado de **Nova nota**, distribui as folhas da categoria atual em [uma grade de tela inteira](../src/features/notes/overview/note-overview.tsx). Cada folha mostra posição, título e trecho do texto. A grade tem quatro colunas em telas largas, três até 1240 px e duas até 900 px. O cabeçalho mantém o workspace, a categoria e a quantidade de notas à vista.

- Clique ou toque na folha para editar. Ao fechar o editor, você volta ao mesmo ponto da grade.
- Arraste a folha até a posição desejada. Segure junto à borda superior ou inferior para percorrer outras linhas. No celular, um toque prolongado inicia o arraste e deslizar de imediato rola a grade.
- Com a folha em foco, **Enter** abre o editor. Para mover a folha, pressione **Espaço**, escolha a posição com as setas e confirme com **Espaço**. **Esc** cancela o movimento. Enquanto o arraste estiver ativo, clicar em outra folha mantém a grade aberta e o editor fechado.
- Os números acompanham o arraste. Soltar grava a ordem no armazenamento local da categoria e atualiza a lista sem mudar a data das notas. Se a categoria estiver vazia, o botão da grade fica desativado.

**X** ou **Esc** volta à lista. O [Motion](../src/features/notes/overview/use-overview-motion.ts) mede as posições nas duas vistas a cada troca. A sequência de saída começa pelas últimas folhas da nova ordem. Só as folhas visíveis em pelo menos uma das vistas participam da animação, que dura até 800 ms. Com movimento reduzido, a troca é imediata. Os [testes da grade](../tests/overview.spec.ts) cobrem a sequência, o teclado, o toque e a ordem após recarregar.

As capturas mostram uma categoria de teste no Chrome com as 45 notas de demonstração e mais cinco exemplos. Os workspaces iniciais continuam com cinco notas por categoria.

### Busca por notas

[Ver no computador](busca.png) · [Ver no celular](busca-celular.png)

Clique ou toque em **Ctrl + K** no cabeçalho ou use **Ctrl + K** ou **⌘ + K** no teclado. No workspace, a [busca](../src/features/search/note-search.tsx) começa em **Neste workspace** e percorre todas as categorias. **No site todo** inclui os demais workspaces sem apagar o que foi digitado. Na home, a busca sempre abrange toda a biblioteca local.

A [pesquisa](../src/features/search/index-notes.ts) considera o título e o texto das notas, sem distinguir maiúsculas e acentos. A prévia preserva identificadores como `API_BASE_URL` e o conteúdo de blocos de código. Em telas baixas, a busca leva em conta a altura visível acima do teclado virtual. Cada nota aparece uma vez, com a categoria e um trecho que inclui a primeira ocorrência no texto. A cor e o animal identificam o workspace de cada grupo. As setas **↑** e **↓** percorrem a lista. **Esc** fecha a busca.

Clique, toque ou pressione **Enter** para abrir a nota na categoria e no workspace de origem. O editor destaca ocorrências no título e no corpo, com [limite de realces em navegadores sem CSS Custom Highlight](editor.md#editor-e-controles). Ele posiciona a primeira no centro da área de leitura sempre que há espaço para rolar. A posição só muda automaticamente ao abrir. Ao fechar o editor, a folha volta a ter foco. Os [testes de busca](../tests/search.spec.ts) verificam também a gravação no workspace correto.

As capturas mostram o Chrome com a busca por “estudante” nos três workspaces de demonstração. As miniaturas vêm do [catálogo da fauna](fauna.md). Bibliotecas já salvas mantêm o conteúdo original.

Veja o destaque [no computador](busca-no-editor.png) e [no celular](busca-no-editor-celular.png). As duas capturas usam uma nota longa de teste no Chrome, com duas ocorrências de “estudante” no meio do texto.

### Troca de categoria

Ao usar as setas, o teclado ou o índice, cada folha enrola da borda lisa, à direita, até a faixa perfurada, à esquerda. A direção do papel é a mesma ao avançar e ao voltar. Para dar a aparência de uma única folha, o diâmetro do rolo fechado é de 4,8% da largura do papel, entre 16 e 29 px. O nome da categoria e a lista mudam juntos quando o conteúdo está coberto. As novas notas desenrolam para a direita.

O [controle de troca](../src/features/notes/use-category-turn.ts) usa [Motion](https://motion.dev/docs/animate) para enrolar em 400 ms e desenrolar em 440 ms. Com as folhas fechadas, há uma pausa de 100 ms para acomodar as diferenças de altura e de posição das notas visíveis. O [CSS](../src/features/notes/notebook.css) mantém o texto na largura original e recorta a parte já enrolada. O verso mostra a textura, as [pautas](../src/features/notes/paper/paper-coil-lines.svg) e a [espiral](../src/features/notes/paper/paper-coil.svg) do papel. O volume e a sombra seguem a ideia de [curvar a folha em torno de um cilindro](https://devblogs.microsoft.com/cppblog/project-austin-part-2-of-6-page-curling/).

Apenas uma lista fica montada. Ela não recebe cliques durante a troca. As setas continuam disponíveis para mudar de destino ou voltar no meio do movimento. A mensagem de categoria vazia entra ou sai em 140 ms. Com movimento reduzido a troca é imediata. Os [testes de categoria](../tests/category-turn.spec.ts) conferem o fechamento, a troca de conteúdo, a abertura, a inversão e os comandos rápidos.

### Rolagem das notas

As folhas acompanham uma esteira vertical. O papel se curva para trás no topo e no rodapé, com uma sombra na dobra. A área de leitura fica plana. O título do workspace, os controles e a ilustração permanecem parados.

O [filtro SVG](../src/features/notes/list/note-roll.tsx) atua na janela de rolagem do ScrollArea. A [projeção cilíndrica](../src/features/notes/list/paper-roll.ts) gera dois mapas de deslocamento a partir das dimensões visíveis. Vermelho e verde deslocam os pixels na horizontal e na vertical, e azul controla a sombra. Texto, pautas, furos e botões passam pela mesma curva. A mesma projeção localiza o botão sob o clique ou toque. O editor permanece fora do filtro.

Cada dobra ocupa até um quarto da altura da lista, com limite de 126 px. O [controle da lista](../src/features/notes/list/use-note-scroll.ts) usa o [scroll do Motion](https://motion.dev/docs/scroll) para desenrolar as pontas nos últimos 46 px do percurso. A primeira e a última folha ficam inteiras. A edição e as mudanças de tamanho atualizam os limites. O filtro só gera mapas quando as notas ultrapassam a altura disponível. Se todas couberem após redimensionar a janela, os mapas são liberados. A preferência de movimento reduzido é observada mesmo com a página aberta.

No computador, cada passo da roda acrescenta 65% do deslocamento ao destino da lista. Uma mola amortecida do Motion conserva a velocidade entre passos e desacelera ao fim do impulso. O toque e os gestos finos do trackpad mantêm a inércia do navegador. Com foco na lista, **Home** e **End** levam à primeira e à última posição de leitura.

O [controle de rolagem](../src/features/notes/list/note-scrolling.ts) reserva o equivalente à altura visível da coluna antes da primeira folha e depois da última. As notas podem sair completamente de vista num único gesto. A lista abre na primeira folha e as dobras da esteira acompanham os limites de leitura. A altura das margens é recalculada quando a coluna muda de tamanho.

Após 150 ms sem novos impulsos e com a lista desacelerando, a mola traz as folhas de volta à extremidade mais próxima. Enquanto o dedo ou a barra estiverem pressionados, o retorno espera. Um novo gesto interrompe o retorno. Parar entre as notas preserva a posição escolhida. A lista vazia e uma única nota que caiba na tela dispensam as margens. Com movimento reduzido, a rolagem é nativa, sem margens adicionais, mola ou curva.

Os [testes de rolagem](../tests/scroll.spec.ts) cobrem as dobras no computador e no celular, inclusive em paisagem, o retorno nas duas extremidades com roda e toque, o menu sobre o papel curvado, as listas curtas e o movimento reduzido.

### Folha de caderno

Cada nota mostra título, data, menu de ações e até três linhas do texto. A prévia e o [editor visual](editor.md) usam o mesmo papel pautado, com a margem na cor do workspace. Uma [máscara SVG](../src/styles/paper-edge.svg) deixa o fundo aparecer pelos furos na borda esquerda. A textura e as pautas ficam no [CSS do papel](../src/styles/paper.css).

Ao clicar na folha, o [Motion](../src/features/notes/editor/use-sheet-motion.ts) expande a área visível da nota até o tamanho do editor em 480 ms. O título acompanha a folha enquanto a prévia dá lugar aos blocos editáveis. A lista fica desfocada e mantém a rolagem. Ao fechar, o app mede a nota atualizada e faz o caminho inverso em 390 ms. Se a abertura ainda estiver em andamento, o retorno começa do ponto em que ela parou.

**Nova nota** e **Criar primeira nota** mostram o papel enrolado junto aos furos. O rolo aparece em 100 ms e a folha abre para a direita em 440 ms. O título já recebe a digitação durante a abertura. Se a pessoa fechar a folha vazia, ela enrola em até 400 ms a partir da posição atual e desaparece em 100 ms. A lista permanece intacta. O editor e a troca de categoria compartilham o [movimento do papel](../src/features/notes/paper/paper-coil.ts).

O salvamento manual e o automático mantêm as folhas no lugar enquanto o editor está aberto. Ao fechar com alterações, o app salva a nota. Se ela for nova, a [lista desliza até o início](../src/features/notes/list/note-scrolling.ts) e abre espaço na primeira posição enquanto o editor encolhe. A lista para um pouco antes de a folha se encaixar e receber o foco. O movimento dura de 460 a 760 ms conforme a distância. Se a categoria estava vazia, a folha vai direto para a primeira posição.

Ao editar uma nota existente, a lista preserva a posição de leitura. Se a folha de destino estiver fora da área visível, a transição dura 200 ms. Com movimento reduzido, a nova nota assume a primeira posição imediatamente. Os [testes de criação](../tests/new-note.spec.ts) cobrem a abertura, o retorno à lista e a interrupção por Esc.

### Exclusão de uma nota

Ao confirmar **Excluir**, o app remove a nota do armazenamento local. O [componente da lista](../src/features/notes/list/note-row.tsx) mantém a folha na tela sem aceitar interações durante a saída. Ela enrola da direita até os furos em 400 ms e desaparece em 140 ms. As folhas seguintes sobem em 340 ms para ocupar a altura da nota e o intervalo entre as folhas. No fim da lista, a rolagem acompanha a nova altura.

O foco passa para a nota seguinte ou, ao excluir a última da lista, para a anterior. Se a categoria ficar vazia, **Criar primeira nota** aparece assim que o rolo desaparece. Com movimento reduzido, a lista muda imediatamente. Os [testes de exclusão](../tests/delete-note.spec.ts) verificam também o cancelamento e a posição das folhas no computador e no celular.

## Exceções atuais

A [área de edição](editor.md) precisa converter Markdown em texto formatado editável e preservar a formatação ao salvar. O catálogo não oferece um editor visual de Markdown. O Plate cuida do texto editável, da seleção, do posicionamento da barra flutuante, da conversão de Markdown e da movimentação de blocos com React DnD. Os campos e comandos visíveis usam shadcn/ui.

Na visão geral, o dnd-kit cuida da reordenação em duas dimensões por mouse, toque e teclado, incluindo a rolagem nas bordas. O shadcn/ui fornece as folhas, os botões e o diálogo.
