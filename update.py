"""Gera o catálogo do site a partir dos Markdown em tablatura/."""

from __future__ import annotations

import json
import re
import sys
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parent
TABLATURAS = ROOT / "tablatura"
SAIDA = ROOT / "dados" / "catalogo-tablatura.js"
EXTENSOES_IMAGEM = (".webp", ".png", ".jpg", ".jpeg")
PADRAO_BLOCO = re.compile(
    r"```(?:harmonica|harmonicac|harmonicag|harmonicaa)\s*\r?\n(.*?)\r?\n```",
    re.IGNORECASE | re.DOTALL,
)
PADRAO_NOTA = re.compile(r"[+-]?(?:10|[1-9])\b")


def arquivos_markdown() -> list[Path]:
    arquivos = (caminho for caminho in TABLATURAS.rglob("*") if caminho.is_file() and caminho.suffix.lower() == ".md")
    return sorted(arquivos, key=lambda caminho: caminho.relative_to(TABLATURAS).as_posix().casefold())


def metadados_e_conteudo(texto: str) -> tuple[dict[str, str], str]:
    origem = texto.removeprefix("\ufeff")
    comentario = re.match(r"^<!--\s*bora-de-gaita\s*\r?\n(.*?)\r?\n-->\s*\r?\n?", origem, re.IGNORECASE | re.DOTALL)
    frente = re.match(r"^---\r?\n(.*?)\r?\n---\s*\r?\n?", origem, re.DOTALL)
    inicio = comentario or frente
    metadados: dict[str, str] = {}
    if inicio:
        for linha in inicio.group(1).splitlines():
            if not linha.strip():
                continue
            par = re.match(r"^([\w-]+):\s*(.*)$", linha, re.UNICODE)
            if not par or par.group(1) in metadados:
                raise ValueError(f"metadado inválido ou repetido: {linha}")
            valor = par.group(2).strip()
            if len(valor) >= 2 and valor[0] == valor[-1] and valor[0] in "\"'":
                valor = valor[1:-1]
            metadados[par.group(1)] = valor
    return metadados, (origem[inicio.end():] if inicio else origem).strip()


def ler_publicacao(caminho: Path) -> dict[str, object]:
    relativo = caminho.relative_to(ROOT).as_posix()
    metadados, corpo = metadados_e_conteudo(caminho.read_text(encoding="utf-8"))
    titulo_match = re.search(r"^#\s+(.+)$", corpo, re.MULTILINE)
    titulo = titulo_match.group(1).strip() if titulo_match else metadados.get("titulo")
    id_publicacao = caminho.relative_to(TABLATURAS).with_suffix("").as_posix().replace("/", "-").lower()
    if not titulo:
        raise ValueError(f"{relativo}: inclua um título iniciado por #.")
    if not re.fullmatch(r"[a-z0-9_-]+", id_publicacao):
        raise ValueError(f"{relativo}: use apenas letras sem acento, números e hífens no nome do arquivo.")
    if metadados.get("tipo") and metadados["tipo"] != "tablatura":
        raise ValueError(f"{relativo}: o tipo aceito nesta pasta é tablatura.")

    sequencia: list[dict[str, int]] = []
    for bloco in PADRAO_BLOCO.finditer(corpo):
        for linha in bloco.group(1).splitlines():
            linha_limpa = linha.replace("\u200b", "").replace("\ufeff", "")
            notas = list(PADRAO_NOTA.finditer(linha_limpa))
            if not notas or PADRAO_NOTA.sub("", linha_limpa).strip():
                continue
            for indice, nota in enumerate(notas):
                fim = nota.end()
                espacos = notas[indice + 1].start() - fim if indice + 1 < len(notas) else len(linha_limpa) - fim
                sequencia.append({"furo": int(nota.group()), "duracao": max(1, espacos)})
    if not sequencia:
        raise ValueError(f"{relativo}: adicione uma sequência de furos em um bloco harmonicac.")

    imagem = metadados.get("imagem")
    if not imagem:
        base = caminho.with_suffix("")
        imagem = next((Path(f"{base}{ext}").name for ext in EXTENSOES_IMAGEM if Path(f"{base}{ext}").is_file()), None)
    furos = [evento["furo"] for evento in sequencia]
    return {
        "id": id_publicacao,
        "titulo": titulo,
        "artista": metadados.get("artista") or "Bora de Gaita",
        "estilo": metadados.get("estilo") or "Tablatura",
        "nivel": metadados.get("nivel") or "Não classificada",
        "tom": metadados.get("tom") or None,
        "gaita": metadados.get("gaita") or "C",
        "imagem": imagem,
        "caminho": relativo,
        "conteudo": corpo,
        "sequencia": sequencia,
        "nota": " ".join(str(furo) for furo in furos),
    }


def gerar_catalogo() -> int:
    publicacoes = []
    ids: set[str] = set()
    for caminho in arquivos_markdown():
        publicacao = ler_publicacao(caminho)
        identificador = str(publicacao["id"])
        if identificador in ids:
            raise ValueError(f"Identificador de publicação repetido: {identificador}")
        ids.add(identificador)
        publicacoes.append(publicacao)

    dados = json.dumps(publicacoes, ensure_ascii=False, separators=(",", ":"))
    dados = dados.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(f'"use strict";\nwindow.indiceTablatura = {dados};\n', encoding="utf-8")
    print(f"Catálogo de tablaturas atualizado: {len(publicacoes)} publicação(ões).", flush=True)
    return len(publicacoes)


def assinatura_arquivos() -> tuple[tuple[str, int, int], ...]:
    arquivos = [*arquivos_markdown()]
    arquivos.extend(caminho for caminho in TABLATURAS.rglob("*") if caminho.is_file() and caminho.suffix.lower() in EXTENSOES_IMAGEM)
    return tuple(sorted(
        ((caminho.relative_to(TABLATURAS).as_posix(), caminho.stat().st_size, caminho.stat().st_mtime_ns) for caminho in arquivos),
        key=lambda item: item[0].casefold(),
    ))


def observar_alteracoes() -> None:
    assinatura = assinatura_arquivos()
    print(f"Observando Markdown e imagens em {TABLATURAS.relative_to(ROOT).as_posix()}.", flush=True)
    while True:
        time.sleep(1)
        nova_assinatura = assinatura_arquivos()
        if nova_assinatura == assinatura:
            continue
        assinatura = nova_assinatura
        try:
            gerar_catalogo()
        except (OSError, UnicodeError, ValueError) as erro:
            print(f"Não foi possível atualizar o catálogo: {erro}", file=sys.stderr, flush=True)


def main() -> None:
    try:
        gerar_catalogo()
        if "--watch" in sys.argv[1:]:
            observar_alteracoes()
    except (OSError, UnicodeError, ValueError) as erro:
        print(f"Erro ao gerar o catálogo: {erro}", file=sys.stderr)
        raise SystemExit(1) from erro


if __name__ == "__main__":
    main()
