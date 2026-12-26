"""Escreve src/demo/midia.ts a partir dos arquivos de assets/demos. Rode na raiz do projeto."""
import os

PASTA = 'assets/demos'
ids = sorted(f[:-5] for f in os.listdir(PASTA) if f.endswith('.webp') and not f.endswith('_mini.webp'))
linhas = []
for i in ids:
    linhas += [f'  {i}: {{', f"    capa: require('../../{PASTA}/{i}.webp'),", f"    mini: require('../../{PASTA}/{i}_mini.webp'),"]
    if os.path.exists(f'{PASTA}/{i}.mp4'):
        linhas.append(f"    video: require('../../{PASTA}/{i}.mp4'),")
    linhas.append('  },')
with open('src/demo/midia.ts', 'w', encoding='utf8', newline='\n') as f:
    f.write('''// Gerado por ferramentas/3d/midia.py. Não edite à mão.

export interface Midia {
  capa: number;
  mini: number;
  /** Ausente nos exercícios sustentados, que só têm a imagem. */
  video?: number;
}

export const MIDIA: Record<string, Midia> = {
''' + '\n'.join(linhas) + '\n};\n')
print(len(ids), 'exercícios')
