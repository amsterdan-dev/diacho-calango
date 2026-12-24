# Correções da auditoria do Diacho Calango

[Relatório original](auditoria.md) · [Arquitetura](arquitetura.md) · [Editor](editor.md) · [Inventário](imagens.md)

A auditoria registrada em `1a29e2a` apontou 4 riscos de perda de conteúdo, 23 problemas de integridade e uso e 7 observações de custo e manutenção. A numeração P3.1 a P3.7 segue a ordem das observações originais. Este documento registra o tratamento de cada item, com os limites do protótipo local.

## Persistência e recuperação

Os testes de [concorrência](../tests/concurrency.spec.ts) usam páginas do mesmo contexto para compartilhar armazenamento. Os [testes das operações](../tests/changes.spec.ts) comparam as revisões diretamente. A [recuperação do editor](../tests/editor-recovery.spec.ts) também é exercitada no Chrome.

| ID | Comportamento atual | Verificação |
| --- | --- | --- |
| D1 | O [repositório](../src/features/library/repository.ts) serializa as operações por origem. [Alterações por ID](../src/features/library/changes.ts) verificam a revisão antes de substituir, reordenar ou excluir. | Duas abas salvam notas distintas. Um conflito na mesma nota mantém o rascunho. Exclusão, reordenação, retomada após erro e edição durante uma gravação têm casos próprios. |
| D2 | O [provider](../src/features/library/library.tsx) só cria exemplos se a chave estiver ausente. Falhas de leitura interrompem a abertura com opção de repetir. A fila diferencia alterações de perfil e de cada nota. | A primeira leitura falha. A seguinte conserva a base. Uma falha de perfil deixa a nota intacta. |
| D3 | A [validação](../src/features/library/storage.ts) confere versão, campos, IDs únicos por pai, datas e pelo menos uma categoria por workspace. | O documento inválido sobrevive à abertura e à releitura. A biblioteca vazia e [capas legadas](../tests/animals.spec.ts) continuam aceitas. |
| D4 | A [troca de categoria](../src/features/notes/use-category-turn.ts) acompanha IDs. A ausência da categoria ativa leva a Geral ou à primeira disponível. | Excluir uma categoria anterior à ativa conserva a seleção. Excluir a própria ativa volta a Geral. |
| D5 | Criação e renomeação revalidam o nome normalizado dentro do bloqueio de gravação. | Uma aba que ficou desatualizada não consegue criar Ferias quando Férias já existe. |
| D6 | A [configuração do Plate](../src/features/editor/visual-editor.tsx) limita as marcas disponíveis. Erros de conversão suspendem a gravação e mantêm o editor aberto com opção de copiar. | Ctrl+U, colagem sublinhada e digitação posterior sobrevivem à reabertura. Uma marca incompatível inserida diretamente no teste de conversão retorna falha sem apagar o texto. |
| D7 | A [conversão para código](../src/features/editor/block-menu.tsx) remove a estrutura dos links e preserva os rótulos em uma única ação de histórico. | Converter dois links, desfazer, converter de novo, salvar e reabrir mantém o texto. |

## Edição e organização

Os [testes do Markdown](../tests/markdown.spec.ts) rodam com o Plate e verificam o conteúdo após duas conversões nos casos de escapes e quebras. Os percursos de [edição](../tests/notas.spec.ts), [recuperação](../tests/editor-recovery.spec.ts) e [navegação](../tests/navigation.spec.ts) cobrem o navegador.

| ID | Mudança e verificação |
| --- | --- |
| E1 | O [rascunho](../src/features/notes/editor/use-draft.ts) conserva espaços e cursor ao salvar com Ctrl+S ou pelo relógio de 30 s. A normalização só afeta a cópia persistida. |
| E2 | O [modal](../src/features/notes/editor/note-editor.tsx) oferece o corpo Markdown enquanto o módulo carrega. Enter no título mantém a próxima palavra no corpo. Uma requisição interrompida permite nova tentativa com o texto preservado. |
| E3 | O [conversor](../src/features/editor/markdown.ts) mantém parágrafos vazios internos. Tab sincroniza a seleção com o navegador antes de avançar na tabela. Shift+Tab retorna à célula anterior. |
| E4 | A [grade](../src/features/notes/overview/note-overview.tsx) ignora a abertura de outra folha durante o arraste. Espaço, seta, clique e Esc mantêm a ordem original. |
| E5 | A leitura sem MDX conserva comentários HTML e a grafia de quebras dentro de código. A conversão de quebras fica restrita às células. |
| E6 | A tabela final ganha uma linha editável de saída. A célula respeita as quebras internas. O teste continua a nota após a tabela e abre novamente. |
| E7 | O leitor distingue URLs, endereços www e e-mails desvinculados de links explícitos. A verificação cobre URLs escapadas depois de salvar. |
| E8 | Reaplicar o tipo atual no menu de blocos conserva marcação, recuo e estado salvo da tarefa aninhada. |
| E9 | A [normalização](../src/features/editor/keyboard.ts) reduz a profundidade de itens órfãos depois de mover blocos. O teste move uma tarefa antes do pai, reabre a lista numerada e verifica o desfazer. |
| E10 | O Markdown grava o destino explicitamente. Uma URL parcial não incorpora o sufixo externo ao link. |
| E11 | Texto simples, HTML e Markdown têm caminhos de colagem distintos. A linha literal `[Contato]: Maria` e a edição seguinte são conservadas ao reabrir. |
| E12 | A célula usa código HTML com entidades numéricas quando a barra vertical colide com um escape de código em linha. Os testes cobrem zero, uma e duas barras invertidas, com e sem formatação. |
| E13 | Sequências de quebras finais ambíguas usam entidades. Foram testadas de uma a três quebras, inclusive após negrito, com entidade literal e no fim da nota. |

## Busca, teclado e telas pequenas

| ID | Mudança e verificação |
| --- | --- |
| B1 | [Prévia e busca](../src/features/library/preview.ts) usam texto extraído de Markdown. Os [testes de busca](../tests/search.spec.ts) conservam sublinhados e operadores em código, rejeitam falsos positivos e destacam frases atravessando linhas de código. |
| B2 | Os [intervalos](../src/features/search/index-notes.ts) remontam a posição original por grafema. Ao buscar parte de uma sílaba coreana ou de um emoji composto, o destaque respeita seus limites. Acentos combinantes também têm cobertura. |
| A1 | O [diálogo de exclusão](../src/features/notes/delete-note-dialog.tsx) limita a altura e deixa a descrição rolar. As ações cabem em 320 × 568 com títulos longos, inclusive sem espaços. |
| A2 | Esc retorna ao gatilho do perfil, da categoria ou das opções da nota. A [exclusão confirmada](../tests/delete-note.spec.ts) transfere o foco para a próxima ação disponível. |
| A3 | A [preferência de movimento](../src/hooks/use-reduced-motion.ts) é reativa. O teste ativa a redução durante a troca e a desativa antes da próxima, sem recarregar. |
| A4 | Tab sai de um parágrafo simples. Em falha de armazenamento, Esc posiciona o foco em **Fechar e manter nesta aba**. O teste confirma a ação com Enter. |
| A5 | O [diálogo de busca](../src/features/search/note-search.tsx) usa a altura visual disponível. O teste simula 240 px úteis, verifica o alvo sob o toque e abre a nota. |

## Custo e manutenção

| ID | Mudança e verificação |
| --- | --- |
| P3.1 | A [home](../src/features/workspaces/workspace-picker.tsx) espera a biblioteca antes de montar as seções. Uma biblioteca vazia faz zero pedidos para `/animais/`. |
| P3.2 | A prévia usa o lexer do Marked e evita reler os sufixos de colchetes sem fechamento. A medição abaixo acompanha o crescimento do custo. |
| P3.3 | Os [realces](../src/features/editor/search-matches.ts) evitam milhares de divisões no Slate. No Chrome, 8.000 ocorrências produzem um marcador de rolagem e 8.000 intervalos CSS. Digitar mais uma letra atualiza a contagem. Fechar limpa o registro. |
| P3.4 | O [filtro de rolagem](../src/features/notes/list/use-note-scroll.ts) só cria mapas quando as folhas ultrapassam a área útil. A [verificação de redimensionamento](../tests/navigation.spec.ts) observa zero, dois e zero mapas sem perder a área elástica. |
| P3.5 | As 30 capas têm três larguras. A abertura tem duas. O navegador escolhe a resolução e a grade continua usando miniaturas. O [inventário](imagens.md) e as [larguras geradas](../src/features/covers/sizes.json) são conferidos juntos. |
| P3.6 | O Plate continua assíncrono. É possível escrever em Markdown antes de terminar o download. O ensaio com grupos manuais de plugins introduziu dependências circulares, por isso a entrega mantém um módulo visual separado. |
| P3.7 | Após conferir os imports, foram removidos os componentes Sidebar, Sheet, Tooltip, Tabs e InputGroup e o hook use-mobile sem consumidores. O histórico mantém as implementações. |

## Como repetir

Na validação das correções, os 118 testes passaram no build de produção com dois workers e execução paralela. O verificador também conferiu os tipos, as seis funcionalidades, os links locais e o inventário de imagens.

Execute `npm run check`, depois `npm run test:build -- --workers=2` e, com o build pronto, `npm run medir`. O [script de medição](../scripts/medir.mjs) usa Chrome com contextos limpos em 127.0.0.1 na porta 4191. Os números abaixo são observações locais. O cache, o dispositivo e a decisão de carregamento tardio do navegador afetam o resultado.

| Home antes de rolar | Imagens na auditoria | Imagens após as mudanças | Redução |
| --- | ---: | ---: | ---: |
| 1366 × 865, 1× | 2.085.680 B | 718.120 B | 65,6% |
| 390 × 844, 3× | 2.085.680 B | 1.115.078 B | 46,5% |
| 320 × 568, 1× | 2.657.886 B | 374.774 B | 85,9% |

A tabela soma o tamanho dos corpos de resposta de PNG e WebP. Em disco, as imagens de `public` passaram de 18.405.224 para 24.422.150 bytes. As versões novas acrescentam 6.016.926 bytes. Os originais foram preservados.

A prévia com colchetes abertos levou 2,88, 5,19 e 8,67 ms para 32, 64 e 128 kB. São medianas de sete execuções com a entrada definida no script. O JavaScript inicial passou de cerca de 494 para 533 kB, incluindo o novo leitor de prévias. O módulo visual caiu de cerca de 353 para 348 kB em gzip e ainda gera o aviso de tamanho do Vite. Em uma execução com 120 ms de latência e download limitado a 200.000 B/s, o título apareceu em 109 ms, o corpo em Markdown em 115 ms e o Plate em 2.423 ms.

## Limites

Os testes cobrem Chrome com emulação de toque, dimensões de tela e teclado virtual. Aparelhos físicos, outros motores e a renderização remota no GitHub não foram verificados. Sem CSS Custom Highlight, o corpo mostra até 128 destaques. A gravação exige Web Locks em um contexto seguro. As operações pendentes em memória se perdem ao fechar a aba antes de gravar. Conflitos da mesma nota exigem que a pessoa copie o rascunho e confira a versão persistida.
