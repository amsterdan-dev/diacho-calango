# Integração com o GitHub

[Voltar ao planejamento](../README.md)

O GitHub guarda as notas e controla o acesso. A proposta é ler e gravar os arquivos diretamente no repositório, sem manter uma segunda cópia permanente das notas em um banco do app.

## Da entrada ao primeiro workspace

1. **Entrar com GitHub.** A pessoa autoriza o GitHub App a agir em seu nome. O app recebe um token de usuário e identifica a conta. [Fluxo de autorização do GitHub App](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app).
2. **Encontrar repositórios.** Consultar `GET /user/installations` e, para cada instalação, `GET /user/installations/{installation_id}/repositories`. A lista inclui repositórios compartilhados aos quais a pessoa tem acesso explícito. [API de instalações](https://docs.github.com/en/rest/apps/installations).
3. **Conectar outro repositório.** Se necessário, orientar o responsável a instalar o GitHub App na conta proprietária ou ajustar a seleção de repositórios da instalação existente. Recomendar selecionar só os repositórios de notas. Ao retornar, consultar a lista de novo. [Instalação e seleção de repositórios](https://docs.github.com/en/apps/using-github-apps/installing-a-github-app-from-a-third-party).
4. **Abrir o workspace.** Mostrar `proprietário/repositório` para distinguir nomes iguais. Usar a branch padrão do repositório. O app não cria commits durante o login ou a listagem de repositórios.

O login identifica a pessoa. A instalação define em quais repositórios o app pode trabalhar. Se a dona de `escola` já instalou o app para esse repositório, um colega com acesso pode entrar e autorizar a própria conta sem repetir a instalação.

### Criação guiada sem acesso administrativo

1. Ao escolher **Criar workspace**, a pessoa informa um nome, como `escola`. O app abre em outra aba o [formulário de criação do GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository) com os parâmetros `name=escola&visibility=private`. A pessoa revisa e confirma os dados no GitHub.
2. Na aba do app, **Continuar** verifica se o novo repositório já está acessível. Caso falte autorização, orientar a pessoa a escolher **Only select repositories** e adicionar o novo repositório à instalação. Preservar os demais workspaces selecionados.
3. Ao retornar, atualizar a lista de repositórios permitidos. Conferir o proprietário, o nome e a visibilidade que o GitHub informa, pois a pessoa pode ter mudado os dados no formulário. Se o repositório for público, avisar que qualquer pessoa poderá ler as notas antes de habilitar a gravação.
4. Mostrar **Conectar e criar Geral** quando for preciso inicializar a categoria. Se a pessoa cancelar, manter os arquivos intactos. **Conectar existente** segue o mesmo fluxo a partir da verificação de acesso.

## Permissões e compartilhamento

Usar o **token do usuário** no servidor do TanStack Start. O GitHub aplica as permissões que a pessoa e o app têm em comum. Manter as credenciais fora do navegador, tratar expiração e interromper as operações quando o acesso for revogado. [Permissões dos tokens de usuário](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) e [boas práticas para GitHub Apps](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app).

| Permissão do repositório | Acesso proposto | Finalidade |
| --- | --- | --- |
| `Metadata` | Leitura | [Identificar os repositórios acessíveis](https://docs.github.com/en/rest/apps/installations#list-repositories-accessible-to-the-user-access-token), sua visibilidade e a branch padrão. |
| `Contents` | Leitura e escrita | [Listar, abrir, criar, editar e excluir arquivos](https://docs.github.com/en/rest/repos/contents) de notas e manter os marcadores de categoria. |
| `Administration` | Nenhum | A pessoa confirma a criação de repositórios e gerencia os convites no GitHub. |

### Acesso dos colegas

| Situação | Consequência para as notas |
| --- | --- |
| [Repositório pessoal privado](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository) | Quem aceita o convite de colaborador recebe permissão de escrita. O GitHub não oferece o papel de colaborador somente para leitura nesse caso. |
| [Repositório de organização](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization) | A organização pode conceder papéis diferentes. Desativar as ações de edição para quem só puder ler. |
| [Repositório público](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories) | Qualquer pessoa na internet pode ler os arquivos pelo GitHub. Sinalizar isso antes de salvar conteúdo. |

**Proposta para os convites.** Abrir o [gerenciamento de colaboradores no GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository). Copiar um link para uma nota privada não concede acesso. Para [convidar colaboradores pela API](https://docs.github.com/en/rest/collaborators/collaborators#add-a-repository-collaborator) ou [criar repositórios pessoais pela API](https://docs.github.com/en/rest/repos/repos#create-a-repository-for-the-authenticated-user), precisaríamos solicitar também `Administration` com escrita.

## Pastas e arquivos

A permissão `Contents` abrange o repositório. Por isso, vale recomendar um repositório dedicado às notas e limitar as operações do app aos caminhos previstos.

- **Categoria vazia.** O Git deixa de listar uma pasta sem arquivos. Ao inicializar o workspace, propor a criação de `geral/.gitkeep`, um arquivo vazio que mantém a categoria no repositório. Manter o marcador mesmo depois da primeira nota e ocultá-lo no app. Usar a mesma convenção ao criar outras categorias.
- **Repositório existente.** Reutilizar `geral/` quando já existir. Se for preciso criar um marcador, informar qual arquivo será incluído e pedir confirmação. Quem só pode ler vê **Geral** mesmo se a pasta ainda não existir no GitHub. Se houver um arquivo chamado `geral` no lugar da pasta, explicar o conflito e preservar o arquivo.
- **Um nível de categorias.** Reconhecer apenas arquivos Markdown comuns em `categoria/nota.md`. Ignorar arquivos na raiz, pastas ocultas como `.github/`, links simbólicos, subpastas e arquivos de outros formatos. Validar essa mesma regra no servidor antes de ler ou gravar um caminho. Preservar os demais arquivos existentes.
- **Exclusão de categoria.** Ao confirmar e salvar, excluir todas as notas da categoria e o marcador criado pelo app. Preservar os demais arquivos e as outras categorias.
- **Novos nomes.** Sugerir `quimica/eletrons.md` para a categoria “Química” e a nota “Elétrons”. Mostrar o caminho antes de salvar. Se o destino já existir, pedir outro nome. Nunca aceitar um nome que permita sair da categoria ou gravar na raiz.

## Salvamento e conflitos

O [salvamento manual e o automático a cada 30 segundos](editor.md) passam pela mesma rotina. A [API de conteúdo de repositórios](https://docs.github.com/en/rest/repos/contents) identifica a versão do arquivo pelo SHA do conteúdo recebido na leitura.

| Operação | Como usar a API |
| --- | --- |
| Listar ou abrir | Usar `GET /repos/{owner}/{repo}/contents/{path}`. Ao abrir uma nota, guardar o SHA junto ao rascunho. |
| Criar | Usar `PUT` no novo caminho, com conteúdo e mensagem de commit, sem SHA de arquivo anterior. |
| Editar | Usar `PUT` com o SHA da versão aberta pela pessoa. Atualizar o SHA após a confirmação do GitHub. |
| Excluir | Usar `DELETE` com o SHA da versão que a pessoa confirmou excluir e uma mensagem de commit. |

**Exemplo de conflito.** Ana e Bia abrem `eletrons.md`. Ana salva primeiro. Quando o salvamento automático de Bia tenta gravar, o arquivo já mudou. Pausar o salvamento automático dessa nota, preservar o texto de Bia no editor, mostrar a versão de Ana e permitir que Bia compare os textos ou salve uma cópia com outro nome. Nunca repetir a gravação automaticamente com o SHA mais recente.

Se a rede falhar ou as [regras da branch](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) impedirem a gravação direta, manter o rascunho aberto e explicar o motivo. Só exibir **Salvo** quando o GitHub confirmar a alteração.
