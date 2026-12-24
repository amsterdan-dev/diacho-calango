# Diacho Calango · Workspace · Operate

## Direction contract

**THESIS** Cada nota é uma folha de caderno. A própria folha cresce até virar o editor e encolhe de volta ao seu lugar na lista.

**OWN-WORLD** O céu colorido e o animal de cada workspace continuam a ilustração da home. Imbue para datas e controles, Instrument Serif para títulos e Geist para os trechos e a escrita. Papel marfim, furos de espiral à esquerda, margem na cor do workspace e pautas suaves. Controles shadcn/ui e editor Plate.

**STORY** A pessoa confirma o workspace pelo nome e pela cena. Troca de categoria pelas setas ou pelo índice. As folhas enrolam da borda lisa até a faixa perfurada em 400 ms. O nome e as notas mudam com o papel fechado. Depois de 100 ms, as novas folhas desenrolam para a direita em 440 ms. O modal preserva o contexto e salva as alterações antes de fechar.

**FIRST VIEWPORT** O cabeçalho traz o seletor horizontal de categorias no centro, com o indicador sob o nome. A engrenagem junto ao perfil abre as [configurações do workspace](../../docs/interface.md#configurações-do-workspace). O atalho **Ctrl + K** no cabeçalho abre a [busca por notas](../../docs/interface.md#busca-por-notas). O nome do workspace e a ação de criar ficam acima da coluna de notas. O animal mantém o espaço da capa, à esquerda na horizontal e acima das notas na vertical. No celular o seletor fica ao alcance do polegar.

**MOVIMENTO** A cena escolhida permanece. O título cede lugar às notas que deslizam da direita. O seletor sobe e outro desce depois de uma pausa. A seta do nome responde ao ponteiro, sem inclinar a ilustração. A troca dura até 660 ms e anima só transformação e opacidade dos elementos que mudam. Movimento reduzido mantém a troca direta.

**FOLHA** A nota nova surge enrolada junto aos furos e desenrola para a direita. Ao fechar vazia, ela enrola de volta e desaparece. Ao fechar salva, a lista desliza até o topo e abre espaço para a folha encolher até a primeira posição em 460 a 760 ms. Nas notas existentes, o título acompanha a expansão em 480 ms e o retorno em 390 ms. Os furos mantêm o tamanho e a lista preserva a rolagem. Se a nota existente estiver fora da área visível, a transição dura 200 ms. Com movimento reduzido, a mudança é imediata.

**ROLAGEM** As folhas passam por uma esteira vertical. Pautas, texto, furos e controles se curvam juntos nas extremidades, com sombra na dobra. O centro é plano e nítido. O toque acompanha o dedo. Os impulsos da roda se somam. Uma margem do tamanho da área de leitura em cada ponta permite que as folhas saiam de vista e voltem quando o gesto termina. Com movimento reduzido, a rolagem é nativa e só as bordas se misturam ao fundo.

**VISÃO GERAL** O botão de grade ao lado de **Nova nota** distribui as folhas da categoria em tela cheia sobre o mesmo céu. Cada folha traz a posição, o título e uma prévia pautada. Arrastar muda a ordem, tocar abre o editor. Ao fechar a grade, as últimas folhas voltam primeiro e a lista mantém a nova ordem.

**EXCLUSÃO** Depois da confirmação, apenas a folha excluída enrola até os furos e desaparece. As seguintes sobem juntas, preservando o tamanho do papel e o espaçamento. A categoria vazia aparece quando o último rolo some.

**FORM** seed: none (pinned) “repita o header do site”, “<- quimica -> 4”, “quero a segunda. que tem os buraquinho de folha de caderno”, “a animação inversa tbm tem que existir”.

**FINISH** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
