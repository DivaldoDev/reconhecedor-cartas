"""
Prepara o conjunto de dados "Cards Image Dataset-Classification", do Kaggle, para o Teachable Machine.

O conjunto de dados tem a seguinte estrutura:
    cards/
      train/ace of clubs/*.jpg, ..., joker/*.jpg   (53 pastas)
      valid/...
      test/...

Este script copia uma amostra das imagens para pastas prontas para envio.
Escolha um dos três modos:

  naipe    -> 4 classes (Espadas, Copas, Ouros e Paus). Comece por aqui.
  valor    -> 13 classes ("As", "2", "3", ..., "Valete", "Dama" e "Rei").
  completo -> 52 ou 53 classes (uma para cada carta).

Uso:
  python preparar_dataset.py --origem ./cards --modo naipe --por-classe 150
  python preparar_dataset.py --origem ./cards --modo completo --por-classe 60 --com-coringa
"""
import argparse
import random
import shutil
from pathlib import Path

VALORES = {
    "ace": "As", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6",
    "seven": "7", "eight": "8", "nine": "9", "ten": "10",
    "jack": "Valete", "queen": "Dama", "king": "Rei",
}
NAIPES = {"spades": "Espadas", "hearts": "Copas", "diamonds": "Ouros", "clubs": "Paus"}


def classe_destino(nome_pasta: str, modo: str, com_coringa: bool):
    """Converte o nome da pasta do Kaggle no nome da classe de destino ou retorna None para ignorar a pasta."""
    nome = nome_pasta.lower().strip()
    if nome == "joker":
        return "Coringa" if (com_coringa and modo == "completo") else None
    partes = nome.split(" of ")
    if len(partes) != 2 or partes[0] not in VALORES or partes[1] not in NAIPES:
        return None
    valor, naipe = VALORES[partes[0]], NAIPES[partes[1]]
    if modo == "naipe":
        return naipe
    if modo == "valor":
        return valor
    return f"{valor} de {naipe}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument(
        "--origem", required=True,
        help="pasta do conjunto de dados do Kaggle após a extração (a que contém train/)",
    )
    ap.add_argument("--destino", default="dataset_tm", help="pasta de saída (padrão: dataset_tm)")
    ap.add_argument("--modo", choices=["naipe", "valor", "completo"], default="naipe")
    ap.add_argument("--por-classe", type=int, default=150, help="número máximo de imagens por classe de destino")
    ap.add_argument("--com-coringa", action="store_true", help="inclui o coringa (apenas no modo completo)")
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()

    origem = Path(args.origem)
    treino = origem / "train" if (origem / "train").is_dir() else origem
    if not treino.is_dir():
        raise SystemExit(f"A pasta de treino não foi encontrada em {treino}")

    # Agrupa todas as imagens por classe de destino.
    grupos: dict[str, list[Path]] = {}
    for pasta in sorted(p for p in treino.iterdir() if p.is_dir()):
        destino = classe_destino(pasta.name, args.modo, args.com_coringa)
        if destino is None:
            continue
        imgs = [f for f in pasta.iterdir() if f.suffix.lower() in {".jpg", ".jpeg", ".png"}]
        grupos.setdefault(destino, []).extend(imgs)

    if not grupos:
        raise SystemExit("Nenhuma classe foi encontrada. Confira o caminho informado em --origem.")

    random.seed(args.seed)
    saida = Path(args.destino) / args.modo
    if saida.exists():
        shutil.rmtree(saida)

    for classe, imgs in sorted(grupos.items()):
        random.shuffle(imgs)
        escolhidas = imgs[: args.por_classe]
        pasta_cls = saida / classe
        pasta_cls.mkdir(parents=True, exist_ok=True)
        for i, img in enumerate(escolhidas):
            # O prefixo com o nome da carta original evita nomes repetidos ao juntar pastas.
            novo_nome = f"{img.parent.name.replace(' ', '_')}_{i:04d}{img.suffix.lower()}"
            shutil.copy2(img, pasta_cls / novo_nome)
        print(f"{classe:<22} {len(escolhidas):>4} (imagens copiadas)")

    print(f"\nPronto! Total de classes: {len(grupos)}. Pasta de saída: {saida.resolve()}")
    print(
        "No Teachable Machine, crie uma classe para cada nome listado acima. "
        "Em seguida, clique em Upload e selecione as imagens da pasta."
    )


if __name__ == "__main__":
    main()
