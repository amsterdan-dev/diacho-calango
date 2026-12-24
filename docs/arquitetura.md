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
- O provider inicia com exemplos e lê a chave em um efeito no cliente. `ready` indica que a tentativa terminou. `storageError` sinaliza erro na leitura ou escrita. A forma acima é um contrato esperado. A versão atual confia em JSON.parse e tem [limites de recuperação documentados](auditoria.md#p1--risco-de-perda-de-conteúdo).
- O editor mantém título e corpo em memória. Salvar, o atalho, a tentativa de saída e o ciclo de 30 s passam pela mesma função. Uma nota nova salva vai para a primeira posição. Editar uma nota existente preserva sua posição. A grade reordena o mesmo array.
- Cada operação altera o perfil ou um workspace inteiro. O provider guarda a última operação pendente por chave, relê os dados antes da escrita e limpa a fila quando setItem termina. Na falha, aplica a mudança na memória da aba e exibe um aviso. Essa fila se perde ao recarregar. O modelo ainda admite sobrescrita concorrente no mesmo workspace.
- Antes de trocar o formato, definir uma migração versionada com exemplos legados, validar o documento de entrada e preservar o original em caso de erro. Ao integrar o GitHub, separar os comandos por entidade e revisão. A interface atual recebe um resultado síncrono de gravação e precisará representar espera, falha e conflito.

## Navegação e animações

A home e o caderno compartilham o cabeçalho e a capa. O último workspace visitado e o pedido de abertura da busca vivem em memória. Na busca global, a seleção registra os IDs de workspace, categoria e nota com o termo. O caderno de destino consome o pedido. Os realces da busca ficam fora do texto salvo.

| Operação | Contrato entre componentes | Verificação |
| --- | --- | --- |
| Trocar categoria | [useCategoryTurn](../src/features/notes/use-category-turn.ts) separa índice exibido e destino. A troca ocorre com os rolos fechados. | [Interrupções e movimento reduzido](../tests/category-turn.spec.ts) |
| Rolar e excluir | [list](../src/features/notes/list) coordena a margem elástica, o filtro e a saída de folhas já removidas dos dados. O ResizeObserver acompanha mudanças de altura. | [Rolagem](../tests/scroll.spec.ts) e [exclusão](../tests/delete-note.spec.ts) |
| Abrir e fechar | [useSheetMotion](../src/features/notes/editor/use-sheet-motion.ts) mede a folha de origem. A lista ou a grade mantém o destino disponível durante o retorno. | [Notas existentes](../tests/notas.spec.ts) e [novas](../tests/new-note.spec.ts) |
| Reordenar | [overview](../src/features/notes/overview) associa as duas vistas por data-note-id e recalcula a geometria ao fechar. | [Grade, arraste e teclado](../tests/overview.spec.ts) |
| Localizar texto | [O índice](../src/features/search/index-notes.ts) fornece as ocorrências. [A decoração](../src/features/editor/search-matches.ts) usa as posições no conteúdo do Plate. | [Busca](../tests/search.spec.ts) |

## Imagens

Consulte o [inventário de arquivos e dimensões](imagens.md) e o [catálogo por espécie](fauna.md). Para adicionar capas, preserve os IDs em uso, registre os metadados no JSON, mantenha a distribuição e atualize a tabela visual. A composição do papel é compartilhada, assim o desenho permanece transparente.

1. Grave o original em `public/animais/<id>.webp`. Rode `npm run miniaturas` para gerar a versão proporcional de até 384 × 288 em `public/animais/miniaturas/`. O [gerador](../scripts/miniaturas.mjs) usa Chrome local, escala limitada a 1 e WebP com qualidade 0,9.
2. Para mudar apenas a cor, edite o catálogo. Com o Vite em 127.0.0.1 na porta 5173, rode `npm run paleta`. Confira a legenda, o contraste e a seleção no celular. Guarde as capturas de documentação em `docs/`. Para refazê-las, abra um contexto do Chrome sem dados anteriores, escolha a cena correspondente e capture o estado estável em desktop e celular. Só a paleta é recomposta pelo script.
3. A abertura, a marca PNG e o favicon com três dimensões embutidas ficam na raiz de `public/`. Os quatro SVGs de papel são fontes importadas pelo CSS. O filtro de rolagem monta mapas em memória. Experimentos anteriores estão em [docs/referencias](referencias). A pasta local `.impeccable/review` fica fora do Git e do build.
4. Rode `npm run inventario` após incluir ou trocar arquivos. O script lê dimensões e bytes. A suíte do catálogo testa a decodificação e a escala dos WebPs no navegador. A conferência visual da espécie, das transparências e da legibilidade continua manual.

## Validação

Use Node.js 24 ou superior, npm e Google Chrome. Instale com `npm ci` na raiz. Os comandos de produção abaixo pressupõem shell POSIX.

| Comando | Escopo |
| --- | --- |
| `npm run check` | TypeScript estrito, fronteiras dos módulos, caminhos relativos em Markdown e imagens HTML, inventário atualizado. Não verifica URLs externas nem âncoras internas. |
| `npm test` | Playwright com servidor próprio de desenvolvimento em 127.0.0.1 na porta 5187. |
| `npm run test:build -- --workers=2` | Compila e executa a suíte com o servidor de preview exclusivo em 127.0.0.1 na porta 4187. |
| `npm test -- tests/settings.spec.ts tests/workspaces.spec.ts` | Valida configurações, navegação e comportamento com erro de gravação. |
| `npm test -- tests/animals.spec.ts` | Confere arquivos, documentação, distribuição, galeria e persistência da capa. |

As portas de teste precisam estar livres. A aplicação aberta em 5173 pode permanecer ativa. Para repetir um caso, use `--repeat-each=5 --workers=1` no Playwright. Nos testes de animação, sincronize o relógio virtual com a condição observável de layout. Observe separadamente desktop, toque, teclado, orientação e redução de movimento. A emulação no Chrome não cobre todos os motores ou aparelhos físicos.
