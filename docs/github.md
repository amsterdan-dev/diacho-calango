# Diacho Calango no GitHub

[Início](../README.md) · [Pastas e arquivos](#pastas-e-arquivos) · [Editor](editor.md)

**Estado atual.** O protótipo continua local. Este documento descreve a experiência proposta para GitHub.com. O primeiro teste de ponta a ponta será entrar com uma conta real, escolher um repositório autorizado e abrir uma nota já existente em leitura, sem produzir commits.

**Decisões do produto.** Um workspace corresponde a um repositório, uma categoria a uma pasta de primeiro nível e uma nota a um arquivo Markdown. A criação começa em Geral. Não há notas na raiz nem subcategorias. Excluir uma categoria exclui suas notas. O compartilhamento segue o acesso ao repositório. O GitHub é a fonte dos arquivos e do histórico.

**Proposta técnica.** O servidor do TanStack Start usará o token de usuário de um GitHub App. REST cuidará de identidade, instalações, descoberta e leitura da árvore Git. GraphQL consultará a branch e agrupará leituras de conteúdo. A mutação `createCommitOnBranch` publicará cada alteração confirmada em um commit, inclusive quando uma operação afetar vários arquivos. Para um repositório vazio, o primeiro commit pode usar a [API REST de conteúdo](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-your-git-database).

## Da entrada ao primeiro workspace

1. **Entrar com GitHub.** A pessoa autoriza o app a agir em seu nome. A conta ativa vem de `GET /user`. Login e instalação são ações independentes. A autorização de uma conta por si só não conecta repositórios. [Autorização do GitHub App](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app).
2. **Encontrar workspaces.** Listar as instalações e os repositórios acessíveis àquela conta, incluindo os compartilhados. Separar os já conectados dos disponíveis para conectar. Mostrar sempre `proprietário/repositório` e visibilidade. Um colega autorizado pode conectar o repositório que o responsável já selecionou na instalação. [Instalações e repositórios acessíveis](https://docs.github.com/en/rest/apps/installations).
3. **Autorizar um repositório ausente.** Encaminhar ao GitHub para instalar o app ou ajustar a seleção, preferindo **Only select repositories**. Se a organização exigir aprovação, mostrar o estado de espera e permitir atualizar a lista. Manter os demais repositórios selecionados. [Instalação do GitHub App](https://docs.github.com/en/apps/using-github-apps/installing-a-github-app-from-a-third-party).
4. **Confirmar o destino.** Ao voltar, validar de novo instalação, identidade, repositório, branch padrão e visibilidade. Exibir o nome completo inclusive se houver dois repositórios chamados `escola`. A tela de retorno nunca cria um workspace ou um commit sozinha. [Validação da URL de configuração](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/about-the-setup-url).
5. **Abrir.** A home conserva as capas e o acesso explícito pelo nome. A rota `/workspaces/$workspaceId` usa um identificador estável. O cabeçalho e o editor identificam o destino. A busca e as URLs diretas passam pela mesma autorização.

## Criar ou conectar

| Caminho | O que a pessoa vê | Efeito no repositório |
| --- | --- | --- |
| Criar workspace | Escolhe nome e animal. O app abre [o formulário do GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository) com `name` e `visibility=private` preenchidos. A pessoa confirma no GitHub e volta para selecionar o repositório. | Só o GitHub cria o repositório. Antes de gravar, o app mostra os arquivos a incluir e solicita confirmação. |
| Conectar existente | Escolhe entre os repositórios autorizados. A prévia indica as categorias, notas reconhecidas e arquivos ignorados. | Conectar registra uma preferência da conta. Ler ou listar nunca adiciona arquivos. Se faltarem arquivos de configuração, há uma ação separada para inicializar. |
| Abrir compartilhado | Confere proprietário, visibilidade, capa e acesso efetivo. | Reutiliza o formato já existente. Sem permissão de escrita, mantém leitura e busca e oculta ou desativa ações de alteração. |

Recomendar um repositório privado dedicado às notas. A preferência de privacidade no formulário é uma sugestão. Usar o valor devolvido pelo GitHub. Pedir ciência explícita antes de gravar em repositório público e repetir o aviso se a visibilidade mudar. Em organizações, sinalizar também a visibilidade interna. Repositórios arquivados ficam em leitura.

Para um workspace novo, **Conectar e criar Geral** mostra `geral/.gitkeep` e `.diacho-calango/workspace.json`. Em repositório existente, a inicialização mantém todos os arquivos e mostra somente as adições necessárias. Uma pasta Geral existente é reutilizada. Se existir um arquivo chamado `geral` no lugar da pasta, a inicialização para e explica a colisão. Sem permissão ou sem confirmação, é possível navegar pelas notas existentes e ver Geral virtual quando a biblioteca ainda está vazia.

## Permissões e compartilhamento

O acesso efetivo depende da conta e da instalação. Cada operação do usuário usa a sua credencial no servidor. A seleção de repositórios e os controles visuais complementam as verificações do GitHub. [Permissões dos tokens de usuário](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app).

| Permissão do GitHub App | Nível proposto para o produto | Uso |
| --- | --- | --- |
| `Metadata` | Leitura | Identidade do repositório, visibilidade e branch. |
| `Contents` | Leitura na primeira prova, leitura e escrita para o CRUD | Ler notas e configurações. Ao habilitar escrita, publicar commits nos caminhos permitidos. |
| `Administration` e `Workflows` | Nenhum | A instalação, a administração do repositório e os convites ficam no GitHub. O app ignora `.github/`. |

A permissão `Contents` cobre o repositório inteiro. O servidor restringirá cada caminho pelas [regras de pastas e arquivos](#pastas-e-arquivos). O teste com um GitHub App de desenvolvimento deve confirmar as permissões efetivas de cada operação GraphQL, como orienta o [guia de permissões](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app). Uma instalação que ainda não aprovou a escrita continua em leitura.

**Compartilhar** abre o gerenciamento de colaboradores no GitHub. Copiar um link de uma nota privada não concede acesso. Criar repositórios ou convidar pela API exigiria acesso administrativo de escrita. [Criação via REST](https://docs.github.com/en/rest/repos/repos#create-a-repository-for-the-authenticated-user) e [convites via REST](https://docs.github.com/en/rest/collaborators/collaborators#add-a-repository-collaborator).

| Origem do repositório | Consequência |
| --- | --- |
| [Pessoal privado](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository) | O colaborador aceito recebe escrita. Para oferecer um papel apenas de leitura, considerar uma organização. |
| [Organização](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization) | Papéis, políticas e regras da branch podem limitar a escrita. A API tem a palavra final. |
| [Público](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories) | Os arquivos e o histórico são públicos, mesmo se a home do app exigir login. |

## Como a interface local muda

| Controle atual | Comportamento proposto no modo GitHub |
| --- | --- |
| Nome e capa do workspace | Alterar o nome de exibição e a chave do animal no arquivo compartilhado. Mostrar o nome real do repositório para distinguir destinos. Renomear o repositório continua no GitHub. |
| Excluir workspace | Trocar por **Desconectar deste perfil**. Retirar da home e da busca desta conta, limpar o cache e preservar repositório, instalação, arquivos e acesso dos colegas. Reconectar deve ser possível. |
| Categorias | Manter criação, renomeação e exclusão com confirmação. Renomear move as notas no mesmo commit. Excluir informa quantidade e destino, preserva arquivos alheios e protege a última categoria. |
| Grade de notas | A ordem é compartilhada. Uma nova nota entra no início. Arrastar só grava ao soltar ou confirmar com o teclado, se a ordem mudou. |
| Perfil | Identidade e avatar vêm da conta ativa. Um apelido, se mantido, é uma preferência individual do app. Sair encerra a sessão. |
| Ctrl + K | Buscar aqui ou em todos os workspaces conectados da conta, agrupando por origem. Mostrar a cobertura parcial durante o carregamento. Ao abrir, revalidar o acesso e recalcular os destaques sobre o texto atual. |
| Editor | Preservar o Plate, as animações e os controles shadcn/ui. Usar Markdown original quando a conversão visual puder perder conteúdo. |

## Pastas e arquivos

A permissão `Contents` abrange o repositório. Por isso, vale recomendar um repositório dedicado às notas e limitar as operações do app aos caminhos previstos.

- **Categoria vazia.** O Git deixa de listar uma pasta sem arquivos. Ao inicializar o workspace, propor a criação de `geral/.gitkeep`, um arquivo vazio que mantém a categoria no repositório. Manter o marcador mesmo depois da primeira nota e ocultá-lo no app. Usar a mesma convenção ao criar outras categorias.
- **Repositório existente.** Reutilizar `geral/` quando já existir. Se for preciso criar um marcador, informar qual arquivo será incluído e pedir confirmação. Quem só pode ler vê **Geral** mesmo se a pasta ainda não existir no GitHub. Se houver um arquivo chamado `geral` no lugar da pasta, explicar o conflito e preservar o arquivo.
- **Um nível de categorias.** Reconhecer apenas arquivos Markdown comuns em `categoria/nota.md`. Ignorar arquivos na raiz, pastas ocultas como `.github/`, links simbólicos, subpastas e arquivos de outros formatos. Validar essa mesma regra no servidor antes de ler ou gravar um caminho. Preservar os demais arquivos existentes.
- **Exclusão de categoria.** Ao confirmar e salvar, excluir todas as notas da categoria e o marcador criado pelo app. Preservar os demais arquivos e as outras categorias.
- **Novos nomes.** Sugerir `quimica/eletrons.md` para a categoria “Química” e a nota “Elétrons”. Mostrar o caminho antes de salvar. Se o destino já existir, pedir outro nome. Nunca aceitar um nome que permita sair da categoria ou gravar na raiz.

## Salvamento e conflitos

**Salvar**, **Ctrl+S**, **⌘S**, o ciclo de **30 segundos** e a tentativa de fechar usam a mesma rotina. Abrir, selecionar texto, trocar a categoria ou aguardar sem alterações não produz commit. A interface só mostra **Salvo** após confirmação da versão enviada. Se houve nova digitação, o rascunho mais recente continua pendente. A nota nova só retorna ao início da lista quando a criação estiver confirmada.

**Exemplo.** Ana e Bia abrem `quimica/eletrons.md`. Ana salva. Se Bia alterar a mesma nota, a gravação para e seu texto permanece no editor para comparar com a versão publicada, copiar, guardar como nova nota ou recarregar após confirmação. Se Ana alterou apenas outra nota, o servidor pode reaplicar a intenção de Bia depois de conferir todas as versões relevantes.

Com falha de rede, resposta incerta, branch protegida ou perda de acesso, preservar o rascunho em memória, interromper a saída automática e oferecer recuperação. Não publicar em outra conta, branch ou workspace. Fechar a aba sem salvar pode descartar esse texto. O modo GitHub não enviará automaticamente as notas do protótipo local.

## Decisões propostas para validar no piloto

- Nome de exibição, animal, categorias e ordem são compartilhados. A conexão e o apelido pertencem à conta.
- Alterar o título de uma nota mantém o caminho. Novas notas usam um título Markdown e as existentes conservam seu formato até uma alteração explícita.
- A primeira versão aceita gravação direta na branch padrão. Quando a política exigir pull request, oferecer leitura e cópia do rascunho. Um fluxo de revisão poderá vir depois.
- O piloto mira GitHub.com. Sincronização offline permanente, edição simultânea em tempo real, importação em massa e GitHub Enterprise Server ficam para etapas posteriores.
