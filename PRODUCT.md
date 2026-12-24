# Produto

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

TanStack Start, React, TanStack Redact, Tailwind CSS, shadcn/ui e Motion.

O uso de shadcn/ui é obrigatório em toda a interface. Só implementar um controle fora da biblioteca quando não houver componente equivalente no catálogo. Ver [regra de interface](docs/interface.md).

## Users

Pessoas que escrevem notas e dividem um workspace com colegas pelo GitHub.

## Product Purpose

Criar, reencontrar e editar notas visuais. Os arquivos do produto serão Markdown em repositórios do próprio usuário. Este protótipo valida a navegação com dados de demonstração locais.

## Capabilities and Constraints

Cada workspace tem categorias de um único nível e começa com Geral. O Diacho Calango abre com uma capa ilustrada, seguida de um workspace por tela. A pessoa rola para navegar e abre pelo nome. O nome do workspace aparece acima das notas e no modal de escrita. A marca no cabeçalho leva de volta à lista de workspaces. A mudança de workspace passa por essa escolha para reduzir o risco de salvar uma nota no repositório errado. O nome e a cor do workspace permanecem visíveis durante a edição. O salvamento é manual e a cada 30 segundos se houver mudanças. Ver README.md e docs/ para o planejamento.
