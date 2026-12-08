# Orientações para assistentes de IA

- Antes de editar, leia os arquivos relacionados à tarefa e respeite o estilo que já existe no projeto.
- Prefira mudanças pequenas e diretamente ligadas ao pedido; não reescreva arquivos sem necessidade.
- Em código e documentação, use no máximo uma linha em branco entre blocos. Evite dois Enter seguidos.
- Preserve compatibilidade com Windows e Linux quando alterar scripts de automação.
- Não inclua neste arquivo nem em documentos públicos credenciais, tokens, dados privados ou informações pessoais que não sejam necessárias.
- Não execute clones, downloads ou outras ações externas como parte de uma simples edição sem que isso seja solicitado.
- Mantenha o README como apresentação do projeto; registre descrições de commit e listas de alterações em `CHANGE.md` para o usuário copiar.
- As regras de versionamento abaixo se aplicam quando o projeto utiliza `about.zrfi` e `CHANGE.md`. Se esses arquivos não existirem, não invente versões nem crie esse processo sem solicitação.
- Ao atualizar `CHANGE.md`, copie literalmente a versão registrada em `about.zrfi`, incluindo o formato `ano.mês.dia.modificação-no-dia : descrição curta` com dois-pontos e espaços; nunca substitua ` : ` por travessão. Não altere o contador, pois o usuário o atualiza.
- Formate cada registro em `CHANGE.md` com a versão na primeira linha, uma única linha em branco e, em seguida, somente a lista de alterações em itens; não acrescente um parágrafo de descrição geral. Liste as alterações registradas na seção `[ change ]` de `about.zrfi`. Se o usuário pedir para registrar trabalho ainda não listado, resuma apenas as alterações realmente feitas. Se `[ change ]` estiver vazia e não houver esse pedido, considere que o usuário já fez o commit e não invente itens.
- Ao preparar a lista de alterações de `CHANGE.md`, pule arquivos e pastas ignorados pelo `.gitignore`; não registre o próprio `.gitignore` como uma alteração.
- Não registre como item a atualização da versão em `about.zrfi`, pois esse arquivo é alterado em toda versão; use a versão somente no cabeçalho de `CHANGE.md`.
- Sempre que o usuário solicitar uma mudança de versão, compare a versão atual e a nova versão registradas em `about.zrfi`. Se a versão for diferente, apague o `CHANGE.md` anterior e crie um novo registro para a nova versão; se for igual, mantenha o arquivo e apenas atualize o que for solicitado.
- Ao criar um novo `CHANGE.md` por mudança de versão, consulte o estado e o diff do Git para identificar somente as alterações efetivamente feitas desde a versão anterior, excluindo arquivos ignorados pelo `.gitignore` e o próprio `.gitignore`.

## Conceito do projeto

- O Bora de Gaita é uma plataforma gratuita de estudo de música por meio da gaita, inicialmente diatônica de 10 furos. O autor está aprendendo e compartilha sua experiência; não o apresente como professor ou especialista.
- Priorize a qualidade, a correção e a utilidade de cada conteúdo. A quantidade de publicações crescerá naturalmente com o aprendizado do autor.
- O projeto deve funcionar como um blog estático na manutenção e como uma aplicação interativa na apresentação. O autor deve conseguir publicar ou corrigir conteúdo editando arquivos Markdown e, quando necessário, adicionando imagens ou outros recursos, sem escrever código.
- Preserve a página existente, sua identidade visual e as funcionalidades que já funcionam. Evolua a base atual em vez de criar uma aplicação paralela ou reconstruí-la sem necessidade.

## Arquitetura

- Mantenha o site estático e compatível com GitHub Pages. Não exija servidor próprio, banco de dados, autenticação, serviços pagos ou infraestrutura de processamento remoto para as funcionalidades principais.
- Utilize HTML, CSS e JavaScript. Preserve tecnologias e dependências já adotadas quando forem adequadas; não introduza frameworks ou complexidade sem necessidade.
- Mantenha conteúdo, renderização, componentes, navegação e estilo separados. Markdown é a fonte do conteúdo; os renderizadores definem a apresentação e os comportamentos de cada tipo de página.
- Use renderizadores especializados para tablaturas, aulas, exercícios, gráficos, ferramentas e demais tipos que realmente existirem. Compartilhe componentes entre renderizadores quando fizer sentido.
- Não coloque HTML repetitivo, JavaScript executável ou lógica de apresentação dentro dos arquivos de conteúdo. Use metadados e blocos declarativos documentados. Valide dados e trate conteúdo não confiável com segurança.
- O índice, as categorias, a navegação e a pesquisa devem ser derivados automaticamente do conteúdo, sem exigir cadastro manual de cada publicação em um segundo arquivo. Índices gerados não devem ser editados à mão.
- Adote caminhos relativos ou uma resolução de caminhos compatível com a hospedagem em subdiretórios e o futuro empacotamento mobile. Não dependa de um domínio fixo para carregar recursos locais.
- Mantenha uma base web única para desktop e dispositivos móveis. O aplicativo mobile poderá reutilizar a base por meio do Apache Cordova. Não crie PWA, Electron ou uma aplicação desktop nativa.
- Prepare a arquitetura para conteúdo offline no futuro aplicativo mobile e atualização a partir do site, sem comprometer a última cópia local válida. Não exija internet para acessar conteúdo já armazenado.
- A monetização planejada é Google AdSense no navegador, Google AdMob no aplicativo mobile e, separadamente, YouTube. Não misture integrações de publicidade web e nativa. Não ative anúncios reais sem configuração, aprovação e verificação dos requisitos aplicáveis.
- Não sacrifique a experiência de estudo em favor de publicidade. Anúncios não devem interromper frases musicais, ocupar controles de reprodução ou impedir o uso offline.

## Padrões de organização

- Use nomes de arquivos e pastas em minúsculas, no singular, sem abreviações desnecessárias, com hífen entre palavras compostas e `_` para separar contextos, quando aplicável. Preserve nomes convencionais como `README.md`, `AGENTS.md`, `CHANGE.md` e nomes exigidos por ferramentas; `config` é uma abreviação aceita.
- Respeite a organização e o idioma dos identificadores já existentes. Não misture idiomas nem renomeie arquivos em massa sem necessidade. A interface e a documentação para o autor devem usar português do Brasil.
- Use recursos locais sempre que possível e mantenha os arquivos de conteúdo fáceis de ler e editar diretamente em um editor de texto.
- Documente o formato dos arquivos Markdown e forneça exemplos válidos para os tipos implementados. Atualize essa documentação quando o contrato do conteúdo mudar.
- Evite duplicação, abstrações prematuras e soluções genéricas que não atendam a uma necessidade real do Bora de Gaita. A possibilidade de reutilização em outros projetos é uma consequência de uma boa separação, não um motivo para criar um framework complexo agora.

## Experiência de estudo

- Mantenha a interface responsiva, acessível e coerente com a identidade visual existente. Priorize legibilidade, contraste, navegação simples e controles confortáveis no celular.
- Nas tablaturas, ofereça reprodução completa e por frase, com a letra correspondente abaixo de cada frase somente quando houver conteúdo autorizado para isso. Não adicione botões redundantes de ouvir, praticar, salvar, dicas ou notas à tela de tablatura sem solicitação.
- Preserve a distinção entre soprar e aspirar e respeite a notação de gaita adotada no projeto. Não invente tonalidades, notas, tablaturas, letras, ritmos ou resultados de cálculos musicais.
- Gere gráficos, mapas de notas e ferramentas musicais a partir de dados e cálculos verificáveis. Não substitua uma visualização funcional por uma imagem decorativa.
- Não copie letras, tablaturas, imagens ou outros materiais de terceiros sem autorização ou base legítima para publicação. Para desenvolvimento, utilize exemplos originais, autorizados ou de domínio público e identifique exemplos didáticos.

## Verificação

- Antes de concluir uma alteração, verifique o funcionamento das páginas afetadas, a navegação, os caminhos dos recursos e a responsividade, usando os meios disponíveis no projeto.
- Para mudanças no motor, valide também se é possível incluir uma publicação somente adicionando um Markdown e seus recursos, sem editar código ou cadastrar a página manualmente.
- Informe o que foi alterado, o que foi testado, o que não pôde ser verificado e quais limitações permanecem. Não apresente funcionalidades planejadas como implementadas.

