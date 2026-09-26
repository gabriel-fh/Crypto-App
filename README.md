# Crypto App - Teste Técnico React Native

App mobile de acompanhamento de criptomoedas, construído com React Native e Expo, consumindo a API pública da CoinGecko.

Desafio técnico do Grupo Goold para a vaga de Desenvolvedor React Native Pleno.

> **Obs:** Este documento começou como plano de arquitetura, escrito antes do desenvolvimento, e é atualizado conforme o projeto avança. As mudanças de rumo ficam registradas no [Histórico de decisões](#histórico-de-decisões).

---

## Como rodar

O app **não roda no Expo Go** e precisa de um development build. O gráfico da tela de detalhes usa Victory Native, que depende do Skia, e o código nativo do Skia não vem incluído no Expo Go. O MMKV, previsto para a persistência, também vai exigir development build.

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

A coluna **Status** indica o que já está integrado ao código e o que está apenas instalado, aguardando a funcionalidade correspondente.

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
| Verificação de rede | NetInfo | Planejado | Observar o estado de rede e retomar as requisições na reconexão |
| Estado local | Zustand | Planejado | Store pequena para favoritos e alertas, com leitura seletiva para evitar re-render em listas |
| Persistência | MMKV | Planejado | Leitura síncrona e rápida. Ver [Persistência](#persistência) |
| Cache offline | TanStack Query Persist Client | Planejado | Gravar o cache do TanStack Query no MMKV e restaurá-lo ao abrir o app |
| Reordenação | React Native Reorderable List | Planejado | Drag-to-reorder dos favoritos, sobre Reanimated e Gesture Handler |
| Bottom sheet | @gorhom/bottom-sheet | Planejado | Modal de seleção para comparação

---

## Arquitetura

### Estratégia de dados: cache-first com fallback offline

A estratégia escolhida é cache-first com fallback offline, e não offline-first. Pois a API da CoinGecko é somente leitura: sem mutation remota, não existe fila de sincronização ou conflitos a resolver, o que é justamente o que o offline-first se propõe a resolver. Adotar esse modelo aqui seria complexidade sem contrapartida.

As respostas ficarão persistidas localmente: a UI vai hidratar a partir do cache e revalidar em background. Sem conexão, o app seguirá navegável com os dados já cacheados, garantindo a usabilidade no modo offline. O estado de rede será observado para retomar as requisições na reconexão.

Favoritos e alertas não vão passar pela camada de cache. São estado local do usuário, sem contraparte no servidor, e ficarão em stores próprias.

### Persistência

> Ainda não implementada. Esta seção descreve o plano atual.

O plano inicial era começar com AsyncStorage, para o app rodar no Expo Go, e migrar para o MMKV depois. Esse plano mudou: o gráfico de detalhes passou a usar Victory Native, que depende do Skia, e o projeto já exige development build. Sem o Expo Go como restrição, deixou de haver motivo para adiar o MMKV. A persistência vai usar MMKV direto, e o AsyncStorage não chegou a ser adotado.

O MMKV é síncrono. Com ele, as stores de favoritos e alertas poderão ser reidratadas antes do primeiro render, sem mostrar um estado vazio enquanto os dados são lidos do disco. Por isso a abstração assíncrona prevista no plano inicial foi descartada: ela só existia para viabilizar a troca de AsyncStorage para MMKV.

O acesso ao MMKV continuará centralizado, agora num módulo síncrono e fino em `src/service/storage/`, que será o único ponto do app a falar com o MMKV. Ele vai concentrar a instância, as chaves tipadas e os adaptadores usados pelo Zustand e pelo TanStack Query. A centralização fica num módulo, e não num hook, porque esses consumidores são criados fora do React e não podem chamar hooks. Os componentes não vão acessar o storage diretamente: vão usar as stores, e são elas que cuidam da persistência.

O armazenamento local será usado em dois contextos, com responsabilidades separadas:

- **Cache da API**: o cache do TanStack Query será gravado inteiro no MMKV pelo `PersistQueryClientProvider`, com o `createAsyncStoragePersister`, e restaurado na abertura do app, mantendo-o navegável sem conexão. O persister é "async" porque *aceita* storage assíncrono, não porque exige: as tipagens são `MaybePromise`, e o adaptador do MMKV continua síncrono.
- **Dados do usuário** (favoritos e alertas): stores Zustand com o middleware `persist`, usando o adaptador do módulo de storage. Aqui o armazenamento local é a fonte da verdade, e não um cache.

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

---

## Links

- [Design no Figma](https://figma.com/design/rMI8ter2CP02dHBbpTU20J)
- [Documentação da API CoinGecko](https://www.coingecko.com/en/api/documentation)