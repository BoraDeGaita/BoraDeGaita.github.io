# Continuação do projeto Bora de Gaita

Este documento descreve a tarefa inicial para a IA responsável por continuar o desenvolvimento do site. Leia primeiro `AGENTS.md` e `README.md`. O objetivo é implementar e evoluir a página que já está na pasta do projeto, não criar outro site do zero.

## 1. O que é o Bora de Gaita

O Bora de Gaita nasceu de uma necessidade pessoal: os sites de tablaturas de gaita utilizados pelo autor não oferecem uma experiência de estudo satisfatória. A proposta é reunir materiais que realmente ajudem a aprender, praticar e entender música por meio da gaita.

Pense em uma plataforma semelhante a um site de cifras, porém especializada em gaita e orientada ao estudo interativo. Não se trata apenas de mostrar uma sequência de notas ou de furos. O usuário deve conseguir ler, ouvir, repetir uma frase, entender a relação entre tablatura e notas e explorar conceitos musicais.

O autor é estudante de música e programador. Ele pretende usar o próprio site para estudar e produzir conteúdo para o canal Bora de Gaita conforme aprende. A plataforma deve acompanhar esse processo, sem pressupor que o autor seja professor ou que o conteúdo já constitua um curso completo.

O foco inicial é a gaita diatônica de 10 furos. A prioridade é a qualidade do conteúdo e da experiência de aprendizado, não a quantidade de músicas, aulas ou ferramentas. Não produza grandes volumes de conteúdo genérico para preencher o site.

## 2. Ponto de partida obrigatório

- Examine a estrutura atual do repositório, a página existente, os estilos, os scripts, os recursos visuais e as funcionalidades antes de editar.
- Identifique a página inicial real e como ela funciona. Não presuma que o projeto já possua uma determinada estrutura, biblioteca ou tecnologia.
- Preserve a identidade visual, os elementos aproveitáveis e os comportamentos existentes. Ajuste o necessário para transformar essa página na base da plataforma.
- Caso existam imagens de referência no projeto, use-as para orientar o resultado. Não substitua a identidade visual sem necessidade.
- Não crie um segundo site, outro projeto independente ou uma nova interface apenas para demonstrar o conceito. Trabalhe na aplicação existente.
- Se encontrar decisões técnicas ainda abertas, escolha a solução mais simples e compatível com as regras do projeto. Informe as escolhas relevantes ao concluir.

## 3. Conceito do motor estático

O Bora de Gaita deve funcionar como um blog estático especializado. A inspiração é o Docsify: arquivos de texto mantidos diretamente no repositório são transformados em páginas. Entretanto, o Bora de Gaita não deve se limitar à renderização de documentação nem depende de utilizar o Docsify.

O conteúdo será escrito em Markdown. O motor do site identifica o tipo de publicação e escolhe o renderizador correspondente. Assim, uma aula pode se parecer com um artigo, uma tablatura pode se parecer com um reprodutor musical, e um gráfico pode se parecer com um laboratório interativo, embora os três tenham Markdown como fonte.

O Markdown define os dados, o texto e a organização do conteúdo. O renderizador define a interface e o comportamento. Os componentes implementam recursos interativos que podem ser usados em mais de um tipo de publicação. O CSS define a aparência.

O requisito central é que, uma vez implementado um tipo de conteúdo, o autor possa incluir novas publicações desse tipo apenas criando arquivos Markdown e adicionando imagens ou outros recursos opcionais, seguindo o padrão documentado. Ele não deve precisar editar HTML, CSS, JavaScript, menus ou listas de publicações manualmente.

A hospedagem será estática, inicialmente no GitHub Pages. Não crie backend, banco de dados ou painel administrativo. O Git é a fonte de conteúdo e o mecanismo de versionamento; o processo de publicação pode gerar automaticamente o índice necessário para a navegação.

O motor pode interpretar o conteúdo no navegador ou gerar HTML estático durante a publicação, conforme a base existente. Prefira páginas com URLs individuais, acessíveis diretamente e adequadas à indexação por mecanismos de pesquisa. Se houver uma etapa de geração, ela deve ser automática e não alterar o fluxo editorial do autor. GitHub Pages não fornece listagem automática dos arquivos de uma pasta ao JavaScript; portanto, resolva a descoberta de conteúdos com um índice gerado ou uma solução estática equivalente, e não com um cadastro manual.

## 4. Contrato do conteúdo

Defina um padrão simples e legível para os arquivos Markdown. Use o formato já existente, caso seja adequado. Se ainda não houver um padrão, considere metadados no início do arquivo (front matter) e blocos de código identificados para dados especializados.

Exemplo ilustrativo de uma tablatura original para teste, não de uma música publicada:

````markdown
---
type: tablature
title: Exemplo de estudo
key: C
---

## Frase 1

```tablature
4 -4 5 -5 6
```

## Frase 2

```tablature
6 -5 5 -4 4
```
````

O exemplo não determina os nomes definitivos dos campos. Respeite o idioma e o formato adotados pelo projeto. Use metadados adicionais somente quando forem necessários, como autoria, tonalidade da música, tonalidade da gaita, nível, tags e tempos das notas. Diferencie tonalidade da música e tonalidade do instrumento quando não forem iguais.

Uma aula pode ter texto Markdown normal e blocos declarativos que solicitem a exibição de um piano, mapa de notas, tablatura, gráfico ou exercício. Uma página de gráfico pode definir seus dados em um bloco estruturado, permitindo que um componente faça os cálculos e desenhe a visualização.

Não execute código arbitrário contido no Markdown. Utilize um conjunto conhecido de renderizadores e componentes, valide campos e sanitize HTML quando aplicável. Erros em uma publicação devem produzir uma mensagem compreensível, sem derrubar toda a aplicação.

A estrutura a seguir é apenas uma referência caso ainda não exista organização adequada. Não renomeie ou mova arquivos atuais sem motivo.

```text
index.html
assets/
content/
    tablature/
    theory/
    exercise/
    map/
    laboratory/
    tool/
renderer/
component/
engine/
style/
script/
```

Imagens podem ficar ao lado do Markdown que as utiliza ou na pasta de recursos definida pelo projeto. O importante é que o caminho seja previsível, fácil de editar e funcione tanto na web quanto no futuro aplicativo.

## 5. Páginas e funcionalidades

### Página inicial

Aproveite a página existente como ponto de partida. Apresente o Bora de Gaita, dê acesso rápido às principais áreas de estudo e mostre conteúdos disponíveis sem exigir manutenção manual de cartões ou links individuais. Preserve as seções já existentes quando fizerem sentido.

A interface deve ser amigável, clara e agradável. Respeite o logo, as cores e as referências visuais existentes. A identidade pretendida utiliza roxo, amarelo e tons claros, com formas arredondadas e cores predominantemente sólidas, sem excesso de degradês ou elementos decorativos. Priorize a identidade real que estiver na pasta.

### Tablaturas: lista e pesquisa

Crie ou evolua uma página para encontrar músicas. Ela deve listar as tablaturas derivadas dos arquivos Markdown, permitir pesquisar por título e, quando existirem dados suficientes, por artista, categoria ou outras informações úteis. Filtros adicionais são opcionais; não invente informações que não estejam no conteúdo.

A tela de pesquisa deve levar à página individual da tablatura. Não confunda a lista de músicas com a interface de reprodução.

### Tablaturas: página individual

A tela deve ser uma ferramenta de estudo, não um artigo genérico. Apresente o título, as informações musicais disponíveis e um botão para reproduzir a música completa. Organize a tablatura em frases, com um botão de play para cada frase. Quando houver letra autorizada, exiba a parte correspondente diretamente abaixo da respectiva tablatura.

Diferencie visualmente soprar e aspirar, preserve a ordem e as repetições das notas e mantenha a leitura confortável em desktop e mobile. Utilize a convenção de tablatura existente. Na ausência dela, a convenção inicial pode usar números positivos ou sem sinal para soprar e negativos para aspirar; técnicas como bends precisam de notação própria documentada.

Não crie uma coleção de botões extras como ouvir, praticar, salvar, dicas e notas. O botão global e os botões por frase são os controles essenciais já definidos pelo autor. O usuário deve conseguir repetir uma frase e interromper uma reprodução sem sobreposição indesejada de áudio.

A reprodução pode ser sintetizada localmente com Web Audio ou utilizar o mecanismo existente. Se faltarem durações e pausas, não finja conhecer o ritmo original: use apenas uma demonstração em tempo uniforme claramente identificada, ou deixe a reprodução musical indisponível até existirem dados suficientes. Não reproduza músicas protegidas sem as permissões aplicáveis.

### Teoria musical e aulas

Renderize aulas de maneira adequada à leitura, com títulos, texto, imagens, exemplos e componentes interativos. Permita incluir uma tablatura, um piano, um mapa ou um gráfico dentro de uma aula quando fizer sentido. Não crie uma página JavaScript separada para cada assunto.

### Exercícios

Apresente práticas orientadas por instruções e dados em Markdown. Reutilize o mecanismo de notas e reprodução quando necessário. Os exercícios devem ter propósito de estudo claro, sem exigir conta ou conexão permanente para os recursos que possam funcionar localmente.

### Mapas da gaita

Reserve uma área para visualizar os furos, notas e tonalidades das gaitas. O interesse inicial é comparar as 12 tonalidades da diatônica e relacionar a tablatura às notas musicais, incluindo oitavas quando relevantes.

Utilize dados musicais e cálculos verificáveis. Não confunda classe de altura com altura absoluta, não elimine notas repetidas que existam em furos diferentes e deixe claro quando técnicas como bends ainda não estiverem contempladas.

### Laboratório, gráficos e ferramentas

Disponibilize uma área para explorar música por meio de gráficos, conversões e experiências interativas. Exemplos planejados são o círculo de quintas, conversão entre tablatura e notas, comparação de tonalidades e visualização geométrica de melodias.

Gráficos devem ser gerados por código a partir dos dados, não por imagens fixas. Separe hipóteses pessoais de conceitos musicais estabelecidos. Não apresente uma interpretação geométrica experimental como uma regra comprovada da teoria musical.

Estas áreas são direções do projeto. Implemente primeiro os recursos necessários para a base funcionar; não invente uma ferramenta completa apenas para preencher uma seção. Identifique com clareza o que ainda não está disponível.

## 6. Distribuição, funcionamento offline e monetização

O navegador é a plataforma principal: o mesmo site deve atender computadores e celulares. O aplicativo mobile será uma extensão da base web por meio do Apache Cordova, reutilizando conteúdo, interface e lógica quando possível. Não desenvolva uma versão desktop em Electron nem transforme o site em PWA.

O aplicativo mobile deverá manter uma cópia local dos conteúdos e recursos necessários. Quando conectado, poderá verificar um índice ou versão remota, baixar os arquivos alterados e atualizar a cópia local com segurança. Sem conexão, deverá utilizar a última versão válida, inclusive quando aberto diretamente. Não apague a cópia funcional antes de validar a atualização.

A monetização planejada é AdSense no website, AdMob no aplicativo mobile e produção de conteúdo no YouTube. Mantenha a integração de publicidade separada do conteúdo e da lógica de estudo. A página deve funcionar mesmo quando não houver publicidade, a rede falhar ou o usuário estiver offline. Não carregue AdSense dentro do aplicativo Cordova como substituto de AdMob.

Nesta etapa, prepare somente o que for necessário para evitar retrabalho futuro. Não invente identificadores de anúncios, não publique publicidade real, não configure contas e não implemente todo o aplicativo mobile se a tarefa inicial for continuar o site. Antes de uma publicação comercial, verifique os requisitos atuais de hospedagem, publicidade, consentimento, privacidade e direitos autorais. A estratégia de monetização é planejada, não uma aprovação já obtida.

## 7. Tarefa prática para esta primeira etapa

1. Analise o código da página existente e identifique quais partes já podem ser aproveitadas como base do site.
2. Organize ou evolua o motor estático de conteúdo, mantendo a estrutura e a identidade visual sempre que possível.
3. Defina e documente o padrão de Markdown, o mecanismo de descoberta de publicações e o registro de renderizadores.
4. Faça a navegação, a lista de tablaturas e a tela individual funcionarem com conteúdo vindo de Markdown. Garanta também que uma aula comum possa ser exibida sem um novo arquivo JavaScript específico.
5. Reutilize componentes existentes ou implemente os componentes essenciais para a leitura e reprodução de tablaturas. Deixe os demais tipos extensíveis, sem simular recursos que ainda não existem.
6. Garanta que a adição de uma nova publicação não exija alteração manual em um menu, catálogo, rota ou código de renderização. Teste com um Markdown de exemplo original e, se necessário, com uma imagem local de teste.
7. Verifique a interface em tamanhos de tela diferentes, o acesso direto às páginas, a navegação, os caminhos dos recursos, as mensagens de erro e a compatibilidade com hospedagem estática.
8. Documente o fluxo de publicação e os formatos implementados em um arquivo de documentação adequado, sem transformar o README em um manual técnico extenso.
9. Ao terminar, informe os arquivos alterados, as decisões tomadas, o que efetivamente funciona, os testes executados e o que ainda está pendente. Siga as regras de `CHANGE.md` caso o projeto já utilize esse fluxo.

Não se limite a sugerir uma arquitetura ou entregar um plano. Trabalhe sobre os arquivos atuais e implemente a base funcional dentro das possibilidades do ambiente. Se algum requisito não puder ser concluído ou testado, informe a limitação em vez de afirmar que ele funciona.

## 8. Critério de sucesso

O autor deve conseguir estudar uma música, escrever a tablatura em Markdown, colocar uma imagem na pasta caso precise, fazer commit e publicar. O site deve reconhecer o conteúdo, disponibilizá-lo na pesquisa e apresentá-lo com a interface apropriada, sem que o autor precise escrever uma linha de código para aquela publicação.

O mesmo deve valer para uma aula, um exercício ou um gráfico quando o respectivo renderizador já estiver implementado. Criar funcionalidades novas continuará sendo trabalho de programação; publicar conteúdo não.

O Bora de Gaita será a primeira aplicação dessa arquitetura. Outros projetos, como simuladores de CPU e eletrônica, poderão aproveitar a mesma ideia posteriormente. Não tente construir agora um framework universal: construa uma ferramenta de estudo de gaita bem feita, simples de manter e preparada para evoluir.

Qualidade primeiro. A quantidade vem com o tempo.
