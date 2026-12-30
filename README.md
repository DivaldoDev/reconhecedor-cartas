# Ensinei um computador a reconhecer naipes de baralho e aprendi mais sobre dados do que sobre código

Quem já jogou baralho reconhece uma carta de copas sem pensar. Mas como você explicaria isso a um computador?

Dá para tentar com regras: "se for vermelho e tiver duas curvas em cima, é copas". Funciona até a carta aparecer inclinada, a luz mudar ou surgir um rei cheio de detalhes vermelhos que não têm nada a ver com o naipe. Cada exceção pede outra regra.

Eu estou cursando uma pós em Engenharia de IA Aplicada e queria praticar com um problema pequeno, que desse para levar do começo ao fim. Escolhi este: **mostrar uma carta para a webcam e descobrir o naipe.**

## Regras ou exemplos?

No livro *Competente o Suficiente*, Fabio Akita conta uma história parecida. Ele queria localizar balões de fala em páginas de mangá e foi empilhando filtros escritos à mão, até ter 551 linhas de código que ainda confundiam balão com rosto. A saída foi trocar tudo por um modelo já treinado com cerca de 11 mil imagens [1].

O meu problema tem o mesmo formato. Em vez de descrever um naipe, eu podia mostrar centenas de exemplos e deixar o modelo encontrar o padrão.

## De onde vieram as cartas

Os exemplos vieram do Kaggle, do conjunto [Cards Image Dataset-Classification](https://www.kaggle.com/datasets/gpiosenka/cards-image-datasetclassification) [2]. São mais de 7 mil imagens de treino, em 53 classes: uma para cada carta e mais o coringa.

Só que eu não precisava de 53 respostas. Precisava de quatro. Decidi deixar o valor da carta para depois e escrevi um script em Python que reorganiza as imagens por naipe, com 150 em cada: Copas, Espadas, Ouros e Paus.

Reduzir o escopo foi a decisão que fez o projeto andar.

## Treinando sem escrever uma rede neural

Para o treino, usei o [Teachable Machine](https://teachablemachine.withgoogle.com/) [3], do Google. Você cria as classes, envia as imagens e treina no próprio navegador.

Por trás dessa simplicidade há uma técnica importante, a transferência de aprendizado. O modelo não começa do zero: ele parte de uma rede que já aprendeu a enxergar formas, bordas e texturas em muitas outras imagens. O meu treino só ensina a última parte, que é separar um naipe do outro.

Depois montei uma página web simples, que carrega o modelo, liga a webcam e mostra o naipe com o grau de confiança.

## Aí eu mostrei cartas de verdade

O modelo acertou algumas e errou outras.

Fazia sentido. No Kaggle, as cartas aparecem recortadas e ocupam quase toda a imagem. Na minha webcam há mão, sombra, parede e uma carta que nunca fica parada. O modelo tinha estudado para uma prova e recebeu outra.

A partir daí, o trabalho deixou de ser sobre código e passou a ser sobre os exemplos:

- **Uma classe para "nenhum naipe".** Com apenas quatro opções, o modelo é obrigado a escolher uma delas, mesmo sem carta nenhuma. Por isso criei a classe Fundo.
- **O verso da carta também ensina.** Virei uma carta de costas e a coloquei no Fundo. Ela tem formato de carta, mas não mostra o naipe. Assim, o modelo precisa olhar para o símbolo.
- **Mais fotos nem sempre resolvem.** Reforcei Espadas com muitas imagens e aprendi a desconfiar desse caminho: se uma classe cresce muito mais que as outras, o modelo pode passar a preferi-la na dúvida. Equilíbrio importa tanto quanto quantidade.
- **Testar com o que ele nunca viu.** Acertar uma carta que estava no treino pode ser só memória. O teste que vale é com cartas que ficaram de fora.

## Confiança não é certeza

A página mostra uma porcentagem ao lado do naipe, e é tentador ler "95%" como "está certo".

Akita traz um exemplo que me fez olhar para esse número com cuidado. Em um dos testes dele, com modelos de decisão, o menor da lista deu 71 palpites com mais de 90% de confiança, e 48 estavam errados [1]. Era outro tipo de modelo, mas o alerta serve para qualquer um: confiança é o que o modelo acha de si mesmo.

Por isso a página toma dois cuidados. Ela usa a média dos últimos oito quadros, para a resposta não ficar piscando, e admite "não tenho certeza" quando a confiança fica abaixo do limite escolhido.

## O que eu levo deste projeto

> "A ideia é só 10% do trabalho. Os outros 90% são engenharia." — Fabio Akita [1]

Treinar o primeiro modelo foi a parte rápida. O aprendizado veio depois, quando ele errou e eu precisei descobrir o motivo.

O sucesso deste projeto, para mim, foi percorrer o caminho inteiro: escolher um problema, preparar os dados, treinar, colocar em uma página que qualquer pessoa consegue abrir, ver errar e saber onde mexer. Os conceitos da pós ganharam forma quando uma carta de baralho não foi reconhecida na minha frente.

O próximo passo já está separado em uma pasta: ensinar o modelo a ler também o **valor** da carta.

Se você está começando em IA, minha sugestão é escolher um problema pequeno o bastante para terminar e real o bastante para dar errado. É no erro que a teoria começa a fazer sentido.

---

## Como usar

1. Baixe o conjunto de cartas no Kaggle, extraia em `cards/` e separe as imagens por naipe:

   ```bash
   python preparar_dataset.py --origem ./cards --modo naipe --por-classe 150
   ```

2. No Teachable Machine, crie um projeto de imagem com as classes `Copas`, `Espadas`, `Ouros`, `Paus` e `Fundo`. Envie as imagens de `dataset_tm/naipe/` e complete com fotos da sua webcam.
3. Treine e exporte em **Export Model > Tensorflow.js**.
4. Abra o `index.html` no navegador, cole o link do modelo (ou selecione os arquivos baixados) e ligue a webcam.

O reconhecimento acontece no navegador: as imagens da webcam não são enviadas a nenhum servidor.

**Tecnologias:** Python, Teachable Machine, TensorFlow.js, HTML, CSS e JavaScript.

## Fontes

1. AKITA, Fabio. *Competente o Suficiente: um ano colocando a inteligência artificial à prova, sem medo e sem propaganda*. 2026. Capítulos 5, 8 e 13. Edição preliminar, gratuita na [página oficial](https://ailair.akitaonrails.com/pt-br/book/).
2. GPIOSENKA. [*Cards Image Dataset-Classification*](https://www.kaggle.com/datasets/gpiosenka/cards-image-datasetclassification). Kaggle. Publicado sob a licença [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br). Segundo o autor, as imagens foram obtidas em buscas na internet; as ilustrações e marcas que aparecem nelas podem pertencer a terceiros.
3. GOOGLE. [*Teachable Machine*](https://teachablemachine.withgoogle.com/).
4. Pós-graduação em Engenharia de IA Aplicada, em andamento.

O assistente de IA Claude ajudou na revisão do código e na redação deste texto.
