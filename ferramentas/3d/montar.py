"""Junta os quadros em vídeo, capa e miniatura.

python ferramentas/3d/montar.py <quadros> [ids...], na raiz do projeto.
src/demo/demonstracoes.ts diz se a ida é a fase de força e quais exercícios são sustentados.
"""
import math
import os
import re
import subprocess
import sys
from functools import lru_cache

import imageio_ffmpeg
from PIL import Image, ImageChops, ImageFilter

FORCA, CONTROLE, PAUSA, FPS = 1.1, 2.0, 0.35, 30  # iguais aos de src/components/Demonstracao.tsx
FUNDO = (0x1C, 0x12, 0x26)
SAIDA = 'assets/demos'


def posicao(s, ida, volta):
    """Onde o movimento está no segundo s, de 0 a 1."""
    suave = lambda x: 0.5 - math.cos(math.pi * min(1, max(0, x))) / 2
    if s < ida + PAUSA:
        return suave(s / ida)
    return 1 - suave((s - ida - PAUSA) / volta)


@lru_cache
def borda(tamanho):
    """Máscara que vai a zero nos últimos 14% de cada lado e embaixo."""
    w, h = tamanho
    rampa = lambda d, total: int(255 * (0.5 - math.cos(math.pi * min(1, d / (total * 0.14))) / 2))
    colunas = Image.new('L', (w, 1))
    colunas.putdata([rampa(min(x, w - 1 - x), w) for x in range(w)])
    linhas = Image.new('L', (1, h))
    linhas.putdata([rampa(h - 1 - y, h) for y in range(h)])
    return ImageChops.multiply(colunas.resize((w, h)), linhas.resize((w, h)))


def abrir(caminho):
    im = Image.open(caminho).convert('RGBA')
    alfa = im.getchannel('A')
    # O chão é translúcido: some nas bordas do quadro sem apagar a pessoa nem o aparelho.
    chao = ImageChops.multiply(alfa, borda(im.size))
    # O contorno, de um pixel, fica junto com o corpo: sem isso ele sai serrilhado perto da borda.
    solido = alfa.point(lambda v: 255 if v > 246 else 0).filter(ImageFilter.MaxFilter(3))
    im.putalpha(Image.composite(alfa, chao, solido))
    fundo = Image.new('RGBA', im.size, FUNDO + (255,))
    return Image.alpha_composite(fundo, im).convert('RGB'), alfa


def montar(nome, pasta, ida_com_forca, parado, saida=SAIDA):
    arquivos = sorted(os.path.join(pasta, nome, f) for f in os.listdir(os.path.join(pasta, nome)))
    if not parado:
        assert len(arquivos) == 48, (nome, len(arquivos))
    quadros = [abrir(f) for f in arquivos]
    quadros[0][0].save(os.path.join(saida, nome + '.webp'), quality=80, method=6)

    # Miniatura quadrada em volta da pose final, sem contar o chão.
    im, alfa = quadros[-1]
    a, b, c, d = alfa.point(lambda v: 255 if v > 246 else 0).getbbox()
    lado = int(max(c - a, d - b) * 1.08)
    x, y = (a + c - lado) // 2, (b + d - lado) // 2
    mini = Image.new('RGB', (lado, lado), FUNDO)
    mini.paste(im, (-x, -y))
    mini.resize((228, 228), Image.LANCZOS).save(os.path.join(saida, nome + '_mini.webp'), quality=78, method=6)
    if parado:
        return

    ida, volta = (FORCA, CONTROLE) if ida_com_forca else (CONTROLE, FORCA)
    total = round((FORCA + CONTROLE + 2 * PAUSA) * FPS)
    w, h = im.size
    p = subprocess.Popen([
        imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
        '-c:v', 'libx264',
        # Só quadros simples, com uma referência: qualquer decodificador de celular dá conta.
        '-profile:v', 'baseline', '-refs', '1', '-preset', 'veryslow', '-crf', '23', '-g', '57',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        '-movflags', '+faststart', '-an', os.path.join(saida, nome + '.mp4'),
    ], stdin=subprocess.PIPE)
    for k in range(total):
        i = round(posicao(k / FPS, ida, volta) * (len(quadros) - 1))
        p.stdin.write(quadros[i][0].tobytes())
    p.stdin.close()
    assert p.wait() == 0, nome


if __name__ == '__main__':
    pasta, *ids = sys.argv[1:]
    with open('src/demo/demonstracoes.ts', encoding='utf8') as f:
        dados = {n: (ida == 'true', bool(iso)) for n, ida, iso in
                 re.findall(r'^  (\w+): \{\n    idaComForca: (true|false),\n(    isometrico: true,\n)?', f.read(), re.M)}
    os.makedirs(SAIDA, exist_ok=True)
    for nome in ids or list(dados):
        montar(nome, pasta, *dados[nome])
