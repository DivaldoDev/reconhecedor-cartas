<h1 align="center">Reconhecedor de cartas</h1>

<p align="center"><strong>O que uma carta de baralho me ensinou sobre dados de treino.</strong></p>

<p align="center">
  <img src="naipe/Copas/ace_of_hearts_0038.jpg" width="20%" alt="Ás de copas">
  &nbsp;
  <img src="naipe/Espadas/ace_of_spades_0103.jpg" width="20%" alt="Ás de espadas">
  &nbsp;
  <img src="naipe/Ouros/ace_of_diamonds_0086.jpg" width="20%" alt="Ás de ouros">
  &nbsp;
  <img src="naipe/Paus/ace_of_clubs_0009.jpg" width="20%" alt="Ás de paus">
</p>

<p align="center"><em>Quatro amostras das imagens de treino.</em></p>

<p align="center">
  <a href="https://divaldodev.github.io/reconhecedor-cartas/"><img src="docs/video/reconhecedor-cartas.gif" width="360" alt="Demonstração: a página reconhece copas e espadas pela webcam e avisa quando não identifica a carta"></a>
</p>

<p align="center"><a href="https://divaldodev.github.io/reconhecedor-cartas/"><strong>▶ Testar a demo no navegador</strong></a></p>

<p align="center">
  <a href="#como-testar">Como testar</a> &nbsp;·&nbsp;
  <a href="#como-funciona">Como funciona</a> &nbsp;·&nbsp;
  <a href="#o-que-a-webcam-me-ensinou">O que a webcam me ensinou</a>
</p>

## Uma carta na frente da câmera

Quem já jogou baralho reconhece uma carta de copas sem pensar. Mas como você explicaria isso a um computador?

Dá para começar com uma regra. Se for vermelho e tiver duas curvas em cima, é copas. Aí a carta aparece inclinada, a luz muda ou surge um rei cheio de detalhes vermelhos. Cada exceção pede outra regra.

Eu queria praticar o que estava aprendendo na pós em Engenharia de IA Aplicada com um problema que desse para levar do começo ao fim. Escolhi **mostrar uma carta para a webcam e descobrir o naipe**. A página exibe a previsão e a confiança do modelo em tempo real.

## Como funciona

No livro *Competente o Suficiente*, Fabio Akita conta como tentou localizar balões de fala em mangás com filtros escritos à mão. Depois de 551 linhas, o código ainda confundia balões com rostos. A saída foi usar um modelo treinado com cerca de 11 mil imagens. Resolvi experimentar a mesma mudança de abordagem com o baralho. [Akita][livro]

1. **Preparei os exemplos.** O dataset do Kaggle tem mais de 7 mil imagens de treino em 53 classes, contando o coringa. Para começar, usei Python para reunir 150 imagens de cada naipe. Depois separei as imagens por valor para testar também essa classificação. [Dataset do Kaggle][dataset]
2. **Treinei no Teachable Machine.** A ferramenta usa transferência de aprendizado. Ela reaproveita uma rede que já aprendeu a reconhecer formas, bordas e texturas e treina a classificação dos naipes com os meus exemplos. [Teachable Machine][teachable-machine]
3. **Levei o modelo à webcam.** A página carrega o modelo com TensorFlow.js, suaviza a previsão com a média de até oito quadros e mostra “Carta não identificada” abaixo do limite de confiança, que começa em 70%. O reconhecimento roda no navegador.

## O que a webcam me ensinou

Na primeira vez que mostrei cartas de verdade, o modelo acertou algumas e errou outras. No Kaggle, as cartas aparecem recortadas e ocupam quase toda a imagem. Na minha webcam havia mão, sombra, parede e uma carta que nunca ficava parada. O modelo tinha estudado para uma prova e recebeu outra.

- **O verso também ensina.** Com apenas quatro classes, o modelo sempre escolhia um naipe, mesmo diante de uma mesa vazia. Criei a classe `Fundo` para essas cenas e incluí fotos de cartas viradas para baixo. O verso mantém o formato da carta e tira de cena o símbolo que o modelo precisa reconhecer.
- **O equilíbrio importa.** Quando reforcei Espadas com muitas imagens, aprendi a desconfiar do volume por si só. Uma classe muito maior que as outras pode virar o palpite favorito na dúvida.
- **O teste começa com cartas novas.** Acertar uma imagem que estava no treino diz pouco sobre o que acontece diante da webcam. Para avaliar o modelo, vale usar cartas que ficaram de fora e variar a luz, o ângulo e o fundo.

Uma previsão de 95% ainda pode estar errada. Em um experimento com modelos de decisão, Akita registrou 71 palpites acima de 90% de confiança, dos quais 48 estavam errados. Na webcam, o percentual me ajuda a ler a saída do modelo. O que me diz se ele aprendeu são os testes com exemplos novos. [Akita][livro]

Treinar o primeiro modelo foi a parte rápida. Aprendi mais quando mostrei uma carta à webcam, vi o modelo errar e precisei descobrir o motivo. Nos meus testes de reconhecimento de valor, o modelo acertou todos os exemplos apenas para **2, 5, 6 e 8**.

Fiz o projeto para praticar IA aplicada e percorrer o processo inteiro, da preparação dos dados ao teste com a webcam. Decidi encerrar o refinamento quando o progresso que eu esperava de novas rodadas de coleta, treino e teste já não compensava o tempo que eu passaria repetindo essas tarefas.

## Como testar

### Prepare o modelo

1. Use as [imagens de `naipe/`](naipe/) que já estão no repositório. Se quiser refazer a amostra, baixe o dataset do Kaggle, extraia em `cards/` e execute o script abaixo na raiz do projeto. [Dataset do Kaggle][dataset]

   ```bash
   python3 preparar_dataset.py --origem ./cards --modo naipe --por-classe 150
   ```

   As imagens serão copiadas para `dataset_tm/naipe/`.

2. No Teachable Machine, crie um projeto de imagem com as classes `Copas`, `Espadas`, `Ouros`, `Paus` e `Fundo`. Envie as amostras dos quatro naipes e acrescente fotos da sua webcam, incluindo cenas sem carta e cartas viradas para baixo na classe `Fundo`. [Teachable Machine][teachable-machine]
3. Treine e selecione **Export Model → Tensorflow.js**. Copie o link do modelo publicado ou baixe os arquivos `model.json`, `weights.bin` e `metadata.json`.

### Abra a página

Na raiz do projeto, inicie o servidor local.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8000` no navegador. O modelo da pasta `model/` é carregado automaticamente. Para testar outro modelo, use o link ou os três arquivos. Clique em **Ligar a webcam** e centralize uma carta na moldura. As imagens da webcam são processadas no próprio navegador.

| No repositório | Para que serve |
| --- | --- |
| [`index.html`](index.html) | Interface de reconhecimento em HTML, CSS e JavaScript |
| [`preparar_dataset.py`](preparar_dataset.py) | Organiza as imagens por naipe, valor ou carta completa |
| [`naipe/`](naipe/) | 150 imagens por naipe, prontas para o treino |
| [`valor/`](valor/) | 100 imagens por valor, separadas para os experimentos de reconhecimento de valor |

## Referências

- **Divaldo Verçosa.** *Entre copas e ouros: um primeiro passo na aprendizagem em inteligência artificial aplicada*. Artigo sobre este projeto. [Medium](https://medium.com/@vercosaa.divaldo/entre-copas-e-ouros-um-primeiro-passo-na-aprendizagem-em-intelig%C3%AAncia-artificial-aplicada-7da6f03f035f)
- **Fabio Akita.** *Competente o Suficiente: um ano colocando a inteligência artificial à prova, sem medo e sem propaganda*. Edição preliminar de 2026, capítulos 5, 8 e 13. [Página oficial][livro]
- **GPIOSENKA.** *Cards Image Dataset-Classification*. O conjunto foi publicado sob CC0 1.0. Segundo o autor, as imagens vieram de buscas na internet e podem conter ilustrações e marcas de terceiros. [Kaggle][dataset] · [Licença CC0 1.0][cc0]
- **Google.** Ferramenta usada para treinar e exportar o modelo. [Teachable Machine][teachable-machine]

[livro]: https://ailair.akitaonrails.com/pt-br/book/
[dataset]: https://www.kaggle.com/datasets/gpiosenka/cards-image-datasetclassification
[cc0]: https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br
[teachable-machine]: https://teachablemachine.withgoogle.com/
