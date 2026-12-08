import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def _magick():
	return shutil.which("magick") or shutil.which("magick.exe")


def _pngs(_pasta):
	for _arquivo in sorted(_pasta.rglob("*")):
		if not _arquivo.is_file() or _arquivo.suffix.lower() != ".png":
			continue
		if any(_parte.startswith(".") for _parte in _arquivo.relative_to(_pasta).parts):
			continue
		yield _arquivo


def _converter(_arquivo, _magick, _tamanho, _qualidade, _simular):
	_saida = _arquivo.with_suffix(".webp")
	if _simular:
		print(f"# . - webp : {_arquivo} -> {_saida}", flush=True)
		return 0
	_descritor, _temporario = tempfile.mkstemp(prefix=f".{_saida.stem}.", suffix=".webp", dir=_saida.parent)
	os.close(_descritor)
	_temporario = Path(_temporario)
	try:
		_resultado = subprocess.run(
			[
				_magick, str(_arquivo),
				"-resize", f"{_tamanho}x{_tamanho}>",
				"-strip", "-quality", str(_qualidade),
				str(_temporario),
			],
			stdout=subprocess.PIPE, stderr=subprocess.PIPE,
			encoding="utf-8", errors="replace",
		)
		if _resultado.returncode:
			print(f"# . - error : {_arquivo} : {_resultado.stderr.strip()}", file=sys.stderr)
			return 1
		if not _temporario.is_file() or _temporario.stat().st_size == 0:
			print(f"# . - error : {_arquivo} : o WebP não foi criado", file=sys.stderr)
			return 1
		_temporario.replace(_saida)
		_arquivo.unlink()
		print(f"# . - webp : {_arquivo} -> {_saida}", flush=True)
		return 0
	except OSError as _erro:
		print(f"# . - error : {_arquivo} : {_erro}", file=sys.stderr)
		return 1
	finally:
		_temporario.unlink(missing_ok=True)


def _main():
	_parser = argparse.ArgumentParser(description="Converter PNGs para WebP e remover os originais após sucesso.")
	_parser.add_argument("--tamanho", type=int, default=256, help="limite máximo de largura e altura (padrão: 256)")
	_parser.add_argument("--qualidade", type=int, default=80, help="qualidade WebP entre 1 e 100 (padrão: 80)")
	_parser.add_argument("--dry-run", action="store_true", help="mostrar os arquivos sem converter")
	_args = _parser.parse_args()
	if _args.tamanho < 1:
		_parser.error("--tamanho precisa ser maior que zero")
	if not 1 <= _args.qualidade <= 100:
		_parser.error("--qualidade deve estar entre 1 e 100")
	_pasta = Path(__file__).resolve().parent
	_executavel_magick = _magick()
	_arquivos = list(_pngs(_pasta))
	if not _arquivos:
		print("# . - info : nenhum PNG encontrado", flush=True)
		return 0
	if not _executavel_magick:
		print("# . - error : ImageMagick (magick) não encontrado", file=sys.stderr)
		return 1
	print(f"# - : {_pasta}", flush=True)
	_erro = 0
	for _arquivo in _arquivos:
		_erro |= _converter(_arquivo, _executavel_magick, _args.tamanho, _args.qualidade, _args.dry_run)
	print("# . - end", flush=True)
	return _erro


if __name__ == "__main__":
	sys.exit(_main())
