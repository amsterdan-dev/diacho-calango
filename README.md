# Diacho Calango

**Protótipo de interface.** A proposta é escrever e organizar notas em Markdown, com os arquivos e o histórico na conta GitHub de quem usa o app. Nesta etapa, a interface usa dados de demonstração e salva as alterações no navegador. Login, compartilhamento e gravação no GitHub ainda estão no planejamento.

[Arquitetura por funcionalidade](docs/arquitetura.md) · [Auditoria e riscos](docs/auditoria.md) · [Inventário de imagens](docs/imagens.md) · [Catálogo de capas](docs/fauna.md)

**Use dados de teste.** Duas abas editando o mesmo workspace podem sobrescrever alterações. Uma falha de leitura pode restaurar exemplos sobre dados locais. Texto sublinhado e conversão de links em blocos de código também podem causar perda de texto. Consulte os [quatro riscos de gravação](docs/auditoria.md#p1--risco-de-perda-de-conteúdo).

## Testar localmente

Use Node.js 24 ou superior e npm. Na pasta do projeto, execute `npm ci` e depois `npm run dev -- --host 127.0.0.1 --port 5173`. Abra [o protótipo local](http://127.0.0.1:5173/).

Os workspaces **Pessoal**, **Trabalho** e **Estudos** começam com três categorias de cinco notas cada. Na página inicial, role a tela até o workspace desejado e clique no nome à direita. Dentro dele, use as setas horizontais para mudar de categoria. O nome da categoria abre o índice, onde você também pode criar outra. O botão **Ctrl + K** no cabeçalho abre a [busca por notas](docs/interface.md#busca-por-notas). Escolha **Neste workspace** para pesquisar todas as categorias ou **No site todo** para ver resultados agrupados por workspace. Na home, a busca já abrange todos os workspaces.

Ao lado de **Nova nota**, abra a [Visão geral](docs/interface.md#visão-geral) para ver todas as folhas da categoria em uma grade numerada. Segure e arraste uma folha para mudar sua posição. A ordem fica salva neste navegador. **×** ou **Esc** retorna à lista.

Clique em uma folha de caderno para expandi-la e escrever. **Esc**, o **×** ou um clique fora do editor devolvem a folha à lista ou à grade de onde ela saiu. **Salvar**, **Ctrl+S** ou **⌘S** gravam a edição, e o app também verifica se há alterações a cada 30 segundos.

Para testar o editor, abra **Pessoal → Geral → Viagem para Paraty**. A versão inicial tem três parágrafos. Arraste a alça de seis pontos à esquerda de um parágrafo para mudar a ordem. Selecione texto para ver as opções de formatação ou pressione **Enter** e digite `/` para escolher outro tipo de bloco.

Para experimentar os dados iniciais sem mudar suas anotações, abra o link em uma janela anônima. O protótipo usa a chave `calango:prototype:v1` no armazenamento local da origem atual.

Para conferir os tipos, as dependências entre funcionalidades, os caminhos da documentação e o inventário, rode `npm run check`. Com Google Chrome instalado, use `npm test` em desenvolvimento ou `npm run test:build` para compilar e testar a versão de produção. O [guia de manutenção](docs/arquitetura.md#validação) detalha os ambientes.

## Regra de interface

**Toda a interface deve usar componentes do shadcn/ui sempre que houver um equivalente no catálogo oficial.** Isso vale para telas novas, alterações e refatorações. Antes de criar um componente próprio, verifique se a necessidade pode ser resolvida combinando ou estilizando componentes do shadcn/ui. Só use uma implementação diferente quando o recurso não existir no catálogo.

Consulte o [guia atual da interface e dos componentes](docs/interface.md) e o [guia visual](DESIGN.md).

## O que já definimos

| No app | No GitHub | Exemplo |
| --- | --- | --- |
| Workspace | Um repositório | `escola` |
| Categoria | Uma pasta dentro do repositório | `quimica/` |
| Nota | Um arquivo Markdown dentro de uma categoria | `quimica/eletrons.md` |

A pessoa entra com a conta do GitHub e escolhe quais repositórios o GitHub App pode acessar. Pode alternar entre workspaces próprios e aqueles que colegas compartilharam com ela.

Cada workspace começa com a categoria **Geral** (`geral/`). Há **um único nível de categorias**. Toda nota fica diretamente em uma categoria. O app não admite subcategorias, subpastas ou notas na raiz.

~~~text
escola/
├── geral/
│   └── calendario.md
└── quimica/
    └── eletrons.md
~~~

Em `escola/quimica/eletrons.md`, `escola` é o próprio repositório. O caminho do arquivo dentro dele é `quimica/eletrons.md`.

### O que a pessoa pode fazer

| Ação | Comportamento esperado |
| --- | --- |
| Criar | Escolher uma categoria, escrever a nota e salvar um novo arquivo `.md`. Usar `geral/` por padrão. |
| Ler | Abrir um workspace, navegar pelas categorias, listar as notas e abrir o conteúdo de uma delas. |
| Editar | Alterar o texto e salvar uma nova versão do mesmo arquivo no GitHub. |
| Excluir | Remover o arquivo da versão atual do repositório. Versões anteriores podem continuar no histórico do Git. |
| Excluir categoria | Excluir a categoria e todas as suas notas após confirmação e salvamento. As outras categorias permanecem intactas. |
| Compartilhar | Dar a colegas acesso ao workspace pelo GitHub. As permissões do repositório determinam o que cada pessoa pode fazer. |

**O compartilhamento vale para o workspace inteiro.** Ao compartilhar `escola`, a pessoa dá acesso a `geral/`, `quimica/` e aos demais arquivos do repositório. Para manter um diário privado e dividir apenas as notas da escola, por exemplo, a pessoa pode usar dois workspaces.

### Experiência de uso e tecnologia

- **Acesso ao GitHub.** Facilitar a criação e a conexão de workspaces com o mínimo de permissões possível.
- **Editor visual.** A pessoa vê a formatação enquanto escreve, sem precisar conhecer a sintaxe Markdown. O arquivo continua sendo `.md` no GitHub.
- **Salvamento.** A pessoa pode usar **Salvar** a qualquer momento. A cada **30 segundos**, o app também salva automaticamente se houver alterações pendentes, mesmo durante a digitação.
- **Tecnologias.** TanStack Start com React e TanStack Redact, Tailwind CSS e shadcn/ui.

## Proposta para a primeira versão

### Primeiro acesso

Depois de **Entrar com GitHub**, mostrar os workspaces disponíveis, inclusive os compartilhados. Quem já recebeu acesso de um colega pode começar a trabalhar imediatamente. Para adicionar um workspace, oferecer duas opções.

| Opção | O que a pessoa faz |
| --- | --- |
| **Criar workspace** | Digita o nome no app e confirma no GitHub a criação do repositório, com o nome preenchido e a opção privada pré-selecionada. Depois, autoriza o GitHub App para esse repositório. |
| **Conectar existente** | Escolhe um repositório já autorizado ou adiciona o repositório à seleção do GitHub App. |

Nos dois caminhos, mostrar o proprietário, o nome e a visibilidade real do repositório antes de inicializar **Geral**. Para convidar colegas, **Compartilhar** abre a tela de colaboradores no GitHub. Assim, a criação e os convites ficam com quem administra o repositório, sem conceder essa permissão ao app.

### Escolha de workspace

Na home, clique em **Novo workspace**, digite o nome e escolha uma das [30 capas da fauna brasileira](docs/fauna.md). O [modal de criação](docs/interface.md#novo-workspace) sugere um animal livre. Você pode manter a sugestão ou escolher outra capa, inclusive uma já usada. A cor acompanha o animal.

A [paleta das capas](docs/paleta.png) mostra o fundo de cada animal. Para ajustar um tom na home e no workspace aberto, altere o campo `color` em [animals.json](src/features/covers/animals.json). A [documentação da paleta](docs/fauna.md#cor-de-cada-capa) explica como atualizar a prévia.

A página inicial (`/`) abre com o calango desenhado a lápis de cor sobre uma pedra alaranjada. Abaixo da abertura, cada workspace ocupa uma tela, com uma ilustração, uma cor e os totais de categorias e notas. A rolagem, o gesto vertical no celular, o índice e as setas percorrem as seções. Para entrar, clique no nome à direita. Criar um workspace posiciona a lista na nova seção para que a pessoa confirme a entrada pelo nome.

Cada workspace tem seu próprio endereço (`/workspaces/$workspaceId`). O app abre a primeira categoria desse workspace. Se o identificador não existir, a tela oferece um link de volta à lista. O nome continua visível durante a escrita, inclusive no celular.

A engrenagem abre as [configurações do workspace](docs/interface.md#configurações-do-workspace). Ali você pode mudar o nome e a capa, criar, renomear e excluir categorias ou excluir o workspace local. **Excluir uma categoria apaga todas as notas dela.** A exclusão do workspace apaga todas as suas categorias e notas após confirmação.

Para trocar de espaço, use **Workspaces**, a marca **Diacho Calango** ou o histórico do navegador. A busca global também permite abrir diretamente uma nota de outro workspace. A lista retorna ao workspace de origem. Se houver alterações pendentes, o editor tenta salvá-las ali antes de sair. Se a gravação falhar, o rascunho continua aberto. Essa separação reduz o risco de escrever no repositório errado. As permissões reais dependerão da integração com o GitHub.

### Escrita

O workspace aberto dá acesso às categorias. Ao escolher uma delas, a pessoa vê a lista de notas e pode abrir ou criar uma nota no editor visual. O protótipo usa [Plate](docs/editor.md) com blocos arrastáveis, menus contextuais do shadcn/ui e indicação de salvamento ao lado do botão **Salvar**.

Quando a integração com o GitHub estiver ativa, cada salvamento com alterações gerará um commit. Abrir uma nota, ler ou aguardar 30 segundos sem editar mantém o histórico intacto.

### Como saber se a primeira versão funciona

- [ ] Ao conectar `escola` pela primeira vez, a pessoa encontra **Geral** mesmo sem ter escrito nenhuma nota.
- [ ] A criação guiada e a conexão de um repositório existente funcionam sem a permissão `Administration` do GitHub App.
- [ ] Uma nota criada sem escolher categoria vai para `geral/`. O app nunca oferece a raiz como destino.
- [ ] O app exibe `quimica/eletrons.md` e ignora `quimica/atomos/eletrons.md`. Não há opção de criar uma categoria dentro de outra.
- [ ] Criar **Química** e salvar a nota **Elétrons** produz `quimica/eletrons.md` com o texto digitado. Uma segunda nota com o mesmo caminho não sobrescreve a primeira.
- [ ] Aplicar negrito pelo editor, salvar e reabrir preserva a formatação. O arquivo no GitHub contém Markdown legível.
- [ ] **Salvar** grava as alterações imediatamente. O próximo ciclo de 30 segundos sem novas edições não gera outro commit.
- [ ] Durante a digitação contínua, o app salva a cada 30 segundos e preserva o texto digitado enquanto aguarda a resposta do GitHub.
- [ ] Alterar o arquivo diretamente no GitHub e reabrir a nota no app mostra a nova versão.
- [ ] Se dois colegas editarem a mesma versão, quem salvar por último mantém o próprio rascunho e recebe um aviso de conflito.
- [ ] Excluir uma nota remove apenas o arquivo escolhido. Documentos na raiz, como `README.md`, permanecem intactos.
- [ ] Quando alguém perde acesso a um workspace privado no GitHub, a próxima tentativa de abrir ou salvar pelo app respeita essa mudança.

Veja os detalhes da [integração com o GitHub](docs/github.md) e do [editor visual e salvamento](docs/editor.md).

## Decisões para a próxima conversa

| Pergunta | Ponto de partida sugerido |
| --- | --- |
| Os colegas precisam de acesso somente para leitura? | Confirmar antes de definir o modelo de compartilhamento. [Colaboradores de repositórios pessoais privados recebem permissão de escrita](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository). |
| Como preservar títulos com acentos e espaços? | Usar o primeiro título Markdown, como `# Elétrons`, para exibição e o nome do arquivo quando faltar título. Decidir se mudar o título também renomeia o arquivo. |
