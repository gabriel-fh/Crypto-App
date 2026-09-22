# Crypto App - Teste Técnico React Native

App mobile de acompanhamento de criptomoedas, construído com React Native e Expo, consumindo a API pública da CoinGecko.

Desafio técnico do Grupo Goold para a vaga de Desenvolvedor React Native Pleno.

> **Obs:** Esta é a versão inicial, escrita antes do desenvolvimento começar. Registra o plano de arquitetura e a stack pretendida. Estando sujeito a mudança conforme o projeto avança. As mudanças de rumo ficam registradas no [Histórico de decisões](#histórico-de-decisões).

---

## Stack pretendida

| Camada | Escolha | Motivo |
| --- | --- | --- |
| Framework | Expo (React Native) | Requisito do teste |
| Linguagem | TypeScript | Tipagem das respostas da API e segurança em refatoração |
| Navegação | Expo Router | Rotas por arquivo, rotas dinâmicas e modais com pouca configuração |
| Estilo | NativeWind | Iteração rápida sobre o design, com tokens centralizados |
| Conexão com a API | Axios | Cliente HTTP com suporte a interceptors e cancelamento de requisições |
| Dados remotos | TanStack Query | Cache, paginação infinita e estado de rede numa camada só |
| Verificação de rede | NetInfo | Observa o estado de rede e retoma requisições na reconexão |
| Estado local | Zustand | Store pequena para favoritos e alertas, com leitura seletiva para evitar re-render em listas |
| Persistência | AsyncStorage, com migração planejada para MMKV | Ver abaixo |
| Listas | FlashList | Performance em listas longas com paginação infinita |

---

## Arquitetura

### Estratégia de dados: cache-first com fallback offline

A estratégia escolhida é cache-first com fallback offline, e não offline-first. Pois a API da CoinGecko é somente leitura: sem mutation remota, não existe fila de sincronização ou conflitos a resolver, o que é justamente o que o offline-first se propõe a resolver. Adotar esse modelo aqui seria complexidade sem contrapartida.

As respostas ficarão persistidas localmente, a UI hidrata a partir do cache e revalida em background. Sem conexão, o app segue navegável com os dados já cacheados garantindo a usabilidade no modo off-line. O estado de rede é observado e retoma as requisições na reconexão.

Favoritos e alertas não passam pela camada de cache. São estado local do usuário, sem contraparte no servidor, e ficam em stores próprias.

### Persistência

O MMKV é a escolha ideal devido sua velocidade, eficiência e segurança, o que o torna a melhor opção para armazenamento local de dados, além de ter se tornado o padrão moderno de persistência em aplicações React Native. Porém ele exige development build e não roda no Expo Go. Para não bloquear o início, o projeto vai começar com AsyncStorage por trás de uma abstração própria com interface assíncrona. A migração troca apenas a implementação, sem tocar nos pontos de consumo.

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

---

## Links

- [Design no Figma](https://figma.com/design/rMI8ter2CP02dHBbpTU20J)
- [Documentação da API CoinGecko](https://www.coingecko.com/en/api/documentation)