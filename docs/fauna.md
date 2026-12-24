# Fauna brasileira nas capas

O Diacho Calango tem **30 capas**, seis de cada grupo. As três primeiras são o tatu-galinha de Pessoal, a arara-canindé de Trabalho e a coruja-buraqueira de Estudos. O [calango da abertura](../public/calango.webp) é o mascote e fica fora da distribuição.

[Ver os 30 desenhos](fauna.png) · [Comparar os fundos](paleta.png) · [Aves](#aves) · [Mamíferos](#mamíferos) · [Répteis](#répteis) · [Peixes](#peixes) · [Insetos](#insetos)

## Cor de cada capa

O [catálogo JSON](../src/features/covers/animals.json) é a fonte das cores do app. A chave de cada animal coincide com o nome do arquivo sem a extensão. Para mudar o azul da arara, por exemplo, edite apenas `arara.color`. Use seis dígitos hexadecimais com `#` e sem transparência.

Escolha uma cor reconhecível no desenho e clareie o tom até ele combinar com o azul, a menta, a lavanda e o pêssego da coleção. Confira se o título e o resumo continuam legíveis. As tabelas abaixo indicam qual detalhe inspirou cada fundo.

![Os animais sobre as folhas de caderno com os fundos e códigos hexadecimais](paleta.png)

O workspace guarda só a chave do animal em `icon`. A [home](../src/features/workspaces/workspace-picker.tsx) lê `animals[space.icon].color` e o Motion interpola os fundos durante a rolagem. O [workspace aberto](../src/features/notes/notebook.tsx) usa o mesmo valor. Assim, qualquer mudança de cor chega também aos workspaces já salvos.

A classe [`.home-sky`](../src/features/workspaces/workspaces.css) aplica as manchas de luz sobre a cor base. Por isso a cor aparente varia ao longo da tela. O azul da abertura com o calango e as [cores dos controles](../src/styles.css) continuam independentes do catálogo.

### Atualizar a prévia

Inicie o app com `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Em outro terminal, rode `npm run paleta`. O [script](../scripts/paleta.mjs) usa o Chrome local e os estilos do app para recriar `docs/paleta.png` na ordem de distribuição. Atualize os bytes da prévia com `npm run inventario` e confira `npm run check`. Rode `npm test -- tests/animals.spec.ts` para validar as cores e a passagem entre as telas.

## Antes de desenhar outro animal

A distribuição igual entre aves, insetos, mamíferos, peixes e répteis faz parte dos testes. Para ampliar a coleção, publicar um lote com o mesmo número de novas espécies em cada grupo. Preservar a ordem dos IDs existentes mantém a sugestão inicial e o desempate. O mosaico `fauna.png` é uma imagem estática. A prévia `paleta.png` tem geração automática.

1. Procure o **nome científico** nesta página e no [registro de capas](../src/features/covers/animals.json). Confira sinônimos e nomes populares. A arara-canindé, por exemplo, já ocupa o identificador `arara`.
2. Confira as miniaturas do grupo. Os nomes científicos identificam as referências artísticas. Os desenhos infantis têm proporções e marcas simplificadas.
3. Ao escolher uma espécie inédita, confirme a ocorrência no Brasil e registre a fonte no grupo correspondente. Prefira uma silhueta reconhecível em tamanho pequeno.
4. Exporte um único animal inteiro, em pose natural, a lápis de cor e aquarela, em WebP transparente. Deixe as lacunas do lápis visíveis. A [folha pautada](../src/features/covers/workspace-cover.tsx) é do app e acompanha o animal em ambas as telas.
5. Salve em `public/animais/<id>.webp` e registre `name`, `scientific`, `group` e `color` no JSON. Preserve as chaves publicadas. Rode `npm run miniaturas` para atualizar a grade de criação. Atualize a tabela, a visão geral e a contagem, depois gere a prévia das cores.
6. Atualize o [inventário](imagens.md) com `npm run inventario` e confira `npm run check`. Rode `npm test -- tests/animals.spec.ts` para conferir arquivos, nomes duplicados, distribuição, persistência e documentação.

## Distribuição

A [sugestão de capa](../src/features/covers/animals.ts) prioriza os animais livres e depois os menos usados. Em caso de empate, vale a ordem do registro. Com os três exemplos presentes, o [modal de criação](interface.md#novo-workspace) sugere a tartaruga-verde. A pessoa pode escolher outro animal, inclusive um já usado. A escolha confirmada fica no campo `icon` do workspace.

O [gerador de capas](../scripts/miniaturas.mjs) mantém as proporções e a transparência do original. A grade usa [miniaturas](../public/animais/miniaturas) de até 384 × 288 px. Na home e no workspace, o navegador escolhe entre a miniatura, a [versão média](../public/animais/medias) de até 896 × 672 px e o original. As [larguras](../src/features/covers/sizes.json) são geradas com o inventário. Alterar só a cor dispensa a geração de imagens.

As antigas chaves `home`, `work` e `school` preservam os três desenhos originais. A chave genérica `folder` e chaves desconhecidas recebem capas disponíveis na ordem da biblioteca. A próxima gravação salva os identificadores convertidos junto dos workspaces.

## Aves

| Desenho | Nome da capa | Espécie de referência | Inspiração do fundo | Arquivo |
| :---: | --- | --- | --- | --- |
| <img src="../public/animais/miniaturas/arara.webp" width="100" alt=""> | Arara-canindé | *Ara ararauna* | Azul das asas abertas | [`arara.webp`](../public/animais/arara.webp) |
| <img src="../public/animais/miniaturas/beija-flor-tesoura.webp" width="100" alt=""> | Beija-flor-tesoura | *Eupetomena macroura* | Violeta da cabeça e da cauda | [`beija-flor-tesoura.webp`](../public/animais/beija-flor-tesoura.webp) |
| <img src="../public/animais/miniaturas/coruja.webp" width="100" alt=""> | Coruja-buraqueira | *Athene cunicularia* | Mel dos olhos e das penas | [`coruja.webp`](../public/animais/coruja.webp) |
| <img src="../public/animais/miniaturas/guara.webp" width="100" alt=""> | Guará | *Eudocimus ruber* | Vermelho das asas | [`guara.webp`](../public/animais/guara.webp) |
| <img src="../public/animais/miniaturas/seriema.webp" width="100" alt=""> | Seriema | *Cariama cristata* | Areia da plumagem do peito | [`seriema.webp`](../public/animais/seriema.webp) |
| <img src="../public/animais/miniaturas/tucano-toco.webp" width="100" alt=""> | Tucano-toco | *Ramphastos toco* | Laranja do bico | [`tucano-toco.webp`](../public/animais/tucano-toco.webp) |

Espécies da [Lista comentada das aves do Brasil, do Comitê Brasileiro de Registros Ornitológicos](https://zenodo.org/records/5138368).

## Mamíferos

| Desenho | Nome da capa | Espécie de referência | Inspiração do fundo | Arquivo |
| :---: | --- | --- | --- | --- |
| <img src="../public/animais/miniaturas/boto-cor-de-rosa.webp" width="100" alt=""> | Boto-cor-de-rosa | *Inia geoffrensis* | Rosa do dorso | [`boto-cor-de-rosa.webp`](../public/animais/boto-cor-de-rosa.webp) |
| <img src="../public/animais/miniaturas/capivara.webp" width="100" alt=""> | Capivara | *Hydrochoerus hydrochaeris* | Caramelo da pelagem | [`capivara.webp`](../public/animais/capivara.webp) |
| <img src="../public/animais/miniaturas/mico-leao-dourado.webp" width="100" alt=""> | Mico-leão-dourado | *Leontopithecus rosalia* | Laranja da juba | [`mico-leao-dourado.webp`](../public/animais/mico-leao-dourado.webp) |
| <img src="../public/animais/miniaturas/onca-pintada.webp" width="100" alt=""> | Onça-pintada | *Panthera onca* | Ouro da pelagem entre as pintas | [`onca-pintada.webp`](../public/animais/onca-pintada.webp) |
| <img src="../public/animais/miniaturas/tamandua-bandeira.webp" width="100" alt=""> | Tamanduá-bandeira | *Myrmecophaga tridactyla* | Castanho acinzentado da cauda | [`tamandua-bandeira.webp`](../public/animais/tamandua-bandeira.webp) |
| <img src="../public/animais/miniaturas/tatu.webp" width="100" alt=""> | Tatu-galinha | *Dasypus novemcinctus* | Canela das placas do casco | [`tatu.webp`](../public/animais/tatu.webp) |

Espécies da [Lista de Mamíferos do Brasil](https://zenodo.org/records/18378485).

## Répteis

| Desenho | Nome da capa | Espécie de referência | Inspiração do fundo | Arquivo |
| :---: | --- | --- | --- | --- |
| <img src="../public/animais/miniaturas/coral-verdadeira.webp" width="100" alt=""> | Coral-verdadeira | *Micrurus corallinus* | Vermelho dos anéis | [`coral-verdadeira.webp`](../public/animais/coral-verdadeira.webp) |
| <img src="../public/animais/miniaturas/iguana.webp" width="100" alt=""> | Iguana-verde | *Iguana iguana* | Verde das escamas e da crista | [`iguana.webp`](../public/animais/iguana.webp) |
| <img src="../public/animais/miniaturas/jabuti-piranga.webp" width="100" alt=""> | Jabuti-piranga | *Chelonoidis carbonarius* | Terracota do casco e das patas | [`jabuti-piranga.webp`](../public/animais/jabuti-piranga.webp) |
| <img src="../public/animais/miniaturas/jacare-do-pantanal.webp" width="100" alt=""> | Jacaré-do-pantanal | *Caiman yacare* | Verde-oliva das escamas | [`jacare-do-pantanal.webp`](../public/animais/jacare-do-pantanal.webp) |
| <img src="../public/animais/miniaturas/jiboia.webp" width="100" alt=""> | Jiboia | *Boa constrictor* | Castanho das manchas do dorso | [`jiboia.webp`](../public/animais/jiboia.webp) |
| <img src="../public/animais/miniaturas/tartaruga-verde.webp" width="100" alt=""> | Tartaruga-verde | *Chelonia mydas* | Verde-água das nadadeiras | [`tartaruga-verde.webp`](../public/animais/tartaruga-verde.webp) |

Espécies da [Lista Brasileira de Répteis](https://zenodo.org/records/18712039).

## Peixes

| Desenho | Nome da capa | Espécie de referência | Inspiração do fundo | Arquivo |
| :---: | --- | --- | --- | --- |
| <img src="../public/animais/miniaturas/acara-bandeira.webp" width="100" alt=""> | Acará-bandeira | *Pterophyllum scalare* | Azul prateado das nadadeiras | [`acara-bandeira.webp`](../public/animais/acara-bandeira.webp) |
| <img src="../public/animais/miniaturas/arraia-motoro.webp" width="100" alt=""> | Arraia-motoro | *Potamotrygon motoro* | Rosado do dorso entre as pintas | [`arraia-motoro.webp`](../public/animais/arraia-motoro.webp) |
| <img src="../public/animais/miniaturas/cavalo-marinho.webp" width="100" alt=""> | Cavalo-marinho-do-focinho-longo | *Hippocampus reidi* | Pêssego dos anéis da cauda | [`cavalo-marinho.webp`](../public/animais/cavalo-marinho.webp) |
| <img src="../public/animais/miniaturas/dourado.webp" width="100" alt=""> | Dourado | *Salminus brasiliensis* | Dourado das escamas | [`dourado.webp`](../public/animais/dourado.webp) |
| <img src="../public/animais/miniaturas/pirarucu.webp" width="100" alt=""> | Pirarucu | *Arapaima gigas* | Verde das escamas do dorso | [`pirarucu.webp`](../public/animais/pirarucu.webp) |
| <img src="../public/animais/miniaturas/tetra-cardinal.webp" width="100" alt=""> | Tetra-cardinal | *Paracheirodon axelrodi* | Turquesa da faixa lateral | [`tetra-cardinal.webp`](../public/animais/tetra-cardinal.webp) |

Consulte os registros de [acará-bandeira e tetra-cardinal no rio Negro](https://www.alice.cnptia.embrapa.br/handle/doc/878504), [arraia-motoro](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/publicacoes/guia-animais-peconhentos-do-brasil.pdf#page=151), [cavalo-marinho](https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/publicacoes-diversas/Mohr_et_al_2009.pdf#page=175), [dourado](https://www.gov.br/mpa/pt-br/assuntos/noticias/dourado-sempre-frente-contra-correntezas-fluviais) e [pirarucu](https://www.gov.br/ibama/pt-br/assuntos/biodiversidade/fauna-silvestre/programa-arapaima/programa-arapaima).

## Insetos

| Desenho | Nome da capa | Espécie de referência | Inspiração do fundo | Arquivo |
| :---: | --- | --- | --- | --- |
| <img src="../public/animais/miniaturas/abelha-jatai.webp" width="100" alt=""> | Abelha-jataí | *Tetragonisca angustula* | Amarelo das listras do abdômen | [`abelha-jatai.webp`](../public/animais/abelha-jatai.webp) |
| <img src="../public/animais/miniaturas/arlequim-da-mata.webp" width="100" alt=""> | Arlequim-da-mata | *Acrocinus longimanus* | Cinza azulado das faixas escuras | [`arlequim-da-mata.webp`](../public/animais/arlequim-da-mata.webp) |
| <img src="../public/animais/miniaturas/borboleta-azul.webp" width="100" alt=""> | Borboleta-azul | *Morpho helenor* | Azul das bordas das asas | [`borboleta-azul.webp`](../public/animais/borboleta-azul.webp) |
| <img src="../public/animais/miniaturas/cigarra.webp" width="100" alt=""> | Cigarra-gigante | *Quesada gigas* | Verde-amarelado do tórax | [`cigarra.webp`](../public/animais/cigarra.webp) |
| <img src="../public/animais/miniaturas/libelula.webp" width="100" alt=""> | Libélula-rosa | *Orthemis discolor* | Rosa do abdômen | [`libelula.webp`](../public/animais/libelula.webp) |
| <img src="../public/animais/miniaturas/sauva.webp" width="100" alt=""> | Saúva | *Atta sexdens* | Castanho avermelhado da cabeça | [`sauva.webp`](../public/animais/sauva.webp) |

Consulte os registros de [abelha-jataí](https://protecaoanimal.curitiba.pr.gov.br/animais-silvestres-curitiba/invertebrados/jatai), [arlequim-da-mata](https://www.butantan.gov.br/bubutantan/um-besouro-com-pernas-muito-compridas-e-carapaca-espalhafatosa-conheca-o-maravilhoso-arlequim-da-mata), [borboleta-azul](https://goias.gov.br/meioambiente/subespecie-de-borboleta-e-fotografada-pela-primeira-vez-no-peamp/), [cigarra-gigante](https://www.embrapa.br/busca-de-publicacoes/-/publicacao/1186201/quesada-gigas-olivier-1790-hemiptera-cicadidae), [libélula](https://www.scielo.br/scielo.php?pid=S1676-06032025000100203&script=sci_arttext) e [saúva](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/132242/1/PrincipaisPragaseControles.pdf#page=13).
