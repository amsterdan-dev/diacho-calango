# Inventário de imagens

Gerado por [scripts/inventario.mjs](../scripts/inventario.mjs) com `npm run inventario`. Edite os arquivos de origem e gere novamente. Consulte o [guia de manutenção](arquitetura.md#imagens) e o [catálogo visual](fauna.md).

As medidas indicam largura × altura em pixels ou o viewBox dos SVGs. Os bytes são de arquivos em disco. O navegador solicita um subconjunto conforme a tela, a rolagem e o cache.

| Grupo | Arquivos | Bytes |
| --- | ---: | ---: |
| Capas originais | 30 | 16.476.988 |
| Capas médias | 30 | 5.816.258 |
| Miniaturas | 30 | 1.286.842 |
| Identidade visual | 4 | 842.062 |
| **Total de imagens em public** | 94 | 24.422.150 |
| Fontes vetoriais em src | 4 | 2.073 |
| Figuras da documentação | 12 | 6.509.214 |
| Referências arquivadas | 7 | 2.795.464 |

## Capas

Cada ID tem três versões. A grade usa a miniatura. Na home e no workspace o navegador escolhe a largura de acordo com o tamanho da folha e a densidade da tela.

| Animal | Original | Bytes | Média | Bytes | Miniatura | Bytes |
| --- | --- | ---: | --- | ---: | --- | ---: |
| Tatu-galinha | [1774 × 887](../public/animais/tatu.webp) | 807.002 | [896 × 448](../public/animais/medias/tatu.webp) | 228.170 | [384 × 192](../public/animais/miniaturas/tatu.webp) | 50.816 |
| Arara-canindé | [1448 × 1086](../public/animais/arara.webp) | 643.362 | [896 × 672](../public/animais/medias/arara.webp) | 251.592 | [384 × 288](../public/animais/miniaturas/arara.webp) | 56.476 |
| Coruja-buraqueira | [1086 × 1448](../public/animais/coruja.webp) | 572.206 | [504 × 672](../public/animais/medias/coruja.webp) | 123.890 | [216 × 288](../public/animais/miniaturas/coruja.webp) | 29.124 |
| Tartaruga-verde | [1448 × 1086](../public/animais/tartaruga-verde.webp) | 448.628 | [896 × 672](../public/animais/medias/tartaruga-verde.webp) | 204.532 | [384 × 288](../public/animais/miniaturas/tartaruga-verde.webp) | 46.886 |
| Borboleta-azul | [1448 × 1086](../public/animais/borboleta-azul.webp) | 914.546 | [896 × 672](../public/animais/medias/borboleta-azul.webp) | 394.446 | [384 × 288](../public/animais/miniaturas/borboleta-azul.webp) | 86.824 |
| Capivara | [1448 × 1086](../public/animais/capivara.webp) | 689.684 | [896 × 672](../public/animais/medias/capivara.webp) | 297.736 | [384 × 288](../public/animais/miniaturas/capivara.webp) | 67.312 |
| Acará-bandeira | [1254 × 1254](../public/animais/acara-bandeira.webp) | 386.156 | [672 × 672](../public/animais/medias/acara-bandeira.webp) | 146.602 | [288 × 288](../public/animais/miniaturas/acara-bandeira.webp) | 31.386 |
| Tucano-toco | [1774 × 887](../public/animais/tucano-toco.webp) | 350.592 | [896 × 448](../public/animais/medias/tucano-toco.webp) | 120.188 | [384 × 192](../public/animais/miniaturas/tucano-toco.webp) | 25.940 |
| Jacaré-do-pantanal | [2172 × 724](../public/animais/jacare-do-pantanal.webp) | 573.544 | [896 × 299](../public/animais/medias/jacare-do-pantanal.webp) | 117.496 | [384 × 128](../public/animais/miniaturas/jacare-do-pantanal.webp) | 28.512 |
| Onça-pintada | [1536 × 1024](../public/animais/onca-pintada.webp) | 602.722 | [896 × 597](../public/animais/medias/onca-pintada.webp) | 239.996 | [384 × 256](../public/animais/miniaturas/onca-pintada.webp) | 54.838 |
| Libélula-rosa | [1448 × 1086](../public/animais/libelula.webp) | 526.882 | [896 × 672](../public/animais/medias/libelula.webp) | 238.190 | [384 × 288](../public/animais/miniaturas/libelula.webp) | 53.802 |
| Pirarucu | [2172 × 724](../public/animais/pirarucu.webp) | 613.802 | [896 × 299](../public/animais/medias/pirarucu.webp) | 128.096 | [384 × 128](../public/animais/miniaturas/pirarucu.webp) | 30.674 |
| Iguana-verde | [1536 × 1024](../public/animais/iguana.webp) | 556.024 | [896 × 597](../public/animais/medias/iguana.webp) | 226.772 | [384 × 256](../public/animais/miniaturas/iguana.webp) | 50.634 |
| Beija-flor-tesoura | [1254 × 1254](../public/animais/beija-flor-tesoura.webp) | 473.400 | [672 × 672](../public/animais/medias/beija-flor-tesoura.webp) | 157.440 | [288 × 288](../public/animais/miniaturas/beija-flor-tesoura.webp) | 34.942 |
| Tamanduá-bandeira | [1536 × 1024](../public/animais/tamandua-bandeira.webp) | 602.566 | [896 × 597](../public/animais/medias/tamandua-bandeira.webp) | 238.842 | [384 × 256](../public/animais/miniaturas/tamandua-bandeira.webp) | 52.046 |
| Cavalo-marinho-do-focinho-longo | [1024 × 1536](../public/animais/cavalo-marinho.webp) | 396.732 | [448 × 672](../public/animais/medias/cavalo-marinho.webp) | 90.598 | [192 × 288](../public/animais/miniaturas/cavalo-marinho.webp) | 22.922 |
| Abelha-jataí | [1536 × 1024](../public/animais/abelha-jatai.webp) | 502.554 | [896 × 597](../public/animais/medias/abelha-jatai.webp) | 208.816 | [384 × 256](../public/animais/miniaturas/abelha-jatai.webp) | 46.456 |
| Jiboia | [1774 × 887](../public/animais/jiboia.webp) | 535.094 | [896 × 448](../public/animais/medias/jiboia.webp) | 169.076 | [384 × 192](../public/animais/miniaturas/jiboia.webp) | 33.106 |
| Mico-leão-dourado | [1254 × 1254](../public/animais/mico-leao-dourado.webp) | 747.812 | [672 × 672](../public/animais/medias/mico-leao-dourado.webp) | 252.550 | [288 × 288](../public/animais/miniaturas/mico-leao-dourado.webp) | 51.346 |
| Guará | [1536 × 1024](../public/animais/guara.webp) | 507.470 | [896 × 597](../public/animais/medias/guara.webp) | 192.774 | [384 × 256](../public/animais/miniaturas/guara.webp) | 41.662 |
| Arraia-motoro | [1536 × 1024](../public/animais/arraia-motoro.webp) | 669.278 | [896 × 597](../public/animais/medias/arraia-motoro.webp) | 253.286 | [384 × 256](../public/animais/miniaturas/arraia-motoro.webp) | 56.410 |
| Arlequim-da-mata | [1254 × 1254](../public/animais/arlequim-da-mata.webp) | 738.632 | [672 × 672](../public/animais/medias/arlequim-da-mata.webp) | 252.838 | [288 × 288](../public/animais/miniaturas/arlequim-da-mata.webp) | 53.868 |
| Jabuti-piranga | [1536 × 1024](../public/animais/jabuti-piranga.webp) | 574.682 | [896 × 597](../public/animais/medias/jabuti-piranga.webp) | 221.040 | [384 × 256](../public/animais/miniaturas/jabuti-piranga.webp) | 48.892 |
| Boto-cor-de-rosa | [1774 × 887](../public/animais/boto-cor-de-rosa.webp) | 291.086 | [896 × 448](../public/animais/medias/boto-cor-de-rosa.webp) | 99.754 | [384 × 192](../public/animais/miniaturas/boto-cor-de-rosa.webp) | 21.270 |
| Dourado | [1536 × 1024](../public/animais/dourado.webp) | 520.404 | [896 × 597](../public/animais/medias/dourado.webp) | 205.374 | [384 × 256](../public/animais/miniaturas/dourado.webp) | 46.500 |
| Seriema | [1254 × 1254](../public/animais/seriema.webp) | 336.932 | [672 × 672](../public/animais/medias/seriema.webp) | 115.120 | [288 × 288](../public/animais/miniaturas/seriema.webp) | 25.826 |
| Saúva | [1774 × 887](../public/animais/sauva.webp) | 462.180 | [896 × 448](../public/animais/medias/sauva.webp) | 149.014 | [384 × 192](../public/animais/miniaturas/sauva.webp) | 32.778 |
| Coral-verdadeira | [1448 × 1086](../public/animais/coral-verdadeira.webp) | 261.020 | [896 × 672](../public/animais/medias/coral-verdadeira.webp) | 117.160 | [384 × 288](../public/animais/miniaturas/coral-verdadeira.webp) | 28.276 |
| Tetra-cardinal | [1774 × 887](../public/animais/tetra-cardinal.webp) | 504.342 | [896 × 448](../public/animais/medias/tetra-cardinal.webp) | 162.590 | [384 × 192](../public/animais/miniaturas/tetra-cardinal.webp) | 31.594 |
| Cigarra-gigante | [1774 × 887](../public/animais/cigarra.webp) | 667.654 | [896 × 448](../public/animais/medias/cigarra.webp) | 212.280 | [384 × 192](../public/animais/miniaturas/cigarra.webp) | 45.724 |

## Identidade visual

| Caminho | Dimensões | Bytes |
| --- | --- | ---: |
| [public/calango-640.webp](../public/calango-640.webp) | 640 × 960 | 200.668 |
| [public/calango-marca.png](../public/calango-marca.png) | 180 × 180 | 37.690 |
| [public/calango.webp](../public/calango.webp) | 1024 × 1536 | 597.626 |
| [public/favicon.ico](../public/favicon.ico) | 16 × 16, 32 × 32, 48 × 48 | 6.078 |

## Papel e animações

| Caminho | Dimensões | Bytes |
| --- | --- | ---: |
| [src/features/notes/paper/paper-coil-lines.svg](../src/features/notes/paper/paper-coil-lines.svg) | 60 × 28 | 182 |
| [src/features/notes/paper/paper-coil.svg](../src/features/notes/paper/paper-coil.svg) | 100 × 100 | 411 |
| [src/styles/paper-edge.svg](../src/styles/paper-edge.svg) | 32 × 96 | 674 |
| [src/styles/paper-fibers.svg](../src/styles/paper-fibers.svg) | 131 × 113 | 806 |

## Figuras da documentação

| Caminho | Dimensões | Bytes |
| --- | --- | ---: |
| [docs/busca-celular.png](../docs/busca-celular.png) | 390 × 844 | 110.849 |
| [docs/busca-no-editor-celular.png](../docs/busca-no-editor-celular.png) | 390 × 844 | 233.100 |
| [docs/busca-no-editor.png](../docs/busca-no-editor.png) | 1280 × 810 | 371.008 |
| [docs/busca.png](../docs/busca.png) | 1366 × 830 | 461.115 |
| [docs/configuracoes-workspace-celular.png](../docs/configuracoes-workspace-celular.png) | 390 × 844 | 143.695 |
| [docs/configuracoes-workspace.png](../docs/configuracoes-workspace.png) | 1366 × 820 | 484.546 |
| [docs/fauna.png](../docs/fauna.png) | 1580 × 1397 | 846.770 |
| [docs/novo-workspace-celular.png](../docs/novo-workspace-celular.png) | 390 × 844 | 276.723 |
| [docs/novo-workspace.png](../docs/novo-workspace.png) | 1366 × 820 | 788.551 |
| [docs/paleta.png](../docs/paleta.png) | 1500 × 1527 | 1.746.357 |
| [docs/visao-geral-celular.png](../docs/visao-geral-celular.png) | 390 × 844 | 258.326 |
| [docs/visao-geral.png](../docs/visao-geral.png) | 1440 × 914 | 788.174 |

## Referências arquivadas

| Caminho | Dimensões | Bytes |
| --- | --- | ---: |
| [docs/referencias/arara.webp](../docs/referencias/arara.webp) | 1402 × 1122 | 410.338 |
| [docs/referencias/caderno.webp](../docs/referencias/caderno.webp) | 1122 × 1402 | 516.140 |
| [docs/referencias/coruja.webp](../docs/referencias/coruja.webp) | 1402 × 1122 | 252.406 |
| [docs/referencias/folhas/arara.webp](../docs/referencias/folhas/arara.webp) | 1448 × 1086 | 416.440 |
| [docs/referencias/folhas/coruja.webp](../docs/referencias/folhas/coruja.webp) | 1448 × 1086 | 368.090 |
| [docs/referencias/folhas/tatu.webp](../docs/referencias/folhas/tatu.webp) | 1448 × 1086 | 355.928 |
| [docs/referencias/tatu.webp](../docs/referencias/tatu.webp) | 1402 × 1122 | 476.122 |
