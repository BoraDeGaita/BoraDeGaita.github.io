# Publicar uma tablatura

Cada publicação fica em um arquivo `.md` dentro de `tablatura/`; a imagem correspondente pode ficar junto dela com o mesmo nome-base, como `anunciacao.md` e `anunciacao.webp`. O motor procura automaticamente WebP, PNG, JPG ou JPEG nessa ordem. O título exibido vem do primeiro cabeçalho `#`. O catálogo, a busca, os destaques e a página de estudo são gerados automaticamente.

## Metadados

Não é necessário incluir metadados para publicar uma tablatura. Quando houver informações extras, elas podem ficar em um comentário HTML no começo do arquivo; o motor lê o comentário sem mostrá-lo na página. O cabeçalho `#` sempre define o título:

```html
<!-- bora-de-gaita
artista: Alceu Valença
estilo: MPB
nivel: Intermediário
tom: C
gaita: C
imagem: ../recursos/tablatura/capa.jpg
-->
```

Todos os campos do comentário são opcionais. Por padrão, artista será “Bora de Gaita”, estilo “Tablatura”, nível “Não classificada” e gaita `C`. `tom` descreve a tonalidade da música (deixe de fora quando não souber); `gaita` descreve a tonalidade do instrumento usado para reprodução. Caminhos de imagem são relativos ao arquivo Markdown.

## Frases e reprodução

Escreva o conteúdo em Markdown. Blocos `harmonica`, `harmonicac`, `harmonicag` e `harmonicaa` declaram tablatura; números positivos ou sem sinal indicam sopro, e negativos indicam aspiração. Escreva a letra ou orientação na linha logo abaixo da sequência para exibi-la junto à frase:

````markdown
## Frase 1

```harmonicac
4 -4 5 -5
Texto da frase que aparecerá abaixo da tablatura.
```
````

O player apresenta um botão por linha de tablatura e outro para a sequência completa. A quantidade de espaços entre dois furos define a duração relativa da nota anterior: quatro espaços mantêm a nota por quatro unidades, e o quadro dessa nota fica correspondentemente mais largo. Espaços de indentação antes do primeiro furo não alteram a duração. Não inclua JavaScript ou HTML executável no Markdown.

Também são aceitos títulos, parágrafos, listas, citações, links, imagens (`![descrição](imagem.jpg)`) e blocos de código comuns. HTML bruto é exibido como texto, não executado.

## Geração e publicação

O fluxo do GitHub Pages executa `update.py` e gera `dados/catalogo-tablatura.js` antes da publicação. Localmente, `update.py` atualiza o catálogo; a tarefa do VS Code observa Markdown e imagens ao abrir o projeto. Também é possível executar `python update.py` manualmente ou `python update.py --watch` para acompanhar alterações. Depois de uma atualização, recarregue a página. A pasta `tablatura/` fica reservada às publicações Markdown; o catálogo gerado fica fora dela e não deve ser editado.
