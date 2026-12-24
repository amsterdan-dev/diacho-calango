# Auditoria do Diacho Calango

Base de comparação `ff32a1b`, protótipo local em 24/12/2026. Escopo de interface e dados locais, organização por funcionalidade, contratos, testes, documentação e peso da entrega. Login, servidor de notas e escrita no GitHub ainda não existem. Não houve acesso a dados pessoais nem alteração de repositórios remotos.

**Registro histórico.** O relatório abaixo descreve o estado anterior às correções, registrado no commit `1a29e2a`. Os trechos, medições e recomendações foram mantidos para comparação. Consulte o [acompanhamento dos 34 itens](correcoes.md) para o comportamento atual, os testes e as limitações.

## Leitura rápida

| Prioridade | Itens na auditoria original | Próximo passo sugerido na época |
| --- | --- | --- |
| P1 · perda de conteúdo | 4 riscos reproduzidos no Chrome | Tratar concorrência, leitura indisponível, falhas de serialização e conversão de links antes de guardar dados reais. |
| P2 · integridade e uso | 23 registros de dados, edição, busca e acessibilidade | Cobrir persistência e reabertura, depois revisar foco, interação e telas pequenas. |
| P3 · custo e manutenção | 7 observações sobre renderização, imagens, código e entrega | Medir custo por interação e requisição antes de alterar a estratégia de carregamento. |

As [mudanças aplicadas](#organização-e-mudanças-aplicadas) e os [resultados dos testes](#validação-e-limites) ficam separados dos problemas pendentes.

## Método

**11 rodadas e 33 agentes distintos.** Cada rodada teve três revisores novos e independentes. A partir da segunda, os revisores receberam acesso aos achados anteriores para identificar novidades. Consolidação por causa, confronto com o código e reprodução seletiva em contexto isolado. Uma rodada sem novo defeito material, regressão ou solução relevante encerra a investigação. Isso mede a novidade das revisões, sem certificar ausência de defeitos. Os caminhos nos achados apontam à estrutura reorganizada.

| Rodada | Revisores independentes | Resultado consolidado |
| --- | --- | --- |
| 1 · base | auditoria_codigo, auditoria_comportamento, auditoria_docs | Persistência, ciclo do editor, busca, foco, estrutura, documentação e bytes publicados. |
| 2 · divisão por funcionalidade | r2_persistencia, r2_fluxos, r2_entrega | Regressão de tablet, nomes concorrentes, erro de perfil, falha de carregamento, arraste, movimento, filtros e isolamento dos testes. |
| 3 · casos de borda | r3_dominio, r3_interacoes, r3_testes | HTML em código, posições Unicode, foco, persistência de células, imagens antes da hidratação e teclado em tela pequena. |
| 4 · revisão cruzada | r4_estrutura, r4_documentacao, r4_produto | Serialização de marcas e links, prévia de notas longas, normalização dos imports e instruções da paleta. |
| 5 · integridade das listas | r5_contratos, r5_experiencia, r5_manutencao | Operações sobre itens aninhados e efeito da configuração de leitura sobre quebras em células. |
| 6 · contratos de texto | r6_codigo, r6_interface, r6_projeto | Destino de link parcial e distinção entre colagem simples e entrada Markdown. |
| 7 · análise sintática | r7_revisao, r7_fluxos, r7_documentacao | Escape de caracteres em tabela e importação escondida pelo texto JSX no verificador inicial. |
| 8 · desempenho da busca | r8_arquitetura, r8_comportamento, r8_entrega | Custo de muitas ocorrências em um único bloco de texto durante o destaque. |
| 9 · interação de teclado | r9_engenharia, r9_uso, r9_qualidade | Ensaio de uma solução conjunta para navegação na tabela e saída do editor com Tab. |
| 10 · quebras de linha | r10_estrutura, r10_fluxos, r10_projeto | Perda de quebras consecutivas dentro do mesmo parágrafo. |
| 11 · encerramento | r11_codigo, r11_comportamento, r11_entrega | Os três pareceres não trouxeram erro material, regressão ou solução relevante adicional. Critério de encerramento atingido. |

## P1 · risco de perda de conteúdo

**D1 · Uma aba substitui o trabalho da outra.** Em duas páginas da mesma origem, abrir Pessoal. Em A, salvar a primeira nota. Em B, salvar a segunda sem recarregar. A primeira pode voltar ao texto antigo. Excluir o workspace em A e salvar em B também pode recriá-lo. No Chrome, após dar os nomes “Nota A” e “Nota B”, a chave local continha “Viagem para Paraty” e “Nota B”. [saveNote e updateNotes](../src/features/notes/notebook.tsx) remontam a categoria e o workspace. [updateSpace](../src/features/library/library.tsx) substitui ou insere por ID. [writeLibrary](../src/features/library/storage.ts) relê o documento, mas a operação continua carregando o workspace inteiro.

Separar criação de atualização. Gravar operações por IDs de workspace, categoria e nota, com revisão da base e escrita serializada entre abas. Rejeitar destino removido ou edição concorrente da mesma nota, preservando o rascunho. Testar em duas páginas do mesmo contexto que notas distintas sobrevivem, exclusões permanecem e versões divergentes geram conflito. Repetir com reordenação, exclusão de categoria e falha seguida de nova tentativa.

**D2 · Falha de leitura pode substituir dados por exemplos.** Com Pessoal já personalizado, fazer a primeira chamada de `getItem` lançar uma exceção e liberar as seguintes. Abrir e fechar sem editar uma nota de exemplo ou aguardar 30 s. [O provider](../src/features/library/library.tsx) conserva os exemplos e [dirty no editor](../src/features/notes/editor/note-editor.tsx) interpreta o erro global como modificação de qualquer nota com título. No Chrome, a segunda nota voltou de “Nota B” para “Ideias para o apartamento” sem edição da pessoa. Também reproduzível após falhar apenas a gravação do perfil, quando Esc pode ficar bloqueado numa nota intacta.

Distinguir chave ausente, leitura indisponível, documento inválido e gravação pendente por entidade. Após erro de leitura, impedir escrita dos exemplos até recuperar a base. Retentar só as operações pendentes. Testar com falhas únicas e persistentes em Storage, contando as chamadas de escrita e conferindo o conteúdo original.

**D6 · Uma marca incompatível interrompe a gravação.** [BasicMarksPlugin](../src/features/editor/visual-editor.tsx) habilita mais marcas que a [barra de formatação](../src/features/editor/selection-tools.tsx). No Chrome local, salvar “Antes e depois”, selecionar exatamente “Antes”, aplicar Ctrl+U, ir ao fim e digitar “ corpo novo”. O serializador lançou `Cannot handle unknown node mdxJsxTextElement`. Esc fechou a nota e o conteúdo persistido perdeu texto. A seleção de um espaço isolado não reproduziu o problema. Uma segunda reprodução no Chrome com colagem de texto sublinhado também permitiu perder a digitação seguinte com o indicador “Salvo”.

Restringir marcas ao conjunto que o Markdown representa, inclusive na colagem. Capturar erros de serialização e manter o documento em memória, com acesso à recuperação e bloqueio de saída até a resolução. Verificar Ctrl+U, colagem rica e falha forçada de serialização, conferindo os dados após reabrir. O ensaio com withoutMdx na leitura de E5 não corrige a escrita de marcas.

**D7 · Transformar parágrafo com link em código perde o rótulo.** No [menu de blocos](../src/features/editor/block-menu.tsx), converter `Use [o arquivo](https://exemplo.net) aqui.` em código conserva o nó de link na árvore. Reproduzido em memória e no Chrome. A folha ainda mostrava “Use o arquivo aqui.”, mas o bloco salvo em Markdown continha `Use  aqui.`. Desembrulhar os links antes da conversão preservou o texto no ensaio. Manter a operação no mesmo lote de histórico, testar múltiplos links, reabertura e restauração dos links ao desfazer.

### Como repetir as provas de gravação

Usar um contexto descartável do Playwright. Duas páginas no mesmo contexto compartilham a chave. Para D1, aguardar a lista nas duas antes de editar. Para D2, começar com conteúdo já personalizado no contexto e injetar o trecho abaixo em uma página nova antes de acessar a rota. Para D6 e D7, conferir o conteúdo salvo, recarregar a rota e comparar o corpo com o texto visível imediatamente antes de salvar.

```ts
// Somente na página de teste. Reproduz uma única falha ao ler a biblioteca.
await page.addInitScript(() => {
  const read = Storage.prototype.getItem
  Storage.prototype.getItem = function (key) {
    if (key === 'calango:prototype:v1') {
      Storage.prototype.getItem = read
      throw new Error('Leitura indisponível durante a montagem')
    }
    return read.call(this, key)
  }
})
```

A sequência de correção sugerida é proteger a leitura e as gravações concorrentes, separar rascunho e versão salva e, em seguida, cobrir conversões e mudanças de bloco com testes de ida e volta.

## P2 · integridade e navegação

### Dados locais

| ID | Evidência e reprodução | Correção sugerida e critério de aceitação |
| --- | --- | --- |
| D3 | [readLibrary](../src/features/library/storage.ts) confia na tipagem de JSON.parse. Em memória, `{"profile":null,"spaces":[]}` passa e [o cabeçalho](../src/features/workspaces/app-header.tsx) chama split. No navegador, um workspace sem categorias ou uma nota sem updated derrubam o caderno. | Validar versão, tipos, datas válidas, IDs, unicidade e pelo menos uma categoria por workspace. Aceitar biblioteca sem workspaces e ícones legados. Preservar o documento inválido para recuperação e nunca regravá-lo automaticamente. |
| D4 | A abre Pessoal → Leituras. B apaga Leituras. A salva o perfil e incorpora duas categorias. [NotebookContent](../src/features/notes/notebook.tsx) ainda lê a terceira por índice. | Guardar o ID ativo e reconciliar a lista antes de renderizar. Cancelar transição órfã e selecionar Geral ou a primeira restante. Testar também a remoção de uma categoria anterior à ativa. |
| D5 | Simulação em memória com duas abas. Criar “Férias” em A e “Ferias” em B passa pelas [validações locais](../src/features/workspaces/app-header.tsx) sobre cópias antigas. Os IDs diferentes passam na gravação. | Revalidar o nome normalizado na operação serializada, inclusive ao renomear. Devolver conflito ao formulário sem enfileirar a operação. |

### Edição e reordenação

| ID | Evidência e reprodução | Correção sugerida e critério de aceitação |
| --- | --- | --- |
| E1 | [save](../src/features/notes/editor/note-editor.tsx) normaliza e repõe o valor do campo. Digitar “Meu novo ”, salvar e continuar com “texto” resulta em “Meu novotexto”. O temporizador também pode inserir “Sem título” durante a escrita. | Separar rascunho bruto, valor persistido e texto de apresentação. Preservar cursor e espaços durante Ctrl+S e durante o ciclo de 30 s. |
| E2 | Atrasar o módulo visual, digitar o título e pressionar Enter. O [seletor de foco](../src/features/notes/editor/note-editor.tsx) ainda não encontra o corpo. A próxima palavra vai para o título. Abortar o módulo leva ao erro da rota e tira o rascunho da tela. | Guardar a intenção de entrada no corpo. Conter a falha do carregamento no modal com acesso ao Markdown e nova tentativa. Usar page.route para testar atraso e interrupção, preservando título e corpo. |
| E3 | Em [Plate](../src/features/editor/visual-editor.tsx), escrever um parágrafo, Enter duas vezes e outro parágrafo. Três blocos viram dois ao reabrir. Na tabela, Tab após a primeira célula indenta o texto em vez de avançar. | Preservar parágrafos internos no ciclo Markdown e definir tratamento do vazio final. Dar precedência à tabela sobre a indentação. Verificar Tab, Shift+Tab e reabertura. |
| E4 | Na [visão geral](../src/features/notes/overview/note-overview.tsx), iniciar arraste com Espaço, seta direita e clicar na quarta folha. Digitar “Antes e depois” no título. O sensor captura o primeiro espaço e confirma uma troca de posição. | Impedir abertura durante arraste ou cancelá-lo antes de montar o editor. Cobrir a sequência mista de teclado e ponteiro e comparar a ordem persistida. |
| E5 | [A desserialização](../src/features/editor/visual-editor.tsx) trata como JSX o HTML de um bloco de código. Em memória, ao editar outro parágrafo, `<!-- Lembrete -->` virou `{/* Lembrete */}` e `<br>` virou `<br />` sem erro. | A leitura com `withoutMdx: true` preservou o HTML, mas fez quebras de tabela aparecerem como texto `<br/>`. Testar as duas situações juntas, além de código em linha, links e listas. |
| E6 | Ao reabrir uma tabela no fim da nota, some o parágrafo criado pelo [menu](../src/features/editor/block-menu.tsx). Enter continua dentro da última célula. Quebras internas salvas voltam como espaços visuais devido a [white-space](../src/features/editor/plate.css). | Garantir um parágrafo editável após o último bloco estrutural, sem marcar a nota como alterada. Testar pre-wrap e continuação após a tabela. Com a opção de E5, converter apenas nós html de quebra dentro de tableCell em break na árvore Markdown preservou quebras simples, duplas e o texto literal escapado no ensaio. Evitar substituição global. |
| E7 | Em memória, [Remover link](../src/features/editor/selection-tools.tsx) deixa o texto de uma URL explícita, mas remarkGfm recria o link ao abrir o Markdown escapado. O mesmo ocorre com e-mail e www. | Preservar a distinção entre texto escapado e link explícito na leitura. Verificar remover → salvar → reabrir com links de controle. Um filtro de links sintéticos sem posição funcionou na versão instalada. Validar antes de depender dessa representação interna. |
| E8 | No [menu de blocos](../src/features/editor/block-menu.tsx), escolher novamente Lista de tarefas no início de uma tarefa concluída apaga checked e indent. No ensaio com Plate, o segundo item marcado e aninhado voltou à raiz desmarcado. | Tratar a seleção do tipo já aplicado como operação sem efeito antes de limpar propriedades. Salvar e reabrir tarefas simples e aninhadas e conferir recuo, marcação e estado de edição. |
| E9 | No [movimento de blocos](../src/features/editor/blocks.tsx), subir uma tarefa aninhada B acima do pai A pode deixá-la sem nível anterior. Em memória, numa lista numerada A e C com B sob A, a numeração de A e C desapareceu ao salvar. | Reconciliar profundidade e tipo dos vizinhos após cada movimento. No ensaio, ajustar a tarefa órfã para nível 1 no mesmo lote de moveNodes preservou a numeração. Testar setas, arraste, desfazer e reabertura. |
| E10 | Em memória, vincular só a URL base no texto `Veja https://exemplo.net/pasta` ao endereço sem a pasta gerou uma URL nua no [Markdown](../src/features/editor/visual-editor.tsx). Ao reabrir, o destino incluiu o sufixo que deveria estar fora do link. | No ensaio, resourceLink em remarkStringifyOptions gravou o destino explicitamente e manteve o sufixo de fora. Verificar seleção parcial, remoção e reabertura junto de E7. |
| E11 | Em memória, colar como text/plain três parágrafos contendo “Contrato”, `[Contato]: Maria` e “Fim” fez o trecho intermediário desaparecer antes da gravação. O [plugin](../src/features/editor/visual-editor.tsx) interpretou texto simples como definição Markdown. | Separar colagem literal e importação Markdown. Estender o parser para atuar em text/markdown preservou o texto no ensaio. Conferir os dois formatos, colagem HTML e reabertura. |
| E12 | Na [serialização de tabelas](../src/features/editor/visual-editor.tsx), um trecho de código em linha com uma barra invertida literal antes do caractere de barra vertical gerou o mesmo Markdown que o trecho sem a barra invertida. O ensaio com Plate mostrou que uma expressão regular pode mudar ao reabrir. | Detectar a colisão na conversão e manter o rascunho. Oferecer conversão explícita em texto comum na célula, que preservou a expressão no ensaio. Testar zero, uma e duas barras, com e sem código em linha. |
| E13 | No [editor](../src/features/editor/visual-editor.tsx), digitar “Primeiro”, Shift+Enter duas vezes, Enter e “Segundo”. O primeiro parágrafo ganhou uma barra invertida e perdeu uma quebra ao reabrir. A opção de preservar parágrafos vazios de E3 não resolveu. | Em memória, converter apenas a sequência final de quebras em entidades `&#xA;` preservou o texto em 96 casos após dois ciclos. Antes de adotar, verificar uma, duas e três quebras, entidades literais, marcas, fim da nota e renderização no navegador e GitHub. |

### Busca e realce

| ID | Evidência e reprodução | Correção sugerida e critério de aceitação |
| --- | --- | --- |
| B1 | [notePreview](../src/features/library/model.ts) remove marcas por regex. `site_usuario_ativo` e `API_BASE_URL` perdem sublinhados no [índice](../src/features/search/index-notes.ts). Uma expressão com asteriscos em código também perde caracteres. Buscar duas linhas de código como frase pode retornar um resultado sem [destaque](../src/features/editor/search-matches.ts). | Compartilhar uma projeção de texto que preserve identificadores, escapes, blocos e posições. Manter o Plate fora da carga inicial. Cobrir salvar → buscar → abrir → realçar e as consultas falsas sem sublinhados. |
| B2 | Com `한국` e busca por `구`, [matchRanges](../src/features/search/index-notes.ts) gerou o intervalo [1, 3) em texto de comprimento 2. A [decoração](../src/features/editor/search-matches.ts) lançou TypeError em memória. | Mapear cada unidade da chave normalizada ao início e ao fim do grafema de origem. Verificar limites e testar destaque de `국`, acentos combinantes e emojis. |

### Acessibilidade e telas pequenas

| ID | Evidência e reprodução | Correção sugerida e critério de aceitação |
| --- | --- | --- |
| A1 | Em 320 × 568, usar “uma ideia sobre algo ” repetido 80 vezes como título e pedir [exclusão](../src/features/notes/delete-note-dialog.tsx). Caixa medida em y = −285, altura 1138 px, ações abaixo da tela. | Limitar altura pela janela e rolar a descrição mantendo ações visíveis, como na confirmação de configurações. Verificar toque e teclado com título longo sem espaços também. |
| A2 | Cancelar por Esc a criação de categoria, edição de perfil ou exclusão de nota pode devolver o foco ao body. [NameDialog](../src/components/name-dialog.tsx) e [DeleteNoteDialog](../src/features/notes/delete-note-dialog.tsx) são controlados fora do gatilho. | Restaurar o elemento que abriu o modal ou o gatilho do menu. Em exclusão confirmada, manter o foco na vizinha ou na ação de criar. |
| A3 | Ativar redução de movimento com a tela já aberta remove o filtro, mas [a troca de categoria](../src/features/notes/use-category-turn.ts) ainda bloqueava a lista aos 150 ms. Conferir também [a home](../src/features/workspaces/workspace-picker.tsx). | Observar matchMedia de forma reativa e finalizar animações ativas. Testar mudança de preferência sem recarregar, nos dois sentidos. |
| A4 | Em texto comum, Tab indenta e Shift+Tab não sai do editor. Se a gravação falhar e Esc mantiver a nota aberta, o teclado pode não alcançar “Fechar e manter nesta aba”. | Garantir saída de teclado do Plate e foco na recuperação após falha. Simular QuotaExceededError e chegar à ação com teclado sem foco programático no teste. |
| A5 | Simulação no Chrome com 320 × 568 e altura visual de 240 px após abrir o teclado. Em Ctrl+K, procurar “paraty”. A lista de 34 px fica atrás do cabeçalho fixo de 42 px. O [CSS](../src/features/search/note-search.css) usa a altura da janela inteira para compactar. | Ajustar pela altura visual disponível e reservar uma linha clicável. Liberar a rolagem do cabeçalho se necessário. Simular visualViewport e selecionar por toque. Confirmar em aparelho. |

### Ensaio de teclado para E3 e A4

Em memória, excluir tabelas da injeção de IndentPlugin com `excludeBelowPlugins: [KEYS.table]` devolveu Tab e Shift+Tab às células. No fim da cadeia de plugins, uma sobrescrita de `tf.tab` devolveu false em texto e títulos sem lista fora da tabela. Nos extremos da tabela, a função delegou a navegação e liberou a tecla se a seleção permaneceu igual. Isso preservou o recuo de listas e a inserção de dois espaços no código. Ainda é preciso confirmar o foco real no navegador nas duas extremidades, inclusive após falha de salvamento.

### Contrato de conversão do editor

As propostas E3 e E5 a E13 foram avaliadas em cenários específicos. Antes de aplicar opções isoladamente, explicitar quais blocos e marcas devem sobreviver ao ciclo de escrita. Comparar o texto, a hierarquia, as marcas, o destino dos links e o estado das tarefas antes e depois de editar, salvar e reabrir. Incluir combinações de elementos, texto colado e caracteres escapados. Se a representação não for segura, manter o conteúdo original e o rascunho recuperáveis em vez de substituir o documento. Um Markdown diferente com conteúdo equivalente pode ser aceitável. Perder texto ou mudar o destino de um link exige tratamento.

## P3 · custo e manutenção

- **Exemplos antes da hidratação.** A [home](../src/features/workspaces/workspace-picker.tsx) monta espaços de demonstração antes da leitura local. Até 2.022.570 B de originais de exemplo podem perder utilidade após a leitura. É um teto calculado, não uma transferência observada em toda visita. Aguardar ready para montar as seções, mantendo a abertura. Medir em biblioteca vazia com hidratação atrasada.
- **Custo da prévia.** No Node, a expressão de links em [notePreview](../src/features/library/model.ts) releu sufixos de um bloco com colchetes abertos sem fechamento. Ao dobrar de 32 para 64 kB, o ensaio passou de 184 para 766 ms. A lista, grade e busca usam a projeção na thread principal. Em B1, exigir leitura linear, medir ao dobrar a entrada e testar links válidos e colchetes literais.
- **Destaques em texto longo.** Ensaio em memória com [searchDecorator](../src/features/editor/search-matches.ts), Text.decorations do Slate, Node 26.13.1 e a busca “a” sobre “a casa da rua ” repetido em uma única folha de texto. Para 4.000 e 8.000 ocorrências, o Slate gerou 8.000 e 16.000 segmentos. A mediana de três medições passou de 342 para 1.479 ms antes da renderização no DOM. Comparar abertura direta, abertura pela busca e digitação em um bloco longo e em vários curtos. Avaliar CSS Custom Highlight com intervalos do DOM, mantendo a rolagem até a primeira ocorrência e uma alternativa para navegadores sem suporte.
- **Filtro em listas curtas.** [useNoteScroll](../src/features/notes/list/use-note-scroll.ts) cria dois mapas do filtro SVG quando há área elástica, mesmo com duas notas de 496 px em uma janela útil de 698 px. Cerca de 43 mil caracteres de dados medidos. Condicionar apenas o filtro à existência de transbordamento real, preservando a área elástica. Validar ao redimensionar nos dois sentidos.
- **Entrega de mídia.** Na base, Chrome em contexto limpo, antes de rolar, baixou 4 imagens em 1366 × 865 a 1× e 390 × 844 a 3×, total de 2.085.680 B. Em 320 × 568 a 1× baixou 5, total de 2.657.886 B. Abrir a grade trouxe mais 30 no desktop (1.286.842 B) e 26 no celular de 390 px (1.148.470 B). A heurística de lazy loading varia. Comparar uma largura intermediária com srcset e sizes, medindo bytes e nitidez em diferentes densidades antes de multiplicar variantes.
- **Carga do editor.** A medição inicial de JavaScript na base foi de 494.068 B. O módulo visual separado tinha 1.171.924 B, cerca de 353 kB gzip. Manter a divisão assíncrona e medir o primeiro uso sob rede lenta. Só dividir plugins após medir a inicialização e garantir fidelidade dos documentos.
- **Código compartilhado sem consumidor ativo.** Sidebar, Sheet, Tooltip, Tabs, InputGroup e use-mobile do shadcn ficaram na árvore. Os seis arquivos somavam 37.418 B de fonte na base. Conferir o grafo antes de atualizar ou remover o conjunto. Tamanho de fonte não mede JavaScript transferido.

## Organização e mudanças aplicadas

- **Responsabilidade e legibilidade.** A base misturava telas em components, dados em lib e efeitos em hooks. O provider conhecia diálogos e navegação. A [organização por funcionalidade](arquitetura.md) agrupa a implementação em seis áreas, separa exemplos, modelo, adaptador local e provider, e mantém rotas e componentes compartilhados fora do domínio. O formulário de nome recebe rótulos e callbacks. O editor visual continua assíncrono.
- **Leitura do código.** Na base, o provider tinha 144 linhas e importava o roteador e dois diálogos. Agora as 99 linhas do [provider](../src/features/library/library.tsx) cobrem estado, avisos e coordenação, com 25 linhas de [persistência](../src/features/library/storage.ts) separadas. O antigo módulo de notas misturava regras e textos de exemplo. As 90 linhas de exemplos agora ficam fora das 50 de modelo. Esses números localizam responsabilidades na revisão e não são metas de tamanho.
- **Efeitos e animações.** [useSheetMotion](../src/features/notes/editor/use-sheet-motion.ts) separa medições, animação de rascunho, trajetória da nota salva e montagem do efeito. A [rolagem](../src/features/notes/list/use-note-scroll.ts) desconecta observadores e eventos ao desmontar. Esse cuidado favorece a troca de categoria sem deixar ouvintes ativos. Ainda há seletores CSS usados como contratos entre lógica e marcação. Ao trocar o ScrollArea ou a estrutura de uma folha, verificar retorno da grade, rolagem e foco com os testes de movimento.
- **Limite de manutenção.** O [verificador](../scripts/verificar.mjs) rejeita imports TypeScript diretos contrários à direção definida entre funcionalidades. Ela ainda permite acoplamento dentro da mesma área. O caderno concentra coordenação de modais, seleção e alteração de arrays. Ao resolver D1, mover as operações por ID para funções puras da biblioteca e testar sem DOM. O CSS da home também fornece estilos à tela do workspace. Preservar a ordem de importação e testar tamanhos intermediários ao mover seletores.
- **Regressão da rodada 2, corrigida.** A base do editor sobrescreveu a regra de tablet após separar o CSS. A folha ficou em 696 × 880 em 768 × 1024 e 860 × 880 em 1024 × 1366. A regra voltou para depois da base em [sheet-editor.css](../src/features/notes/editor/sheet-editor.css). [Dois testes](../tests/new-note.spec.ts) exigem novamente largura da tela menos 36 px e 92% da altura.
- **Imagens.** A base tinha 70 arquivos públicos e 21.200.688 B. As sete referências sem uso foram preservadas em [docs/referencias](referencias), retirando 2.795.464 B do pacote público, cerca de 13,2%. Restam 63 arquivos e 18.405.224 B. O [inventário](imagens.md) discrimina cada dimensão, variante e peso. A tabela da fauna exibe miniaturas e mantém links aos originais. A diferença entre os dois conjuntos é 15.190.146 B, sem contar cache ou outros elementos da página.
- **Durabilidade da documentação.** Atualizados os guias de design, navegação, arquitetura e edição. O catálogo documenta a expansão equilibrada. O [teste da fauna](../tests/animals.spec.ts) verifica versão reduzida, quantidade por grupo, último item pelo catálogo, tamanhos e decodificação. Os caminhos relativos e a correspondência entre inventário e arquivos agora têm verificação automatizada.
- **Confiabilidade dos testes.** Playwright antes reutilizava qualquer servidor em 5173. [A configuração atual](../playwright.config.ts) exige portas exclusivas e permite testar o build. No teste de exclusão, o relógio virtual avançava antes do ResizeObserver nativo. Esperar apenas o início do deslocamento ainda falhou em quatro de seis tentativas. A [verificação final](../tests/delete-note.spec.ts) sincroniza o limite de rolagem de cada quadro e mantém as comparações de início, meio, fim e foco. Passou em oito repetições consecutivas.

## Validação e limites

O verificador normaliza segmentos relativos após expandir o alias. A primeira versão ignorava um import dinâmico após um apóstrofo em texto JSX. A versão atual usa a árvore sintática do TypeScript e detectou esse caso, reexportação, importação de tipo, require e import type em uma amostra isolada. Um ensaio negativo fora do projeto confirmou a detecção de imports de uma camada indevida, inclusive um import dinâmico de rota, e de um caminho quebrado. As instruções da paleta usam explicitamente IPv4, como o gerador. A comparação do build com os arquivos públicos confirmou 63 cópias idênticas. Os sete arquivos arquivados mantêm os identificadores dos blobs de origem.

A base passou no TypeScript e no build. Em Chrome com a versão compilada, 78 de 79 testes passaram. A exclusão no final da lista alternou entre sucesso e falha ao repetir isoladamente. Após a reorganização, `npm run check` passou para seis funcionalidades, 16 documentos e 432 caminhos locais. A suíte de produção, com dois workers e execução totalmente paralela, passou em **82 de 82** casos, incluindo os três testes novos. Os quatro casos selecionados de catálogo, imagens e tablet também passaram no servidor de desenvolvimento isolado. Execução com Node 26.13.1, Playwright 1.66.0 e Chrome local. Os quatro cenários P1 foram verificados separadamente em contexto descartável e seguem fora da cobertura da suíte. As rotas de desenvolvimento / e /workspaces/personal responderam com HTTP 200. Os [comandos de validação](arquitetura.md#validação) são reproduzíveis sem reutilizar o ambiente de desenvolvimento.

As prioridades acima registram problemas em aberto e propostas de correção. As mudanças implementadas nesta auditoria tratam a organização, a documentação, a integridade da entrega e a regressão criada durante a divisão. Os testes verdes cobrem os cenários da suíte, sem garantir os casos ainda pendentes. A auditoria considerou código local, Chrome e simulação de tamanhos e toque. Outros motores e aparelhos físicos continuam sem validação. O build registra avisos de tamanho e sobre a diretiva “use no memo” de react-compiler-runtime. Não há workflow de CI versionado. Uma validação futura em CI pode executar npm ci, npm run check e npm run test:build com Chrome instalado.
