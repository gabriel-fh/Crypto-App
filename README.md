# Crypto App - Teste Técnico React Native

App mobile de acompanhamento de criptomoedas, construído com React Native e Expo, consumindo a API pública da CoinGecko.

Desafio técnico do Grupo Goold para a vaga de Desenvolvedor React Native Pleno.

> **Obs:** Este documento começou como plano de arquitetura, escrito antes do desenvolvimento, e é atualizado conforme o projeto avança. As mudanças de rumo ficam registradas no [Histórico de decisões](#histórico-de-decisões).

---

## Estado atual

Implementado: camada de dados, listagem com paginação infinita e abas de alta, baixa e favoritas, busca de moedas com alcance ao catálogo completo, ordenação da lista por nome, preço e variação, detalhamento com gráfico e filtro de período, favoritos com reordenação por arraste, alertas de variação de preço com aviso por toast, conversor com cotação ao vivo, cache persistido em MMKV, estados de offline e erro em todas as telas, pull-to-refresh, revalidação automática e acessibilidade nos componentes.

Pendente: comparação de moedas.

---

## Como rodar

O app **não roda no Expo Go** e precisa de um development build. O gráfico da tela de detalhes usa Victory Native, que depende do Skia, e o código nativo do Skia não vem incluído no Expo Go. O MMKV, usado na persistência do cache, também exige development build.

### Pré-requisitos

- Node.js LTS
- Android Studio (emulador ou dispositivo Android) e/ou Xcode (simulador iOS, apenas macOS)
- Uma API key demo gratuita da [CoinGecko](https://www.coingecko.com/en/api)

### Passos

```bash
# 1. Instalar as dependências
npm install

# 2. Configurar a API key
cp .env.example .env
# edite o .env e preencha EXPO_PUBLIC_CG_API_KEY

# 3. Gerar e instalar o development build (na primeira vez, e sempre que uma dependência nativa mudar)
npm run android   # ou: npm run ios

# 4. Nas próximas vezes, basta subir o dev server e abrir o app já instalado
npm start
```

As pastas `android/` e `ios/` são geradas pelo Expo (Continuous Native Generation) e não são versionadas. Configurações nativas ficam no `app.json`.

---

## Stack

Tudo listado abaixo está integrado ao código.

| Camada              | Escolha                       | Status | Motivo                                                                                 |
| ------------------- | ----------------------------- | ------ | -------------------------------------------------------------------------------------- |
| Framework           | Expo (React Native)           | Em uso | Requisito do teste                                                                     |
| Linguagem           | TypeScript                    | Em uso | Tipagem das respostas da API e segurança em refatoração                                |
| Navegação           | Expo Router                   | Em uso | Rotas por arquivo, rotas dinâmicas e modais com pouca configuração                     |
| Estilo              | NativeWind                    | Em uso | Iteração rápida sobre o design, com tokens centralizados                               |
| Conexão com a API   | Axios                         | Em uso | Cliente HTTP com suporte a interceptors e cancelamento de requisições                  |
| Dados remotos       | TanStack Query                | Em uso | Cache, paginação infinita e estado de rede numa camada só                              |
| Listas              | FlashList                     | Em uso | Performance em listas longas com paginação infinita                                    |
| Gráficos            | Victory Native (Skia)         | Em uso | Renderização do gráfico na GPU                                                         |
| Animações           | Reanimated                    | Em uso | Animações na UI thread                                                                 |
| Verificação de rede | NetInfo                       | Em uso | Alimenta o `onlineManager` do Query, que pausa e retoma as requisições conforme a rede |
| Estado local        | Zustand                       | Em uso | Stores de favoritos e alertas, com leitura seletiva para evitar re-render em listas    |
| Persistência        | MMKV                          | Em uso | Leitura síncrona e rápida. Ver [Persistência](#persistência)                           |
| Cache offline       | TanStack Query Persist Client | Em uso | Grava o cache do TanStack Query no MMKV e o restaura ao abrir o app                    |
| Reordenação         | React Native Reorderable List | Em uso | Drag-to-reorder dos favoritos, sobre Reanimated e Gesture Handler                      |
| Bottom sheet        | @gorhom/bottom-sheet          | Em uso | Seletor de moedas do conversor e do novo alerta, e opções de ordenação do Mercado      |

---

## Arquitetura

### Estratégia de dados: cache-first com fallback offline

A estratégia escolhida é cache-first com fallback offline, e não offline-first. Pois a API da CoinGecko é somente leitura: sem mutation remota, não existe fila de sincronização ou conflitos a resolver, o que é justamente o que o offline-first se propõe a resolver. Adotar esse modelo aqui seria complexidade sem contrapartida.

As respostas ficam persistidas localmente: a UI hidrata a partir do cache e revalida em background. Sem conexão, o app segue navegável com os dados já cacheados.

O `QueryClient` usa `staleTime` de 2 minutos, para navegar entre telas não disparar requisição nova, e `gcTime` de 24 horas, que define até quando um dado restaurado do disco continua utilizável — é ele que permite abrir o app offline no dia seguinte com conteúdo na tela. O `retry` não insiste no que não vai mudar: `auth`, `not-found` e `rate-limit` falham de imediato.

A janela de frescor é separada por custo da requisição. A lista de 250 moedas atende Home e Mercado ao mesmo tempo e é a chamada mais cara do app, então tem janela própria, mais longa: alternar entre as duas abas não deve refazê-la. Cotações ao vivo, no outro extremo, têm intervalo de atualização próprio enquanto a tela está aberta.

Dois managers do TanStack Query ficam ligados ao ciclo de vida do app. O `onlineManager` escuta o NetInfo: com `networkMode: "online"`, uma query sem cache fica pausada offline em vez de falhar, e é retomada sozinha quando a rede volta, sem código de reconexão nas telas. O `focusManager` escuta o `AppState`, porque o React Native não tem evento de foco de janela e o equivalente é o app voltar do background.

Favoritos e alertas não passam pela camada de cache. São estado local do usuário, sem contraparte no servidor, e ficam em stores próprias — ver [Estado do usuário](#estado-do-usuário-favoritos-e-alertas).

### Estados de tela e atualização manual

Os estados de cada query são resolvidos num lugar só (`src/utils/queryState.ts`) e consumidos por todas as telas: carregando, sem cache offline, rate limit, erro e ok. O resolvedor existe por causa de uma armadilha do `networkMode: "online"`: offline e sem cache, a query não fica em erro nem em carregamento, e sim pausada — telas que ramificavam em `isLoading`/`isError` renderizavam em branco.

Cada estado tem uma mensagem própria, num componente compartilhado. O de offline é o único sem botão de tentar de novo: o refetch ficaria pausado, e quando a rede volta a tela se preenche sozinha. Enquanto falta conexão, um banner fixo no topo avisa que os dados podem estar velhos e informa a idade do dado mais antigo que está na tela; um toast cobre o caso em que o rate limit derruba uma atualização mas há cache válido na tela, quando não haveria onde a mensagem caber. Para crash de render, e não para falha de requisição, há `ErrorBoundary` de rota no detalhamento e na raiz.

A idade é relativa enquanto é legível ("de há 12 min") e vira data e hora a partir daí, porque "há 72 horas" obriga o usuário a fazer conta. Cada tela reporta o carimbo das suas queries a uma store única, e uma tela com várias queries reporta o mais antigo: é o que garante que os dados têm pelo menos aquele tempo, sem eleger uma fonte.

O gráfico tem fallback dentro da própria área, porque cada período é uma query key e é possível ter 24 h em cache e 7 d não — preço e estatísticas vêm de outra query e seguem válidos. Offline, os períodos sem cache aparecem desabilitados no filtro.

O pull-to-refresh está em todas as telas com lista: Home, Mercado, detalhamento e Alertas. No Mercado, atualizar as N páginas abertas seriam N requisições, então o refresh descarta as páginas além da primeira e refaz só ela: o usuário volta ao topo com dados novos e pagina de novo se quiser. Offline o gesto não limpa a tela — o refetch fica pausado e o cache continua visível.

Fora do gesto, três situações revalidam sozinhas: voltar do background depois de um tempo longo fora, abrir o app com cache restaurado do disco já velho, e entrar numa tela cuja janela de frescor venceu. O `refetchOnWindowFocus` fica desligado porque o critério é o tempo fora, não o foco — um piscar de olhos no background não é motivo para refazer tudo. Na volta de uma ausência longa, o Mercado também descarta as páginas extras antes de revalidar, pelo mesmo motivo do pull-to-refresh, e a lista volta ao topo.

### Estado do usuário: favoritos e alertas

Favoritos e alertas ficam em stores Zustand com o middleware `persist` sobre o MMKV, onde o disco é a fonte da verdade, e não um cache. Os hooks expostos leem fatias pequenas, para que salvar uma moeda não re-renderize a lista inteira. Filtros que produzem um array novo a cada chamada ficam fora do seletor, memoizados: um array novo por render faria o Zustand renderizar em loop.

Os favoritos guardam apenas os ids, na ordem escolhida pelo usuário, e as moedas são buscadas por id, e não filtradas da lista de mercado — filtrar limitava os favoritos às páginas já abertas. A aba de Favoritas reordena por arraste; os defeitos visuais herdados da lib estão em [Pendências](#limitações-conhecidas-do-drag-to-reorder-dos-favoritos).

### Alertas

O alerta é por variação, e não por preço-alvo: o usuário digita quanto a moeda precisa subir ou cair, e a conta parte do preço no instante da criação, lido de uma cotação ao vivo — o preço da lista de mercado pode estar minutos atrasado, e a variação seria contada de um valor que já passou. Essa mudança alterou o significado do número gravado, então a store é versionada e a migração descarta os alertas antigos em vez de reinterpretá-los.

Um observador na raiz do app consulta só as moedas com alerta pendente, em intervalo mais folgado que o do conversor, e marca o disparo junto com o preço que cruzou o alvo. Alertas disparados continuam na lista, com o horário e o preço do disparo; excluir é arrastar a linha. O aviso é um toast dentro do app, e não notificação do sistema: sem servidor, não há como avisar com o app fechado.

### Avisos em toast

O que não tem lugar na tela sai num toast: o rate limit que derruba uma atualização com cache válido na tela, e o alerta que dispara. A fila vive num módulo fora do React, porque quem publica um aviso — o `QueryCache`, o observador de alertas — está fora da árvore de componentes. Ela mostra até três ao mesmo tempo e segura o restante, de modo que uma rajada de disparos não cubra a tela nem descarte aviso nenhum, e um aviso repetido com a mesma chave substitui o anterior em vez de empilhar.

### Conversor

O conversor e a criação de alerta compartilham cabeçalho, visor e teclado numérico: as duas telas são o mesmo gesto — escolher uma moeda e digitar um valor — com destinos diferentes. O teclado é próprio, e não o do sistema, para o visor formatar o valor em tempo real sem campo de texto. A cotação atualiza em intervalo curto enquanto a tela está aberta, e a moeda é escolhida num bottom sheet com a lista de mercado, que também serve ao novo alerta.

### Busca

A busca é um modo da própria tela de Mercado, e não uma rota: o campo substitui o cabeçalho e as abas, a lista passa a mostrar os resultados, e a tab bar continua marcando o Mercado, como no design. O filtro roda sobre a lista que já está em cache, sem requisição, então o resultado acompanha a digitação. A ordem é por relevância — símbolo exato, depois quem começa com o termo, depois quem apenas o contém, e dentro de cada grupo por capitalização —, porque pela ordem da lista "bit" devolveria o Bitcoin atrás de qualquer moeda com "bit" no meio do nome. Termo, nome e símbolo são comparados sem acento e sem caixa.

O filtro local só enxerga as páginas já carregadas. Quando ele não acha nada, a `/search` alcança o catálogo inteiro, em duas chamadas encadeadas: ela devolve id, nome e rank, mas nenhum preço, então os ids são hidratados na mesma `/coins/markets` que já servia os favoritos. Moedas sem `market_cap_rank` são descartadas antes da hidratação, porque não têm mercado listado e voltariam sem preço. A chamada só sai depois que a digitação para, a partir de duas letras e com rede — uma requisição por tecla estouraria a cota. Enquanto ela está em voo, a tela mostra carregamento, e não a mensagem de vazio, que apareceria por um instante antes do resultado chegar.

O mesmo campo serve o seletor de moedas do conversor e do novo alerta. Dentro do bottom sheet ele usa o `BottomSheetTextInput`, para o teclado e o arraste do sheet não disputarem o gesto.

### Ordenação da lista

O critério de ordenação é um ícone no canto da linha das abas, com um ponto que acende quando ele foge do padrão, e as opções num bottom sheet. "Padrão" é a ordem natural de cada aba — capitalização em Todas, variação em Alta e Baixa —, e não um critério fixo: aplicar capitalização ao pé da letra na aba Alta tiraria o sentido dela. Nome, preço e variação são ordenados no cliente, porque a API só aceita capitalização, volume e id.

Com um critério explícito ativo, a paginação fica desligada: a página seguinte injetaria moedas no meio da lista já ordenada, com o conteúdo pulando sob o dedo. O custo é que esses critérios ordenam as moedas já carregadas, e não o catálogo. O controle não aparece na aba Favoritas, onde a ordem é a que o usuário arrastou, nem durante a busca, onde a ordem é a relevância do termo.

Nem o critério nem a aba são persistidos. São recorte de leitura, e não dado do usuário — e um critério restaurado abriria o app com a paginação desligada por uma escolha feita na sessão anterior.

### Acessibilidade

Os elementos tocáveis têm papel, nome e, onde há estado, o estado: o card de moeda anuncia uma frase única em vez de quatro textos soltos, as abas do Mercado são `tab` dentro de `tablist` e o filtro de período usa `radio`/`radiogroup`, a semântica de escolha única. Rótulos abreviados ganharam versão falada ("1 S" é lido como "última semana"), e os elementos decorativos saíram da árvore de acessibilidade. O gráfico Skia é pixel desenhado e não existe para o leitor de tela, então é descrito a partir dos próprios dados: abertura, fechamento, mínima e máxima do período.

Uma pendência conhecida: o verde de alta tem contraste de 2.27:1 sobre o fundo claro, contra os 4.5:1 do WCAG AA, enquanto o vermelho de baixa passa. Corrigir exige escurecer o verde, que é decisão de design.

### Persistência

O plano inicial era começar com AsyncStorage, para o app rodar no Expo Go, e migrar para o MMKV depois. Esse plano mudou: o gráfico de detalhes passou a usar Victory Native, que depende do Skia, e o projeto já exige development build. Sem o Expo Go como restrição, deixou de haver motivo para adiar o MMKV. A persistência usa MMKV direto, e o AsyncStorage não chegou a ser adotado.

O MMKV é síncrono. Com ele, as stores de favoritos e alertas são reidratadas antes do primeiro render, sem mostrar um estado vazio enquanto os dados são lidos do disco. Por isso a abstração assíncrona prevista no plano inicial foi descartada: ela só existia para viabilizar a troca de AsyncStorage para MMKV.

O acesso ao MMKV é centralizado num módulo síncrono e fino em `src/service/storage/`, único ponto do app a falar com o MMKV. Ele concentra as instâncias, as chaves tipadas e os adaptadores usados pelo TanStack Query e pelo Zustand. São duas instâncias separadas, uma para o cache e outra para os dados do usuário, para que limpar o cache nunca alcance favoritos ou alertas. A centralização fica num módulo, e não num hook, porque esses consumidores são criados fora do React e não podem chamar hooks. Os componentes não acessam o storage diretamente: usam as stores, e são elas que cuidam da persistência.

O armazenamento local é usado em dois contextos, com responsabilidades separadas:

- **Cache da API** — em uso. O cache do TanStack Query é gravado inteiro no MMKV pelo `PersistQueryClientProvider`, com o `createAsyncStoragePersister`, e restaurado na abertura do app, o que o mantém navegável sem conexão. O persister é "async" porque _aceita_ storage assíncrono, não porque exige: as tipagens são `MaybePromise`, e o adaptador do MMKV continua síncrono.
- **Dados do usuário** (favoritos e alertas) — em uso. Stores Zustand com o middleware `persist`, usando o adaptador do módulo de storage. Aqui o armazenamento local é a fonte da verdade, e não um cache, e cada store é versionada para que uma mudança na forma do dado seja migrada em vez de restaurada torta.

No cache persistido, a splash fica presa até a restauração terminar (`useIsRestoring`), senão o primeiro render sairia vazio e o conteúdo apareceria no frame seguinte. O cache é versionado com `buster`, para que mudar a forma dos dados invalide o disco em vez de restaurar um formato antigo. E o sparkline é normalizado antes de entrar no cache: o card desenha apenas a forma da linha, então guardar os 168 preços de cada moeda inflaria o cache sem proveito para a UI.

---

### Tokens de design

Parte das cores do Figma está nomeada como variável e parte é aplicada diretamente nos elementos. Para ter uma fonte única, todas foram extraídas e centralizadas no `tailwind.config`, renomeadas pelo papel semântico que cumprem no app, com o nome original do design registrado em comentário.

A paleta mantém pares de verde e vermelho em intensidades diferentes porque o design os usa em contextos distintos, chegando a combiná-los na mesma tela. Unificá-los deixaria o código mais enxuto, mas quebraria a fidelidade ao design.

### Tipografia

O design usa Montserrat como fonte principal e Circular Std em alguns elementos. A Circular Std é uma fonte comercial sem licença disponível para este projeto, então esses elementos usam Montserrat. A substituição é visualmente próxima por serem ambas geométricas sem serifa.

---

## Histórico de decisões

| Data       | Decisão                                                                             | Motivo                                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 22/09/2026 | Versão inicial deste documento                                                      | Plano definido antes do início do desenvolvimento                                                                                               |
| 24/09/2026 | Persistência planejada direto no MMKV, sem a etapa com AsyncStorage                 | O Victory Native (Skia) já exige development build, então o Expo Go deixou de ser uma opção                                                     |
| 24/09/2026 | Abstração assíncrona de storage descartada                                          | O MMKV é síncrono, e a abstração só existia para viabilizar a migração                                                                          |
| 24/09/2026 | Acesso ao MMKV centralizado num módulo síncrono, e não num hook                     | Zustand e TanStack Query consomem o storage fora do React, onde hooks não podem ser chamados                                                    |
| 24/09/2026 | React Native Reorderable List escolhida para o drag-to-reorder                      | Mantida ativamente e roda sobre Reanimated e Gesture Handler, que já estão no projeto                                                           |
| 25/09/2026 | Cache do Query persistido inteiro na abertura, e não query a query                  | Restaurar no boot entrega dados já no primeiro render; o persister por query é `experimental_` e restaura sob demanda, com loading em cada tela |
| 25/09/2026 | `createAsyncStoragePersister` em vez do `createSyncStoragePersister`                | O persister síncrono está deprecado, e o assíncrono aceita storage síncrono — o adaptador do MMKV entra sem mudança                             |
| 26/09/2026 | Só a forma do sparkline vai para o cache                                            | O card desenha a linha, não os preços: guardar 168 valores por moeda inflaria o cache sem proveito                                              |
| 27/09/2026 | Estados de tela resolvidos num lugar só, com `isPaused` como sinal                  | `networkMode: "online"` deixa a query pausada offline: `isError && !data` nunca dispara e as telas renderizavam em branco                       |
| 27/09/2026 | `ErrorBoundary` de rota para crash de render, não para erro de requisição           | Um boundary substitui a tela; erro de requisição precisa manter o cache visível, que é o oposto                                                 |
| 27/09/2026 | Refresh do Mercado descarta as páginas e refaz só a primeira                        | Atualizar N páginas seriam N requisições, o caminho mais curto para o rate limit                                                                |
| 27/09/2026 | `rate-limit` deixou de ser retentado e ganhou mensagem própria                      | A cota é por minuto e o backoff para em 10s: insistir não recupera nada e consome a cota seguinte                                               |
| 27/09/2026 | Favoritos buscados por id, e não filtrados da lista de mercado                      | Filtrar só encontrava o que já estava paginado: um favorito fora das páginas abertas desaparecia da aba                                         |
| 28/09/2026 | Conversor e novo alerta compartilham cabeçalho, visor e teclado                     | São o mesmo gesto — escolher moeda e digitar valor — com destinos diferentes                                                                    |
| 28/09/2026 | Teclado numérico próprio, e não o do sistema                                        | O visor formata o valor a cada dígito, sem campo de texto para o sistema editar                                                                 |
| 28/09/2026 | Banner de offline passou a mostrar a idade do dado                                  | "Sem internet" não diz se o que está na tela é de agora ou de anteontem                                                                         |
| 29/09/2026 | Alerta por variação de preço, e não por preço-alvo                                  | Acompanha o que o usuário quer saber ("subiu R$ 500") sem ele precisar consultar a cotação antes                                                |
| 29/09/2026 | Store de alertas versionada, com migração que descarta os antigos                   | O mesmo campo passou a significar variação em vez de preço-alvo: reinterpretar dispararia alertas errados                                       |
| 29/09/2026 | Disparo avisa por toast, não por notificação do sistema                             | Sem servidor não há como avisar com o app fechado, e o observador só roda com o app aberto                                                      |
| 29/09/2026 | Toasts empilham até três, com fila para o excedente                                 | Uma rajada de disparos cobriria a tela; um aviso só, resumido, esconderia os demais                                                             |
| 29/09/2026 | Revalidação ao entrar na tela com cache vencido, e `refetchOnWindowFocus` desligado | O critério é o tempo fora, não o foco: voltar do background num piscar de olhos não justifica refazer tudo                                      |
| 30/09/2026 | Janelas de cache separadas por custo da requisição                                  | A lista de 250 atende Home e Mercado: com janela única, alternar as abas refazia a chamada mais cara do app                                     |
| 30/09/2026 | Busca como modo da tela de Mercado, e não rota própria                              | A tab bar segue marcando o Mercado, como no design; uma rota em `(tabs)` tiraria o destaque da aba                                              |
| 30/09/2026 | Resultado da busca por relevância, e não pela ordem da lista                        | Pela ordem de capitalização, "bit" devolvia o Bitcoin atrás de qualquer moeda com "bit" no meio do nome                                         |
| 30/09/2026 | `/search` só quando o filtro local não acha nada                                    | A busca local é imediata e não gasta cota; a remota existe para a moeda fora das páginas carregadas                                             |
| 30/09/2026 | Ordenação explícita desliga a paginação                                             | A página seguinte injetaria moedas no meio da lista ordenada, com o conteúdo pulando sob o dedo                                                 |
| 30/09/2026 | Ordenação e aba ativa não persistidas                                               | São recorte de leitura; um critério restaurado abriria o app com a paginação desligada sem motivo visível                                       |

---

## Pendências

### Limitações conhecidas do drag-to-reorder dos favoritos

Dois defeitos visuais estão presentes e não têm ajuste por configuração. Ambos são estruturais na `react-native-reorderable-list`, na 0.18.1, que é a última versão publicada.

**A imagem da moeda pisca ao reordenar.** A lib remonta as células reordenadas de propósito: o `key` da célula recebe um sufixo que muda a cada reordenação, para zerar o deslocamento das células vizinhas, que não é resetado de outra forma. O intervalo marcado vai do índice de origem ao de destino, então mover o último item de uma lista de dez para o topo remonta as dez células. Cada remontagem recria a view nativa da imagem, e sobra um frame sem logo. Tentativas que não resolveram: `transition={0}`, `cachePolicy="memory-disk"` e passar a imagem já decodificada (`Image.loadAsync`) como `source` — o custo está na recriação das views, não no carregamento.

**O autoscroll avança em degraus.** Não é um scroll contínuo: um temporizador dispara `scrollTo(offset + increment, animated: true)` a cada `autoscrollDelay` ms, e cada chamada inicia uma animação nativa que a chamada seguinte interrompe. Não existe valor bom para os props — intervalo curto aborta a animação a cada frame, intervalo longo aumenta o salto. Os próprios padrões da lib mostram a briga: `delay: 10`/`increment: 4` no Android Paper contra `delay: 50`/`increment: 80` no Fabric.

### Por que a lib foi mantida

A aba de favoritos precisa continuar virtualizada, e a lib atual é uma `FlatList` por dentro — o requisito já está atendido. As alternativas avaliadas não atendem:

| Lib                               | Virtualizada | Veredito                                                                                                      |
| --------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------- |
| `react-native-sortables`          | Não          | Melhor arrasto (chave por item, posição por `useAnimatedStyle`, sem remontagem), mas renderiza todos os itens |
| `react-native-draggable-flatlist` | Sim          | Último publish em maio/2025, anterior ao Reanimated 4                                                         |
| `react-native-draglist`           | Sim          | Sem Reanimated; o próprio README declara que não anima com a mesma suavidade                                  |
| `react-native-reanimated-dnd`     | Não          | Usa um hash dos dados como `key` do componente inteiro: toda reordenação remonta a lista completa             |

Não existe biblioteca de reorder para FlashList. A v2 recicla views, e uma camada de arrasto exige identidade estável de célula — que é exatamente o que a reciclagem não oferece.

### Caminho se houver tempo

Implementar o arrasto à mão sobre a FlashList, com Reanimated e Gesture Handler. Resolve os dois defeitos e preserva a virtualização, ao custo de tratar a reciclagem de views. Não é prioridade frente ao restante do escopo.

---

## Links

- [Design no Figma](https://figma.com/design/rMI8ter2CP02dHBbpTU20J)
- [Documentação da API CoinGecko](https://www.coingecko.com/en/api/documentation)
