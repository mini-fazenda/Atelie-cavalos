# Ateliê de Cavalos
Editor separado de montarias da Vila da Colheita. Nenhuma imagem de referência foi enviada.
- index.html: editor de corpo, crina, topete e cauda por quatro poses, X/Y, escala, profundidade, arrasto e espelhamento de preview.
- menu.html: menu real embutido via iframe, preview no editor.
- catalog.json: contrato v1 com poses e textos do menu. O jogo processa saldo e ações; o iframe não tem acesso à economia.
## Publicação
Após revisar e mesclar a branch, configure Settings → Pages → Deploy from a branch → main / root. Abra https://mini-fazenda.github.io/Atelie-cavalos/. Envie os próprios PNG/GIF/WebP transparentes. Use Publicar online (GitHub) com token fine-grained Contents read/write limitado a este repositório. O token fica apenas em memória e é descartado no fim. O editor envia assets com nomes SHA-256 e catálogo em um commit na main, sem alterar o código do jogo. A publicação Pages pode ter atraso. Use Exportar projeto como backup local.
## Contrato
Cada camada tem src, x, y, w, z. Área de referência 360×440, pés em (180,390). Poses idleFront, idleBack, walkFront, walkBack; camadas body, mane, forelock, tail. Valores de X/Y são centros. Z menor fica atrás. Sem arte, aparece H provisório.
A integração experimental está na branch feature/treinamento-cavalos do jogo. Não houve teste de navegador ou publicação Pages nesta sessão.

Rascunhos: IndexedDB local, sem token. Em testes, configure Pages para publicar da branch feature/treinamento-cavalos e selecione a mesma branch no editor. Para produção, mescle o código e selecione main. O editor verifica a versão antes de gravar e nunca força a atualização do ref.

## Personalização v3
Modelos de crina/topete/cauda por ID e quatro poses; animação vertical independente por camada/pose (0–20 px, 0,5–8 Hz). Paleta por camada usa filtro CSS para manter GIFs animados. O jogador só altera após o nível 3; o jogo precisa aceitar mf-haras-customize e persistir a aparência. A edição administrativa segue livre. Catálogo v1 compatível com os assets anteriores.

## v4
Crina, topete e cauda compartilham o arquivo de cada direção; o layout permanece por pose. Catálogos antigos são normalizados (prioridade ao arquivo parado se houver divergência). Corpo: original e quatro recolorações (rosa, branco, preto e amarelo) por matriz de cor que preserva branco neutro. Uma paleta para as três peças de cabelo. Animação vertical por pose e camada via Web Animations API, sem reiniciar ao redesenhar. Ajustar amplitude/velocidade ativa a animação.

## v4.9 — publicação incremental
O editor carrega o catálogo main pela API pública do GitHub; imagens do editor usam os arquivos da main diretamente. Após publicar, o projeto e a base publicada ficam no IndexedDB. A publicação lê o catálogo mais recente, mescla por pose/camada/modelo e preserva entradas ausentes do rascunho; conflitos de edição simultânea interrompem a publicação, sem sobrescrever. Arquivos/modelos já publicados são protegidos contra remoção no editor; podem ser atualizados ou complementados por novos modelos. Catálogo e assets existentes não são alterados nesta atualização.

## Raças (v5.0)

O corpo original permanece em `poses`. Raças adicionais são armazenadas em `breeds` (`id`, `name`, `poses`), cada uma com quatro corpos e geometria própria. O editor permite criar ou duplicar, renomear e excluir rascunhos; raças publicadas são protegidas contra exclusão para preservar saves. Envie as quatro poses antes de publicar. O jogador escolhe `breedId` após o treinamento. Cores e peças de cabelo continuam independentes. Projetos antigos e Haras sem `breedId` usam o original. A publicação incremental inclui os assets das raças e mescla por ID.

## Acessórios (v5.2)

Na aba Personalização, crie um modelo de Acessório; em Corpo e partes, envie a frente e as costas. Parado e andando compartilham o arquivo da direção, mas posição, escala, camada e movimento são ajustáveis por pose. A publicação exige as duas direções e preserva modelos anteriores. No jogo, cada acessório custa 500 moedas uma única vez; um modelo equipado por vez, com opção de retirar. O menu usa cartões com miniaturas.
