# Manutenção do Diacho Calango

[Início](../README.md) · [Interface](interface.md) · [Editor](editor.md) · [Auditoria](auditoria.md) · [Imagens](imagens.md)

## Onde mexer

A organização é por funcionalidade. Coloque o componente, o estado, o CSS, os efeitos de navegador e os recursos específicos juntos em `src/features/<funcionalidade>`. Uma pasta interna só se justifica quando agrupa uma responsabilidade distinta, como lista e visão geral. Mantenha funções puras de transformação independentes do React.

| Funcionalidade | Responsabilidade e pontos de entrada | Pode importar de outras funcionalidades |
| --- | --- | --- |
| [covers](../src/features/covers) | [Catálogo](../src/features/covers/animals.json), [sugestão e compatibilidade](../src/features/covers/animals.ts), desenho da [capa](../src/features/covers/workspace-cover.tsx) | Nenhuma |
| [library](../src/features/library) | [Tipos e regras](../src/features/library/model.ts), [exemplos](../src/features/library/examples.ts), [acesso local](../src/features/library/storage.ts), [estado compartilhado](../src/features/library/library.tsx) | covers |
| [search](../src/features/search) | [Índice e intervalos](../src/features/search/index-notes.ts), [comando de busca](../src/features/search/note-search.tsx), trechos e realces | library, covers |
| [editor](../src/features/editor) | [Integração Plate](../src/features/editor/visual-editor.tsx), blocos, barra contextual, menu de comandos e decorações | search |
| [workspaces](../src/features/workspaces) | [Home](../src/features/workspaces/workspace-picker.tsx), [cabeçalho](../src/features/workspaces/app-header.tsx), criação, perfil, [configurações e edição de categorias](../src/features/workspaces/workspace-settings-dialog.tsx) | library, covers, search |
| [notes](../src/features/notes) | [Caderno](../src/features/notes/notebook.tsx), navegação por categorias, lista, grade, exclusão, papel e [modal de edição](../src/features/notes/editor/note-editor.tsx) | library, covers, search, workspaces, editor |

O [verificador](../scripts/verificar.mjs) confronta imports TypeScript diretos, inclusive relativos e dinâmicos literais, com essa direção. Antes de acrescentar uma dependência, confira se a camada de composição pode passar dados ou callbacks. Importar o módulo específico preserva a divisão assíncrona do Plate. Os estilos entram em uma [folha raiz](../src/styles.css) explícita. Ao mover regras, mantenha as consultas responsivas depois da regra base correspondente.

- [Rotas](../src/routes) fazem a composição do TanStack Start. A raiz monta o provider. A rota inicial renderiza o seletor. A rota de workspace usa o ID como chave para desmontar o caderno anterior. O plugin do TanStack gera `routeTree.gen.ts`.
- [Componentes compartilhados](../src/components) recebem propriedades e callbacks, sem conhecer as funcionalidades. Use [shadcn/ui](../src/components/ui) sempre que houver um equivalente. Mantenha os aliases do [components.json](../components.json). [hooks](../src/hooks) e [lib](../src/lib) são suporte genérico.
- [Papel](../src/styles/paper.css) contém a máscara dos furos, fibra, pauta e margem compartilhadas pelas capas, folhas e editor. A espiral e a animação de enrolar pertencem a [notes/paper](../src/features/notes/paper).
- [Testes](../tests) combinam verificações de funções puras e percursos reais entre funcionalidades. O [planejamento de GitHub](github.md) descreve a integração futura. O protótipo atual roda com persistência local.

## Dados e ciclo de escrita

A chave `calango:prototype:v1` identifica um documento JSON por origem do navegador, incluindo a porta. A forma esperada é a seguinte.

```json
{
  "profile": "Marina Costa",
  "spaces": [{
    "id": "personal",
    "name": "Pessoal",
    "icon": "tatu",
    "categories": [{
      "id": "general",
      "name": "Geral",
      "notes": [{
        "id": "exemplo",
        "title": "Roteiro",
        "body": "Levar **caderno**.",
        "updated": 1798156800000
      }]
    }]
  }]
}
```

- O ID identifica a entidade ao renomear e reordenar. A ordem dos arrays define a exibição. Cada nota pertence a uma categoria, sem subpastas. Um workspace nasce com Geral. A última categoria fica protegida. Excluir uma categoria e salvar as configurações remove todas as suas notas. A biblioteca pode ficar sem workspaces.
- O título fica separado do corpo Markdown. `updated` representa milissegundos desde a época Unix. A conversão em caminho de arquivo ainda é uma decisão de produto. O campo `icon` referencia o catálogo, que fornece a cor. As chaves antigas home, work e school são reconhecidas por restoreAnimals.
- Na renderização inicial, o provider ainda não monta os dados das seções. A [leitura](../src/features/library/storage.ts) valida o perfil, a estrutura, os IDs únicos dentro de cada pai, as datas e a presença de categorias. Uma versão explícita precisa ser 1. A chave legada sem o campo version continua válida. Uma chave ausente inicializa os exemplos. Um erro de leitura interrompe a abertura e permite tentar de novo sem gravar. Uma biblioteca com zero workspaces permanece vazia.
- O [rascunho](../src/features/notes/editor/use-draft.ts) separa o texto bruto da cópia destinada ao armazenamento. Botão, atalho, saída e ciclo de 30 s compartilham a operação em curso. O contador de edição impede que a conclusão de uma gravação feche a folha se a pessoa já digitou algo novo. Uma nova nota salva vai ao início da lista. Editar preserva a posição.
- O [repositório local](../src/features/library/repository.ts) mantém uma fila em memória por aba. A [operação](../src/features/library/changes.ts) recebe os IDs e a versão que originou a edição. O bloqueio exclusivo da Web Locks API, nomeado com a chave da biblioteca, cobre a releitura, a aplicação dessas operações à base mais recente e a escrita. É necessário um contexto seguro, como localhost ou HTTPS. Sem esse recurso o app interrompe a gravação.
- Na edição e na exclusão, a revisão da nota é o par título e corpo. Os horários das notas de exemplo variam entre abas. A reordenação compara a sequência de IDs e reaproveita o conteúdo atual. As configurações preservam alterações recentes nas notas retidas e recusam exclusões de categorias que tenham mudado. Os nomes passam por nova validação sob o bloqueio.
- O resultado assíncrono pode ser `saved`, `pending` ou `conflict`. Uma gravação bem-sucedida atualiza a cópia desta aba. A releitura ocorre a cada operação, sem sincronização em tempo real. Em falha de armazenamento, a fila conserva a sequência para a próxima tentativa. O perfil pode ter uma operação pendente sem tornar uma nota intocada suja. Recarregar descarta essa fila. Num conflito, a nova operação fica fora da fila e a pessoa pode copiar o rascunho antes de abrir a versão persistida.
- Uma mudança futura de formato precisa de migração versionada com exemplos legados. Na integração com o GitHub, a referência de versão será o SHA do arquivo. Veja os [testes de concorrência e recuperação](../tests/concurrency.spec.ts) e os [contratos das operações](../tests/changes.spec.ts).

## Navegação e animações

A home e o caderno compartilham o cabeçalho e a capa. O último workspace visitado e o pedido de abertura da busca vivem em memória. Na busca global, a seleção registra os IDs de workspace, categoria e nota com o termo. O caderno de destino consome o pedido. Os realces da busca ficam fora do texto salvo.

| Operação | Contrato entre componentes | Verificação |
| --- | --- | --- |
| Trocar categoria | [useCategoryTurn](../src/features/notes/use-category-turn.ts) guarda os IDs exibido e de destino. Recalcula índices e volta a Geral ou à primeira disponível se a categoria sumir. | [Interrupções e movimento reduzido](../tests/category-turn.spec.ts) |
| Rolar e excluir | [list](../src/features/notes/list) coordena a margem elástica, o filtro e a saída de folhas já removidas dos dados. O ResizeObserver acompanha mudanças de altura. | [Rolagem](../tests/scroll.spec.ts) e [exclusão](../tests/delete-note.spec.ts) |
| Abrir e fechar | [useSheetMotion](../src/features/notes/editor/use-sheet-motion.ts) mede a folha de origem. A lista ou a grade mantém o destino disponível durante o retorno. | [Notas existentes](../tests/notas.spec.ts) e [novas](../tests/new-note.spec.ts) |
| Reordenar | [overview](../src/features/notes/overview) associa as duas vistas por data-note-id e recalcula a geometria ao fechar. | [Grade, arraste e teclado](../tests/overview.spec.ts) |
| Localizar texto | [O índice](../src/features/search/index-notes.ts) fornece as ocorrências. [A decoração](../src/features/editor/search-matches.ts) usa as posições no conteúdo do Plate. | [Busca](../tests/search.spec.ts) |

## Imagens

Consulte o [inventário de arquivos e dimensões](imagens.md) e o [catálogo por espécie](fauna.md). Para adicionar capas, preserve os IDs em uso, registre os metadados no JSON, mantenha a distribuição e atualize a tabela visual. A composição do papel é compartilhada, assim o desenho permanece transparente.

1. Grave o original em `public/animais/<id>.webp`. Rode `npm run miniaturas` para gerar versões de até 384 × 288 em `public/animais/miniaturas/` e 896 × 672 em `public/animais/medias/`. O [gerador](../scripts/miniaturas.mjs) também reduz o calango de abertura para 640 × 960. Usa Chrome local e WebP com qualidade 0,9, sem ampliar nem reamostrar outra versão reduzida. A opção `-- --medias` preserva as miniaturas existentes.
2. Para mudar apenas a cor, edite o catálogo. Com o Vite em 127.0.0.1 na porta 5173, rode `npm run paleta`. Confira a legenda, o contraste e a seleção no celular. Guarde as capturas de documentação em `docs/`. Para refazê-las, abra um contexto do Chrome sem dados anteriores, escolha a cena correspondente e capture o estado estável em desktop e celular. Só a paleta é recomposta pelo script.
3. A abertura, a marca PNG e o favicon com três dimensões embutidas ficam na raiz de `public/`. Os quatro SVGs de papel são fontes importadas pelo CSS. O filtro de rolagem monta mapas em memória. Experimentos anteriores estão em [docs/referencias](referencias). A pasta local `.impeccable/review` fica fora do Git e do build.
4. Rode `npm run inventario` após incluir ou trocar arquivos. O script gera as tabelas e [as larguras para srcSet](../src/features/covers/sizes.json), em ordem crescente por espécie. A suíte do catálogo testa a decodificação e a escala das três versões. A conferência visual da espécie, das transparências e da legibilidade continua manual.

## Validação

Use Node.js 24 ou superior, npm e Google Chrome. Instale com `npm ci` na raiz. Os comandos de produção abaixo pressupõem shell POSIX.

| Comando | Escopo |
| --- | --- |
| `npm run check` | TypeScript estrito, fronteiras dos módulos, caminhos relativos em Markdown e imagens HTML, inventário atualizado. Não verifica URLs externas nem âncoras internas. |
| `npm run medir` | Após o build, mede o custo da prévia, os recursos da home e o primeiro acesso ao editor no Chrome com rede limitada. Veja as [medições locais](correcoes.md#como-repetir). |
| `npm test` | Playwright com servidor próprio de desenvolvimento em 127.0.0.1 na porta 5187. |
| `npm run test:build -- --workers=2` | Compila e executa a suíte com o servidor de preview exclusivo em 127.0.0.1 na porta 4187. |
| `npm test -- tests/settings.spec.ts tests/workspaces.spec.ts` | Valida configurações, navegação e comportamento com erro de gravação. |
| `npm test -- tests/animals.spec.ts` | Confere arquivos, documentação, distribuição, galeria e persistência da capa. |

As portas de teste precisam estar livres. A aplicação aberta em 5173 pode permanecer ativa. Para repetir um caso, use `--repeat-each=5 --workers=1` no Playwright. Nos testes de animação, sincronize o relógio virtual com a condição observável de layout. Observe separadamente desktop, toque, teclado, orientação e redução de movimento. A emulação no Chrome não cobre todos os motores ou aparelhos físicos.
