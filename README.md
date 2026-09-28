# Crypto App - Teste Técnico React Native

App mobile de acompanhamento de criptomoedas, construído com React Native e Expo, consumindo a API pública da CoinGecko.

Desafio técnico do Grupo Goold para a vaga de Desenvolvedor React Native Pleno.

> **Obs:** Este documento começou como plano de arquitetura, escrito antes do desenvolvimento, e é atualizado conforme o projeto avança. As mudanças de rumo ficam registradas no [Histórico de decisões](#histórico-de-decisões).

---

## Estado atual

Implementado: camada de dados, listagem com paginação infinita, detalhamento com gráfico e filtro de período, cache persistido em MMKV, estados de offline e erro em todas as telas, pull-to-refresh e acessibilidade nos componentes existentes.

Pendente: favoritos, alertas, conversor, busca e comparação de moedas. As telas de Conversor e Alertas são placeholders.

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

A coluna **Status** indica o que já está integrado ao código (*em uso*) e o que está apenas como dependência, aguardando a funcionalidade correspondente (*instalado*).

| Camada | Escolha | Status | Motivo |
| --- | --- | --- | --- |
| Framework | Expo (React Native) | Em uso | Requisito do teste |
| Linguagem | TypeScript | Em uso | Tipagem das respostas da API e segurança em refatoração |
| Navegação | Expo Router | Em uso | Rotas por arquivo, rotas dinâmicas e modais com pouca configuração |
| Estilo | NativeWind | Em uso | Iteração rápida sobre o design, com tokens centralizados |
| Conexão com a API | Axios | Em uso | Cliente HTTP com suporte a interceptors e cancelamento de requisições |
| Dados remotos | TanStack Query | Em uso | Cache, paginação infinita e estado de rede numa camada só |
| Listas | FlashList | Em uso | Performance em listas longas com paginação infinita |
| Gráficos | Victory Native (Skia) | Em uso | Renderização do gráfico na GPU |
| Animações | Reanimated | Em uso | Animações na UI thread |
| Verificação de rede | NetInfo | Em uso | Alimenta o `onlineManager` do Query, que pausa e retoma as requisições conforme a rede |
| Estado local | Zustand | Instalado | Store pequena para favoritos e alertas, com leitura seletiva para evitar re-render em listas |
| Persistência | MMKV | Em uso | Leitura síncrona e rápida. Ver [Persistência](#persistência) |
| Cache offline | TanStack Query Persist Client | Em uso | Grava o cache do TanStack Query no MMKV e o restaura ao abrir o app |
| Reordenação | React Native Reorderable List | Instalado | Drag-to-reorder dos favoritos, sobre Reanimated e Gesture Handler |
| Bottom sheet | @gorhom/bottom-sheet | Instalado | Modal de seleção para comparação

---

## Arquitetura

### Estratégia de dados: cache-first com fallback offline

A estratégia escolhida é cache-first com fallback offline, e não offline-first. Pois a API da CoinGecko é somente leitura: sem mutation remota, não existe fila de sincronização ou conflitos a resolver, o que é justamente o que o offline-first se propõe a resolver. Adotar esse modelo aqui seria complexidade sem contrapartida.

As respostas ficam persistidas localmente: a UI hidrata a partir do cache e revalida em background. Sem conexão, o app segue navegável com os dados já cacheados.

O `QueryClient` usa `staleTime` de 1 minuto, para navegar entre telas não disparar requisição nova, e `gcTime` de 24 horas, que define até quando um dado restaurado do disco continua utilizável — é ele que permite abrir o app offline no dia seguinte com conteúdo na tela. O `retry` não insiste no que não vai mudar: `auth`, `not-found` e `rate-limit` falham de imediato.

Dois managers do TanStack Query ficam ligados ao ciclo de vida do app. O `onlineManager` escuta o NetInfo: com `networkMode: "online"`, uma query sem cache fica pausada offline em vez de falhar, e é retomada sozinha quando a rede volta, sem código de reconexão nas telas. O `focusManager` escuta o `AppState`, porque o React Native não tem evento de foco de janela e o equivalente é o app voltar do background.

Favoritos e alertas não vão passar pela camada de cache. São estado local do usuário, sem contraparte no servidor, e ficarão em stores próprias.

### Estados de tela e atualização manual

Os estados de cada query são resolvidos num lugar só (`src/utils/queryState.ts`) e consumidos por todas as telas: carregando, sem cache offline, rate limit, erro e ok. O resolvedor existe por causa de uma armadilha do `networkMode: "online"`: offline e sem cache, a query não fica em erro nem em carregamento, e sim pausada — telas que ramificavam em `isLoading`/`isError` renderizavam em branco.

Cada estado tem uma mensagem própria, num componente compartilhado. O de offline é o único sem botão de tentar de novo: o refetch ficaria pausado, e quando a rede volta a tela se preenche sozinha. Enquanto falta conexão, um banner fixo no topo avisa que os dados podem estar velhos; um toast cobre o caso em que o rate limit derruba uma atualização mas há cache válido na tela, quando não haveria onde a mensagem caber. Para crash de render, e não para falha de requisição, há `ErrorBoundary` de rota no detalhamento e na raiz.

O gráfico tem fallback dentro da própria área, porque cada período é uma query key e é possível ter 24 h em cache e 7 d não — preço e estatísticas vêm de outra query e seguem válidos. Offline, os períodos sem cache aparecem desabilitados no filtro.

O pull-to-refresh está nas três telas. No Mercado, atualizar as N páginas abertas seriam N requisições, então o refresh descarta as páginas além da primeira e refaz só ela: o usuário volta ao topo com dados novos e pagina de novo se quiser. Offline o gesto não limpa a tela — o refetch fica pausado e o cache continua visível.

### Acessibilidade

Os elementos tocáveis têm papel, nome e, onde há estado, o estado: o card de moeda anuncia uma frase única em vez de quatro textos soltos, as abas do Mercado são `tab` dentro de `tablist` e o filtro de período usa `radio`/`radiogroup`, a semântica de escolha única. Rótulos abreviados ganharam versão falada ("1 S" é lido como "última semana"), e os elementos decorativos saíram da árvore de acessibilidade. O gráfico Skia é pixel desenhado e não existe para o leitor de tela, então é descrito a partir dos próprios dados: abertura, fechamento, mínima e máxima do período.

Uma pendência conhecida: o verde de alta tem contraste de 2.27:1 sobre o fundo claro, contra os 4.5:1 do WCAG AA, enquanto o vermelho de baixa passa. Corrigir exige escurecer o verde, que é decisão de design.

### Persistência

O plano inicial era começar com AsyncStorage, para o app rodar no Expo Go, e migrar para o MMKV depois. Esse plano mudou: o gráfico de detalhes passou a usar Victory Native, que depende do Skia, e o projeto já exige development build. Sem o Expo Go como restrição, deixou de haver motivo para adiar o MMKV. A persistência usa MMKV direto, e o AsyncStorage não chegou a ser adotado.

O MMKV é síncrono. Com ele, as stores de favoritos e alertas poderão ser reidratadas antes do primeiro render, sem mostrar um estado vazio enquanto os dados são lidos do disco. Por isso a abstração assíncrona prevista no plano inicial foi descartada: ela só existia para viabilizar a troca de AsyncStorage para MMKV.

O acesso ao MMKV é centralizado num módulo síncrono e fino em `src/service/storage/`, único ponto do app a falar com o MMKV. Ele concentra as instâncias, as chaves tipadas e os adaptadores usados pelo TanStack Query e, futuramente, pelo Zustand. São duas instâncias separadas, uma para o cache e outra para os dados do usuário, para que limpar o cache nunca alcance favoritos ou alertas. A centralização fica num módulo, e não num hook, porque esses consumidores são criados fora do React e não podem chamar hooks. Os componentes não acessam o storage diretamente: usam as stores, e são elas que cuidam da persistência.

O armazenamento local é usado em dois contextos, com responsabilidades separadas:

- **Cache da API** — em uso. O cache do TanStack Query é gravado inteiro no MMKV pelo `PersistQueryClientProvider`, com o `createAsyncStoragePersister`, e restaurado na abertura do app, o que o mantém navegável sem conexão. O persister é "async" porque *aceita* storage assíncrono, não porque exige: as tipagens são `MaybePromise`, e o adaptador do MMKV continua síncrono.
- **Dados do usuário** (favoritos e alertas) — planejado. Stores Zustand com o middleware `persist`, usando o adaptador do módulo de storage. Aqui o armazenamento local é a fonte da verdade, e não um cache.

No cache persistido, a splash fica presa até a restauração terminar (`useIsRestoring`), senão o primeiro render sairia vazio e o conteúdo apareceria no frame seguinte. O cache é versionado com `buster`, para que mudar a forma dos dados invalide o disco em vez de restaurar um formato antigo. E o sparkline é normalizado antes de entrar no cache: o card desenha apenas a forma da linha, então guardar os 168 preços de cada moeda inflaria o cache sem proveito para a UI.

---

### Tokens de design

Parte das cores do Figma está nomeada como variável e parte é aplicada diretamente nos elementos. Para ter uma fonte única, todas foram extraídas e centralizadas no `tailwind.config`, renomeadas pelo papel semântico que cumprem no app, com o nome original do design registrado em comentário.

A paleta mantém pares de verde e vermelho em intensidades diferentes porque o design os usa em contextos distintos, chegando a combiná-los na mesma tela. Unificá-los deixaria o código mais enxuto, mas quebraria a fidelidade ao design.

### Tipografia

O design usa Montserrat como fonte principal e Circular Std em alguns elementos. A Circular Std é uma fonte comercial sem licença disponível para este projeto, então esses elementos usam Montserrat. A substituição é visualmente próxima por serem ambas geométricas sem serifa.

---

## Histórico de decisões

| Data | Decisão | Motivo |
| --- | --- | --- |
| 22/09/2026 | Versão inicial deste documento | Plano definido antes do início do desenvolvimento |
| 24/09/2026 | Persistência planejada direto no MMKV, sem a etapa com AsyncStorage | O Victory Native (Skia) já exige development build, então o Expo Go deixou de ser uma opção |
| 24/09/2026 | Abstração assíncrona de storage descartada | O MMKV é síncrono, e a abstração só existia para viabilizar a migração |
| 24/09/2026 | Acesso ao MMKV centralizado num módulo síncrono, e não num hook | Zustand e TanStack Query consomem o storage fora do React, onde hooks não podem ser chamados |
| 24/09/2026 | React Native Reorderable List escolhida para o drag-to-reorder | Mantida ativamente e roda sobre Reanimated e Gesture Handler, que já estão no projeto |
| 25/09/2026 | Cache do Query persistido inteiro na abertura, e não query a query | Restaurar no boot entrega dados já no primeiro render; o persister por query é `experimental_` e restaura sob demanda, com loading em cada tela |
| 25/09/2026 | `createAsyncStoragePersister` em vez do `createSyncStoragePersister` | O persister síncrono está deprecado, e o assíncrono aceita storage síncrono — o adaptador do MMKV entra sem mudança |
| 26/09/2026 | Só a forma do sparkline vai para o cache | O card desenha a linha, não os preços: guardar 168 valores por moeda inflaria o cache sem proveito |
| 27/09/2026 | Estados de tela resolvidos num lugar só, com `isPaused` como sinal | `networkMode: "online"` deixa a query pausada offline: `isError && !data` nunca dispara e as telas renderizavam em branco |
| 27/09/2026 | `ErrorBoundary` de rota para crash de render, não para erro de requisição | Um boundary substitui a tela; erro de requisição precisa manter o cache visível, que é o oposto |
| 27/09/2026 | Refresh do Mercado descarta as páginas e refaz só a primeira | Atualizar N páginas seriam N requisições, o caminho mais curto para o rate limit |
| 27/09/2026 | `rate-limit` deixou de ser retentado e ganhou mensagem própria | A cota é por minuto e o backoff para em 10s: insistir não recupera nada e consome a cota seguinte |

---

## Pendências

### Limitações conhecidas do drag-to-reorder dos favoritos

Dois defeitos visuais estão presentes e não têm ajuste por configuração. Ambos são estruturais na `react-native-reorderable-list`, na 0.18.1, que é a última versão publicada.

**A imagem da moeda pisca ao reordenar.** A lib remonta as células reordenadas de propósito: o `key` da célula recebe um sufixo que muda a cada reordenação, para zerar o deslocamento das células vizinhas, que não é resetado de outra forma. O intervalo marcado vai do índice de origem ao de destino, então mover o último item de uma lista de dez para o topo remonta as dez células. Cada remontagem recria a view nativa da imagem, e sobra um frame sem logo. Tentativas que não resolveram: `transition={0}`, `cachePolicy="memory-disk"` e passar a imagem já decodificada (`Image.loadAsync`) como `source` — o custo está na recriação das views, não no carregamento.

**O autoscroll avança em degraus.** Não é um scroll contínuo: um temporizador dispara `scrollTo(offset + increment, animated: true)` a cada `autoscrollDelay` ms, e cada chamada inicia uma animação nativa que a chamada seguinte interrompe. Não existe valor bom para os props — intervalo curto aborta a animação a cada frame, intervalo longo aumenta o salto. Os próprios padrões da lib mostram a briga: `delay: 10`/`increment: 4` no Android Paper contra `delay: 50`/`increment: 80` no Fabric.

### Por que a lib foi mantida

A aba de favoritos precisa continuar virtualizada, e a lib atual é uma `FlatList` por dentro — o requisito já está atendido. As alternativas avaliadas não atendem:

| Lib | Virtualizada | Veredito |
| --- | --- | --- |
| `react-native-sortables` | Não | Melhor arrasto (chave por item, posição por `useAnimatedStyle`, sem remontagem), mas renderiza todos os itens |
| `react-native-draggable-flatlist` | Sim | Último publish em maio/2025, anterior ao Reanimated 4 |
| `react-native-draglist` | Sim | Sem Reanimated; o próprio README declara que não anima com a mesma suavidade |
| `react-native-reanimated-dnd` | Não | Usa um hash dos dados como `key` do componente inteiro: toda reordenação remonta a lista completa |

Não existe biblioteca de reorder para FlashList. A v2 recicla views, e uma camada de arrasto exige identidade estável de célula — que é exatamente o que a reciclagem não oferece.

### Caminho se houver tempo

Implementar o arrasto à mão sobre a FlashList, com Reanimated e Gesture Handler. Resolve os dois defeitos e preserva a virtualização, ao custo de tratar a reciclagem de views. Não é prioridade frente ao restante do escopo.

---

## Links

- [Design no Figma](https://figma.com/design/rMI8ter2CP02dHBbpTU20J)
- [Documentação da API CoinGecko](https://www.coingecko.com/en/api/documentation)