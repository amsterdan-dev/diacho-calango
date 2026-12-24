# Editor visual e salvamento

[Voltar ao planejamento](../README.md) · [Integração com o GitHub](github.md)

O [modal da nota](../src/features/notes/editor/note-editor.tsx) coordena a persistência local e a animação. O [editor de blocos](../src/features/editor/visual-editor.tsx) converte o corpo entre Plate e Markdown. Consulte os [testes de persistência, teclado e conversão](correcoes.md) e o [fluxo entre funcionalidades](arquitetura.md).

## Stack definida

- **TanStack Start** cuida das rotas e das funções de servidor. A proposta é validar a sessão, as permissões e o caminho de cada nota no servidor antes de chamar o GitHub. [Funções de servidor do TanStack Start](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions).
- **React** é a base dos componentes da interface, incluindo o seletor de workspace, as categorias e o editor.
- **TanStack Redact** faz a renderização no servidor e a hidratação no navegador. Manter React e React DOM instalados, com os imports habituais. Na integração com Vite, usar o plugin do Redact depois dos plugins do Start e do React. [Integração oficial com TanStack Start](https://tanstack.com/redact/latest/docs/start).

## Editor e controles

O [Plate](https://platejs.org/docs) é o editor visual em React. Ao abrir uma nota, a [folha de caderno](interface.md#folha-de-caderno) se expande em um `Dialog` do shadcn/ui, com o workspace e a categoria no cabeçalho. O título fica em um campo separado do corpo. As pautas acompanham os blocos de texto e deixam espaço livre em tabelas, divisores e blocos de código. O papel e suas marcações são apenas visuais e ficam fora do Markdown. A [regra de interface](interface.md) vale para todos os controles visíveis.

Para voltar à lista, use **Esc**, o **×** ou clique fora da folha. A edição é salva antes de a folha encolher. Se houver um erro de gravação, o editor fica aberto para que a pessoa decida como prosseguir.

- **Abrir pela busca.** O editor mostra a primeira ocorrência e mantém os destaques até fechar a nota. O corpo usa [decorações do Plate](../src/features/editor/search-matches.ts) para até 128 ocorrências. Acima desse limite, uma decoração orienta a rolagem e a API CSS Custom Highlight colore todas as ocorrências. Em navegadores sem suporte a essa API, o corpo exibe os primeiros 128 realces. O título recebe uma camada de cor atrás do campo. Os destaques ficam fora do Markdown. Ao abrir a mesma nota pela lista, o campo de título volta a receber foco normalmente.
- **Criar blocos.** Pressione **Enter** para iniciar outro parágrafo. Digite `/` no início de um bloco de texto ou depois de um espaço para abrir o menu. Filtre pelo nome e use as setas e **Enter**, ou clique na opção. **Esc** cancela. Digite `//` para inserir uma barra literal onde o menu abriria. A busca do menu fica fora do Markdown.
- **Escolher o tipo.** Há texto, três níveis de título, listas com marcadores, numeradas e de tarefas, citação, bloco de código, tabela e divisor. O menu atua sobre o bloco atual. Tabelas e divisores ocupam um bloco próprio.
- **Formatar um trecho.** Ao selecionar texto, aparece uma [barra flutuante](https://platejs.org/docs/toolbar) com negrito, itálico, tachado, código em linha e link. Ao desfazer a seleção, a barra desaparece.
- **Mover blocos.** Ao passar o ponteiro sobre um bloco, aparece uma alça com seis pontos na margem esquerda. Em telas de toque, ela fica visível. [Arraste a alça](https://platejs.org/docs/dnd) e solte onde aparecer a linha na cor do workspace. Com a alça em foco, use **↑** ou **↓**. Cada item de lista pode ser movido separadamente. Citações, tabelas e blocos de código se movem por inteiro.
- **Usar o teclado.** No editor, **Ctrl+B** ou **⌘B** aplica negrito, e **Ctrl+I** ou **⌘I** aplica itálico. Na lista de notas, **←** e **→** trocam a categoria. No editor, essas teclas movem o cursor. Para desfazer, use **Ctrl+Z** ou **⌘Z**. Acrescente **Shift** para refazer.

O [plugin de Markdown](https://platejs.org/docs/markdown) converte o texto da nota em blocos e serializa o conteúdo editado com suporte a GitHub Flavored Markdown. Por exemplo, ao aplicar negrito em “elétrons”, o corpo da nota recebe `**elétrons**`. A ordem dos blocos é a ordem no arquivo. As alças e os identificadores internos do editor ficam fora dele.

Os [testes de interface](../tests/notas.spec.ts) verificam a edição, o arraste, a formatação, o histórico, o salvamento e a reabertura. A abertura direta de uma nota por URL ainda depende da implementação das rotas de notas.

## Contrato do Markdown

A [conversão](../src/features/editor/markdown.ts) é local e usa GitHub Flavored Markdown. Os [testes de ida e volta](../tests/markdown.spec.ts) comparam texto e estrutura depois de salvar e reabrir. Não há garantia de equivalência para todo arquivo externo ou para extensões MDX.

- Colar texto simples mantém a escrita literal. A importação Markdown usa o tipo `text/markdown`. Para conteúdo rico, o Plate interpreta as marcas disponíveis. Sublinhado não é uma marca do editor. Converter um parágrafo em código mantém os rótulos dos links como texto e desfazer restaura os links.
- Links têm destino explícito para evitar que um sufixo passe a fazer parte da URL. A leitura descarta links sintetizados pelo GFM ao interpretar texto escapado. Ao atualizar Plate ou remark, confira essa distinção e os casos com e-mail e www.
- O editor lê código sem a transformação de MDX. Em células, uma quebra HTML vira uma quebra visível. O caso ambíguo de código em linha com barra invertida antes de uma barra vertical usa `<code>` e entidades numéricas. Assim, o separador de colunas continua inequívoco.
- Parágrafos vazios internos são preservados. O último parágrafo vazio funciona como área de continuação e é recriado depois de tabelas e divisores. Quebras consecutivas no fim de um parágrafo usam entidades `&#xA;` para evitar que o Markdown reconstrua uma barra literal. O teste é local. A exibição de espaços e quebras no GitHub ainda depende da integração.
- **Tab** e **Shift+Tab** percorrem as células de uma tabela. Em parágrafos simples, essas teclas devolvem o controle à navegação do diálogo. O [tratamento de teclado](../src/features/editor/keyboard.ts) também corrige a profundidade de tarefas movidas para antes do pai.

## Carregamento e recuperação

O Plate só é solicitado ao abrir uma nota. Durante o carregamento, **Enter** no título leva ao campo Markdown. A digitação permanece nele até a pessoa escolher **Continuar no editor visual**. Se o módulo falhar, a folha oferece **Tentar novamente** e mantém o texto acessível. Os [testes de recuperação](../tests/editor-recovery.spec.ts) simulam atraso e interrupção do download.

Se a serialização falhar, o Plate mantém a edição e o salvamento fica suspenso. Desfaça a alteração incompatível ou copie o texto antes de descartar. Em conflito entre abas, copie o rascunho e confira a outra versão ao recarregar. A cópia de recuperação de um erro de conversão contém o texto visível e pode perder a formatação.

## Como salvar

No protótipo, as notas ficam no armazenamento local do navegador. **Salvar** e o atalho **Ctrl+S** ou **⌘S** solicitam uma gravação imediata. A cada **30 segundos**, o app verifica se há mudanças pendentes. A digitação contínua não reinicia a contagem.

| Situação | Comportamento previsto para a integração com o GitHub |
| --- | --- |
| A pessoa apenas abriu a nota | Ignorar a normalização inicial do editor. Nenhum commit. |
| A nota mudou | Mostrar **Alterações pendentes**. Usar o mesmo procedimento para o botão e o temporizador. |
| Uma gravação está em andamento | Mostrar **Salvando…**. Evitar dois envios do mesmo texto. Se houver uma nova solicitação com texto diferente, aguardar a anterior terminar e usar o SHA atualizado. |
| O GitHub confirmou a gravação | Marcar como salva apenas a versão enviada. Se a pessoa continuou escrevendo, manter as mudanças seguintes pendentes. |
| A pessoa muda de nota | Se houver alterações, tentar salvar antes de trocar. Em caso de erro, manter o rascunho aberto. Cancelar o temporizador da nota anterior ao sair. |
| A nota foi excluída | Cancelar qualquer salvamento pendente antes de excluir. Um temporizador antigo nunca deve recriar a nota. |
| O editor não conseguiu abrir o Markdown com segurança | Preservar o arquivo original, suspender as gravações e oferecer a leitura do texto original. |
| Houve conflito ou perda de acesso | Pausar as gravações da nota, preservar o rascunho e explicar como resolver. Ver [tratamento de conflitos](github.md#salvamento-e-conflitos). |

O botão **Fechar editor**, a tecla **Esc** e o clique no fundo tentam gravar o rascunho antes de fechar. Se um menu de edição estiver aberto, **Esc** dispensa primeiro esse menu. O editor usa `useBlocker` do TanStack Router para salvar o rascunho no workspace de origem ao voltar à lista, inclusive pelo histórico do navegador. Se o salvamento falhar, a navegação é interrompida.

Se o navegador recusar a gravação, escolha **Salvar** para tentar de novo ou **Fechar e manter nesta aba** para continuar com uma cópia temporária. A nota fica disponível para reabrir na lista. Recarregar ou fechar a página antes de salvar descarta as mudanças temporárias. A próxima gravação bem-sucedida inclui os rascunhos pendentes desta aba.

O evento `onValueChange` do Plate atualiza o rascunho em memória. Abrir uma nota ou selecionar um trecho mantém o estado **Salvo**. Editar o conteúdo ou mover um bloco muda o estado para **Não salvo** enquanto houver diferença em relação à versão gravada.

**Exemplo.** Se a pessoa editar a nota e clicar em **Salvar** aos 20 segundos, o ciclo dos 30 segundos não faz nada se o texto continuar igual. Se ela voltar a digitar aos 25 segundos, o ciclo dos 30 salva as novas alterações.
