# Crypto App - Teste Técnico React Native

App mobile de acompanhamento de criptomoedas, construído com React Native e Expo, consumindo a API pública da CoinGecko.

Desafio técnico do Grupo Goold para a vaga de Desenvolvedor React Native Pleno.

> **Obs:** Este documento começou como plano de arquitetura, escrito antes do desenvolvimento, e foi atualizado conforme o projeto avançou. As mudanças de rumo ficam registradas no [Histórico de decisões](#histórico-de-decisões).

---

## Funcionalidades

As oito funcionalidades obrigatórias, e onde cada uma está no app:

| Funcionalidade                 | Onde                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| Conversor ao vivo              | Aba Conversor, com a cotação atualizando enquanto a tela está aberta                   |
| Ordenação e filtros combinados | Mercado: abas Todas, Alta, Baixa e Favoritas, com ordenação por nome, preço e variação |
| Paginação infinita             | Mercado, aba Todas                                                                     |
| Favoritos com drag-to-reorder  | Mercado, aba Favoritas                                                                 |
| Gráfico com range de data      | Detalhamento: 24 H, 1 S, 15 D, 1 M, 6 M, 1 A e Todo                                    |
| Comparativo de dados           | Detalhamento, botão de comparar: gráfico sobreposto e market stats lado a lado         |
| Modo offline                   | Cache persistido em MMKV, com banner e idade do dado na tela                           |
| Alerta de preço                | Aba Alertas, e a seção de alertas dentro do detalhamento                               |

A busca por nome e sigla fica no Mercado, e o top 10 de maior variação em 24 h é a tela de Início.

---

## Como rodar

O projeto é voltado para **Android**, e **não roda no Expo Go**, precisa de um development build. O gráfico usa Victory Native, que depende do Skia, e o MMKV da persistência também tem código nativo; nenhum dos dois vem incluído no Expo Go.

O desenvolvimento e os testes foram feitos em **dispositivo Android físico**, com development build do Expo. Não há código específico de plataforma, mas o iOS não foi validado neste projeto.

### Pré-requisitos

- Node.js LTS
- Um dispositivo Android físico com depuração USB ativada, ou um emulador do Android Studio
- Uma API key demo gratuita da [CoinGecko](https://www.coingecko.com/en/api)

### Passos

```bash
# 1. Instalar as dependências
npm install

# 2. Configurar a API key
cp .env.example .env
# edite o .env e preencha EXPO_PUBLIC_CG_API_KEY

# 3. Gerar e instalar o development build (na primeira vez, e sempre que uma dependência nativa mudar)
npm run android

# 4. Nas próximas vezes, basta subir o dev server e abrir o app já instalado
npm start
```

A pasta `android/` é gerada pelo Expo (Continuous Native Generation) e não é versionada. Configurações nativas ficam no `app.json`.

---

## Stack

| Camada              | Escolha                       | Motivo                                                                                 |
| ------------------- | ----------------------------- | -------------------------------------------------------------------------------------- |
| Framework           | Expo (React Native)           | Requisito do teste                                                                     |
| Linguagem           | TypeScript                    | Tipagem das respostas da API e segurança em refatoração                                |
| Navegação           | Expo Router                   | Rotas por arquivo, rotas dinâmicas e modais com pouca configuração                     |
| Estilo              | NativeWind                    | Iteração rápida sobre o design, com tokens centralizados                               |
| Conexão com a API   | Axios                         | Cliente HTTP com interceptors e cancelamento de requisições                            |
| Dados remotos       | TanStack Query                | Cache, paginação infinita e estado de rede numa camada só                              |
| Listas              | FlashList                     | Performance em listas longas com paginação infinita                                    |
| Gráficos            | Victory Native (Skia)         | Renderização do gráfico na GPU                                                         |
| Animações           | Reanimated                    | Animações na UI thread                                                                 |
| Verificação de rede | NetInfo                       | Alimenta o `onlineManager` do Query, que pausa e retoma as requisições conforme a rede |
| Estado local        | Zustand                       | Stores de favoritos e alertas, com leitura seletiva para evitar re-render em listas    |
| Persistência        | MMKV                          | Leitura síncrona e rápida. Ver [Persistência](#persistência)                           |
| Cache offline       | TanStack Query Persist Client | Grava o cache do Query no MMKV e o restaura ao abrir o app                             |
| Reordenação         | React Native Reorderable List | Drag-to-reorder dos favoritos, sobre Reanimated e Gesture Handler                      |
| Bottom sheet        | @gorhom/bottom-sheet          | Seletor de moedas, modal de comparação e opções de ordenação                           |

---

## Arquitetura

### Dados: cache-first com fallback offline

A estratégia é cache-first com fallback offline, e não offline-first. A API da CoinGecko é somente leitura: sem mutation remota, não existe fila de sincronização nem conflito a resolver, que é justamente o que o offline-first se propõe a resolver. A UI hidrata a partir do cache persistido e revalida em background; sem conexão, o app segue navegável com o que já foi baixado.

O `gcTime` de 24 horas define até quando um dado restaurado do disco continua utilizável, é ele que permite abrir o app offline no dia seguinte com conteúdo na tela. A janela de frescor é separada por custo da requisição: a lista de 250 moedas atende Início e Mercado ao mesmo tempo e é a chamada mais cara do app, então tem janela própria, mais longa. O `retry` não insiste no que não vai mudar: `auth`, `not-found` e `rate-limit` falham de imediato.

O `onlineManager` escuta o NetInfo e o `focusManager` escuta o `AppState`, já que o React Native não tem evento de foco de janela. Com `networkMode: "online"`, uma query sem cache fica pausada offline em vez de falhar, e é retomada sozinha quando a rede volta, sem código de reconexão nas telas.

### Estados de tela

Os estados de cada query são resolvidos num lugar só (`src/utils/queryState.ts`) e consumidos por todas as telas: carregando, sem cache offline, rate limit, erro e ok. O resolvedor existe por causa de uma armadilha do `networkMode: "online"`: offline e sem cache, a query não fica em erro nem em carregamento, e sim pausada, telas que ramificavam em `isLoading`/`isError` renderizavam em branco.

Cada estado tem mensagem própria. O de offline é o único sem botão de tentar de novo, porque o refetch ficaria pausado e a tela se preenche sozinha quando a rede volta. Enquanto falta conexão, um banner no topo informa a idade do dado mais antigo que está na tela, relativa enquanto é legível ("de há 12 min"), depois data e hora, porque "há 72 horas" obriga o usuário a fazer conta. Um toast cobre o caso em que o rate limit derruba uma atualização mas há cache válido na tela, quando não haveria onde a mensagem caber. Para crash de render, e não para falha de requisição, há `ErrorBoundary` de rota no detalhamento e na raiz.

O pull-to-refresh está em todas as telas com lista. No Mercado, atualizar as N páginas abertas seriam N requisições, então o refresh descarta as páginas além da primeira e refaz só ela. Fora do gesto, três situações revalidam sozinhas: voltar do background depois de um tempo longo fora, abrir o app com cache do disco já velho, e entrar numa tela cuja janela de frescor venceu. O `refetchOnWindowFocus` fica desligado porque o critério é o tempo fora, não o foco.

### Estado do usuário: favoritos e alertas

Favoritos e alertas ficam em stores Zustand com o middleware `persist` sobre o MMKV, onde o disco é a fonte da verdade, e não um cache. Os hooks expostos leem fatias pequenas, para que salvar uma moeda não re-renderize a lista inteira, e filtros que produzem um array novo a cada chamada ficam memoizados fora do seletor, um array novo por render faria o Zustand renderizar em loop.

Os favoritos guardam apenas os ids, na ordem escolhida pelo usuário, e as moedas são buscadas por id, e não filtradas da lista de mercado: filtrar limitava os favoritos às páginas já abertas. Os defeitos visuais herdados da lib de arraste estão em [Limitações conhecidas](#limitações-do-drag-to-reorder-dos-favoritos).

### Alertas

O alerta é por variação, e não por preço-alvo: o usuário digita quanto a moeda precisa subir ou cair, e a conta parte do preço no instante da criação, lido de uma cotação ao vivo, o preço da lista de mercado pode estar minutos atrasado, e a variação seria contada de um valor que já passou. Essa mudança alterou o significado do número gravado, então a store é versionada e a migração descarta os alertas antigos em vez de reinterpretá-los.

Um observador na raiz do app consulta só as moedas com alerta pendente e marca o disparo junto com o preço que cruzou o alvo. Alertas disparados continuam na lista, com o horário e o preço do disparo; excluir é arrastar a linha. O aviso é um toast dentro do app, e não notificação do sistema: sem servidor, não há como avisar com o app fechado.

O que não tem lugar na tela sai num toast, o rate limit e o disparo de alerta. A fila vive num módulo fora do React, porque quem publica um aviso está fora da árvore de componentes. Ela mostra até três ao mesmo tempo e segura o restante, para que uma rajada de disparos não cubra a tela nem descarte aviso nenhum.

### Conversor

O conversor e a criação de alerta compartilham cabeçalho, visor e teclado numérico: as duas telas são o mesmo gesto, escolher uma moeda e digitar um valor, com destinos diferentes. O teclado é próprio, e não o do sistema, para o visor formatar o valor em tempo real sem campo de texto. A cotação atualiza em intervalo curto enquanto a tela está aberta, e a moeda é escolhida num bottom sheet com a lista de mercado.

### Busca

A busca é um modo da própria tela de Mercado, e não uma rota: o campo substitui o cabeçalho e as abas, e a tab bar continua marcando o Mercado, como no design. O filtro roda sobre a lista que já está em cache, sem requisição, então o resultado acompanha a digitação. A ordem é por relevância (símbolo exato, depois quem começa com o termo, depois quem apenas o contém, e dentro de cada grupo por capitalização), porque pela ordem da lista "bit" devolveria o Bitcoin atrás de qualquer moeda com "bit" no meio do nome. Termo, nome e símbolo são comparados sem acento e sem caixa.

O filtro local só enxerga as páginas já carregadas. Quando ele não acha nada, a `/search` alcança o catálogo inteiro, em duas chamadas encadeadas: ela devolve id, nome e rank, mas nenhum preço, então os ids são hidratados na mesma `/coins/markets` que já servia os favoritos. A chamada só sai depois que a digitação para, a partir de duas letras e com rede, uma requisição por tecla estouraria a cota.

### Abas de Alta e Baixa

As abas Alta e Baixa, e o top 10 da tela de Início, são calculados sobre as 250 primeiras moedas por capitalização, e não sobre o catálogo inteiro. A API gratuita não ordena por variação (aceita apenas capitalização, volume e id), então o ranking é feito no cliente, sobre a primeira página. O recorte também tem um efeito desejável: sem ele, o topo das moedas em alta seria ocupado por microcaps com variação de milhares por cento, no lugar de moedas com mercado real.

### Ordenação da lista

O critério de ordenação é um ícone na linha das abas, com um ponto que acende quando ele foge do padrão, e as opções num bottom sheet. "Padrão" é a ordem natural de cada aba (capitalização em Todas, variação em Alta e Baixa), e não um critério fixo: aplicar capitalização ao pé da letra na aba Alta tiraria o sentido dela. Nome, preço e variação são ordenados no cliente, porque a API só aceita capitalização, volume e id.

Com um critério explícito ativo, a paginação fica desligada: a página seguinte injetaria moedas no meio da lista já ordenada, com o conteúdo pulando sob o dedo. O custo é que esses critérios ordenam as moedas já carregadas, e não o catálogo. O controle não aparece na aba Favoritas, onde a ordem é a que o usuário arrastou, nem durante a busca, onde a ordem é a relevância do termo. Nem o critério nem a aba são persistidos: são recorte de leitura, e um critério restaurado abriria o app com a paginação desligada por uma escolha da sessão anterior.

### Gráfico

Cada período é uma query key própria, então é possível ter 24 H em cache e 1 M não. O gráfico tem fallback dentro da sua própria área por isso: preço e market stats vêm de outra query e seguem válidos. Offline, os períodos sem cache aparecem desabilitados no filtro.

A série é reamostrada para cerca de um ponto a cada dois pixels de largura, para oscilações densas não virarem riscos verticais grudados. O período de 1 H não existe na API, cuja janela mínima é de um dia: ele é um recorte do mesmo `days=1` das 24 H, e reaproveita o cache dela. O range `Todo` tem uma limitação da API gratuita, descrita em [Limitações conhecidas](#o-range-todo-cobre-365-dias-não-o-histórico-completo).

### Comparação

A comparação acontece dentro do detalhamento, e não numa rota nova: o botão abre o mesmo bottom sheet de busca de moedas, e escolher a segunda moeda troca o conteúdo da tela. São duas moedas por vez, com a de origem já definida pela tela em que o usuário estava.

A moeda de origem fica fora da lista do modal. Compará-la com ela mesma desenharia duas curvas idênticas, uma sobre a outra, com todas as market stats repetidas: um estado sem informação nenhuma, que não vale ocupar a tela.

O gráfico sobreposto desenha **variação percentual desde o início do período**, e não preço. Em preço absoluto, uma moeda de centavos ao lado do Bitcoin viraria uma linha reta rente ao eixo, normalizar é o que torna as duas curvas comparáveis. As duas séries são reamostradas para o mesmo número de pontos, porque cada moeda volta da API com uma densidade diferente. As market stats reaproveitam o mesmo componente do detalhamento, com os valores das duas moedas na mesma linha.

O período de 1 H só aparece na comparação, onde o interesse é o movimento relativo mais recente; ao sair do modo de comparação, a seleção volta para 24 H.

### Acessibilidade

Os elementos tocáveis têm papel, nome e, onde há estado, o estado: o card de moeda anuncia uma frase única em vez de quatro textos soltos, as abas do Mercado são `tab` dentro de `tablist` e o filtro de período usa `radio`/`radiogroup`. Rótulos abreviados ganharam versão falada ("1 S" é lido como "última semana"), e os elementos decorativos saíram da árvore de acessibilidade. O gráfico Skia é pixel desenhado e não existe para o leitor de tela, então é descrito a partir dos próprios dados.

Uma limitação conhecida: o verde de alta tem contraste de 2.27:1 sobre o fundo claro, contra os 4.5:1 do WCAG AA, enquanto o vermelho de baixa passa. Corrigir exige escurecer o verde, que é decisão de design.

### Persistência

O plano inicial passava pelo AsyncStorage para manter o app no Expo Go, mas o gráfico passou a exigir development build e o MMKV entrou direto, o AsyncStorage não chegou a ser adotado.

O MMKV é síncrono, e com ele as stores de favoritos e alertas são reidratadas antes do primeiro render, sem piscar um estado vazio. O acesso fica centralizado em `src/service/storage/`, único ponto do app a falar com o MMKV, com as instâncias, as chaves tipadas e os adaptadores do Query e do Zustand. São duas instâncias separadas, uma para o cache e outra para os dados do usuário, para que limpar o cache nunca alcance favoritos ou alertas. É um módulo, e não um hook, porque esses consumidores são criados fora do React.

O armazenamento local é usado em dois contextos:

- **Cache da API**, o cache do TanStack Query é gravado no MMKV pelo `PersistQueryClientProvider` e restaurado na abertura, o que mantém o app navegável sem conexão. A splash fica presa até a restauração terminar (`useIsRestoring`), senão o primeiro render sairia vazio. O cache é versionado com `buster`, para que mudar a forma dos dados invalide o disco em vez de restaurar um formato antigo.
- **Dados do usuário**, stores Zustand com o middleware `persist`. Aqui o disco é a fonte da verdade, e cada store é versionada para que uma mudança na forma do dado seja migrada em vez de restaurada torta.

Duas respostas são podadas antes de entrar no cache, porque a UI não lê tudo o que a API manda: do sparkline guarda-se a forma da linha, não os 168 preços, e da série do gráfico só os preços, sem `market_caps` e `total_volumes`. No Mercado, apenas a primeira página desce para o disco, a restauração descarta as extras de qualquer forma.

### Design

Parte das cores do Figma está nomeada como variável e parte é aplicada diretamente nos elementos. Para ter uma fonte única, todas foram extraídas e centralizadas no `tailwind.config`, renomeadas pelo papel semântico que cumprem no app, com o nome original do design registrado em comentário. A paleta mantém pares de verde e vermelho em intensidades diferentes porque o design os usa em contextos distintos, chegando a combiná-los na mesma tela.

O design usa Montserrat como fonte principal e Circular Std em alguns elementos. A Circular Std é comercial e sem licença disponível para este projeto, então esses elementos usam Montserrat, a substituição é visualmente próxima por serem ambas geométricas sem serifa.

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
| 25/09/2026 | `createAsyncStoragePersister` em vez do `createSyncStoragePersister`                | O persister síncrono está deprecado, e o assíncrono aceita storage síncrono, o adaptador do MMKV entra sem mudança                              |
| 26/09/2026 | Só a forma do sparkline vai para o cache                                            | O card desenha a linha, não os preços: guardar 168 valores por moeda inflaria o cache sem proveito                                              |
| 27/09/2026 | Estados de tela resolvidos num lugar só, com `isPaused` como sinal                  | `networkMode: "online"` deixa a query pausada offline: `isError && !data` nunca dispara e as telas renderizavam em branco                       |
| 27/09/2026 | `ErrorBoundary` de rota para crash de render, não para erro de requisição           | Um boundary substitui a tela; erro de requisição precisa manter o cache visível, que é o oposto                                                 |
| 27/09/2026 | Refresh do Mercado descarta as páginas e refaz só a primeira                        | Atualizar N páginas seriam N requisições, o caminho mais curto para o rate limit                                                                |
| 27/09/2026 | `rate-limit` deixou de ser retentado e ganhou mensagem própria                      | A cota é por minuto e o backoff para em 10s: insistir não recupera nada e consome a cota seguinte                                               |
| 27/09/2026 | Favoritos buscados por id, e não filtrados da lista de mercado                      | Filtrar só encontrava o que já estava paginado: um favorito fora das páginas abertas desaparecia da aba                                         |
| 28/09/2026 | Conversor e novo alerta compartilham cabeçalho, visor e teclado                     | São o mesmo gesto, escolher moeda e digitar valor, com destinos diferentes                                                                      |
| 28/09/2026 | Teclado numérico próprio, e não o do sistema                                        | O visor formata o valor a cada dígito, sem campo de texto para o sistema editar                                                                 |
| 28/09/2026 | Banner de offline passou a mostrar a idade do dado                                  | "Sem internet" não diz se o que está na tela é de agora ou de anteontem                                                                         |
| 29/09/2026 | Alerta por variação de preço, e não por preço-alvo                                  | Acompanha o que o usuário quer saber ("subiu R$ 500") sem ele precisar consultar a cotação antes                                                |
| 29/09/2026 | Store de alertas versionada, com migração que descarta os antigos                   | O mesmo campo passou a significar variação em vez de preço-alvo: reinterpretar dispararia alertas errados                                       |
| 29/09/2026 | Disparo avisa por toast, não por notificação do sistema                             | Sem servidor não há como avisar com o app fechado, e o observador só roda com o app aberto                                                      |
| 29/09/2026 | Toasts empilham até três, com fila para o excedente                                 | Uma rajada de disparos cobriria a tela; um aviso só, resumido, esconderia os demais                                                             |
| 29/09/2026 | Revalidação ao entrar na tela com cache vencido, e `refetchOnWindowFocus` desligado | O critério é o tempo fora, não o foco: voltar do background num piscar de olhos não justifica refazer tudo                                      |
| 30/09/2026 | Janelas de cache separadas por custo da requisição                                  | A lista de 250 atende Início e Mercado: com janela única, alternar as abas refazia a chamada mais cara do app                                   |
| 30/09/2026 | Busca como modo da tela de Mercado, e não rota própria                              | A tab bar segue marcando o Mercado, como no design; uma rota em `(tabs)` tiraria o destaque da aba                                              |
| 30/09/2026 | Resultado da busca por relevância, e não pela ordem da lista                        | Pela ordem de capitalização, "bit" devolvia o Bitcoin atrás de qualquer moeda com "bit" no meio do nome                                         |
| 30/09/2026 | `/search` só quando o filtro local não acha nada                                    | A busca local é imediata e não gasta cota; a remota existe para a moeda fora das páginas carregadas                                             |
| 30/09/2026 | Ordenação explícita desliga a paginação                                             | A página seguinte injetaria moedas no meio da lista ordenada, com o conteúdo pulando sob o dedo                                                 |
| 30/09/2026 | Ordenação e aba ativa não persistidas                                               | São recorte de leitura; um critério restaurado abriria o app com a paginação desligada sem motivo visível                                       |
| 01/10/2026 | Gráfico comparativo em variação percentual, e não em preço                          | Em preço absoluto, uma moeda de centavos ao lado do Bitcoin vira uma linha reta rente ao eixo                                                   |
| 01/10/2026 | Moeda de origem fica fora do modal de comparação                                    | Comparar uma moeda com ela mesma sobrepõe duas curvas idênticas e repete todas as stats                                                         |
| 02/10/2026 | Alta, Baixa e Início calculados sobre as 250 primeiras moedas                       | A API gratuita não ordena por variação, e o recorte evita microcaps de milhares por cento no topo                                               |
| 02/10/2026 | Nomes normalizados uma vez por lista, fora do React                                 | Renormalizar a cada tecla digitada, e a cada comparação da ordenação, travava a lista no Hermes                                                 |
| 02/10/2026 | Só os preços da série do gráfico vão para o cache                                   | `market_caps` e `total_volumes` vêm do mesmo tamanho de `prices`, e nada no app os lê                                                           |
| 02/10/2026 | Período de 15 dias adicionado ao filtro do gráfico                                  | O Figma não traz esse botão, mas o documento de escopo pede, e a API aceita `days=15`                                                           |
| 02/10/2026 | O range `Todo` consulta 365 dias, e não o histórico completo                        | Nenhuma rota de histórico do plano gratuito aceita janela maior, e o botão existe no design                                                     |

---

## Limitações conhecidas

### O range "Todo" cobre 365 dias, não o histórico completo

O seletor do gráfico tem o botão `Todo`, como no design, mas ele pede `days=365`, e não `days=max`. O plano gratuito da CoinGecko não serve histórico além de 365 dias, e o limite é da conta, não do parâmetro: todas as rotas de histórico respondem o mesmo `401`, com `error_code 10012`.

> Your request exceeds the allowed time range. Public API users are limited to querying historical data within the past 365 days. Upgrade to a paid plan to enjoy full historical data access.

O que foi testado, com a chave demo do projeto:

| Requisição                                 | Resposta              |
| ------------------------------------------ | --------------------- |
| `market_chart?days=365`                    | `200`                 |
| `market_chart?days=366`                    | `401`, `10012`        |
| `market_chart?days=max`                    | `401`, `10012`        |
| `market_chart?days=all`                    | `400`, valor inválido |
| `market_chart/range?from=<400 dias atrás>` | `401`, `10012`        |
| `market_chart/range?from=0`                | `401`, `10012`        |
| `ohlc?days=max`                            | `401`, `10012`        |
| `history?date=<2000 dias atrás>`           | `401`, `10012`        |

Não há caminho gratuito para o histórico completo. A alternativa seria esconder o botão, o que afastaria a tela do design e do escopo pedido, então ele continua no lugar, entregando a janela mais longa que o plano permite. O efeito colateral é que `Todo` e `1 A` desenham o mesmo gráfico; é limitação da fonte de dados, não do app.

### Limitações do drag-to-reorder dos favoritos

Dois defeitos visuais estão presentes e não têm ajuste por configuração. Ambos são estruturais na `react-native-reorderable-list`, na 0.18.1, que é a última versão publicada.

**A imagem da moeda pisca ao reordenar.** A lib remonta de propósito as células do intervalo reordenado, trocando o `key` delas, e cada remontagem recria a view nativa da imagem. `transition={0}`, `cachePolicy="memory-disk"` e pré-decodificar com `Image.loadAsync` não resolvem: o custo está na recriação das views, não no carregamento.

**O autoscroll avança em degraus.** Um temporizador dispara `scrollTo` a cada `autoscrollDelay` ms, e cada chamada interrompe a animação iniciada pela anterior. Não há valor bom para os props, intervalo curto aborta a animação a cada frame, intervalo longo aumenta o salto.

A aba de favoritos precisa continuar virtualizada, e a lib atual é uma `FlatList` por dentro. As alternativas avaliadas não atendem:

| Lib                               | Virtualizada | Veredito                                                                                                      |
| --------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------- |
| `react-native-sortables`          | Não          | Melhor arrasto (chave por item, posição por `useAnimatedStyle`, sem remontagem), mas renderiza todos os itens |
| `react-native-draggable-flatlist` | Sim          | Último publish em maio/2025, anterior ao Reanimated 4                                                         |
| `react-native-draglist`           | Sim          | Sem Reanimated; o próprio README declara que não anima com a mesma suavidade                                  |
| `react-native-reanimated-dnd`     | Não          | Usa um hash dos dados como `key` do componente inteiro: toda reordenação remonta a lista completa             |

Não existe biblioteca de reorder para FlashList: a v2 recicla views, e uma camada de arrasto exige identidade estável de célula. O caminho seria implementar o arrasto à mão sobre a FlashList, com Reanimated e Gesture Handler, tratando a reciclagem, resolve os dois defeitos e preserva a virtualização.

---

## Links

- [Design no Figma](https://figma.com/design/rMI8ter2CP02dHBbpTU20J)
- [Documentação da API CoinGecko](https://docs.coingecko.com/reference/introduction)
