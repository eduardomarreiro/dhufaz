import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PASTA_MURAL = resolve('public/mural');
const PASTA_SAIDA = join(PASTA_MURAL, 'otimizadas');
const LARGURAS = [480, 640, 960];

const SCRIPT_PYTHON = `
import os
import sys
from PIL import Image, ImageOps

pasta_mural = sys.argv[1]
pasta_saida = sys.argv[2]
larguras = [int(x) for x in sys.argv[3].split(',')]

os.makedirs(pasta_saida, exist_ok=True)
extensoes = ('.jpg', '.jpeg', '.png')

arquivos = sorted(
    nome for nome in os.listdir(pasta_mural)
    if os.path.isfile(os.path.join(pasta_mural, nome))
    and os.path.splitext(nome)[1].lower() in extensoes
)

total_orig = 0
total_avif = {w: 0 for w in larguras}
total_webp = {w: 0 for w in larguras}

for nome in arquivos:
    caminho = os.path.join(pasta_mural, nome)
    base, _ = os.path.splitext(nome)
    tam_orig = os.path.getsize(caminho)
    total_orig += tam_orig

    with Image.open(caminho) as img:
        img = ImageOps.exif_transpose(img).convert('RGB')
        orig_w, orig_h = img.size

        resumos = []
        for w in larguras:
            alvo_w = min(w, orig_w)
            if alvo_w == orig_w:
                redim = img
            else:
                alvo_h = max(1, round(orig_h * (alvo_w / orig_w)))
                redim = img.resize((alvo_w, alvo_h), Image.Resampling.LANCZOS)

            destino_avif = os.path.join(pasta_saida, f'{base}-{w}w.avif')
            redim.save(destino_avif, format='AVIF', quality=58, speed=4)
            tam_avif = os.path.getsize(destino_avif)
            total_avif[w] += tam_avif

            destino_webp = os.path.join(pasta_saida, f'{base}-{w}w.webp')
            redim.save(destino_webp, format='WEBP', quality=76, method=6)
            tam_webp = os.path.getsize(destino_webp)
            total_webp[w] += tam_webp

            resumos.append(f'{w}w: {tam_avif/1024:.1f}KB avif / {tam_webp/1024:.1f}KB webp')

        print(f'{nome} ({orig_w}x{orig_h}, {tam_orig/1024:.1f}KB) -> ' + ' | '.join(resumos))

print()
print(f'Total ({len(arquivos)} fotos) original: {total_orig/1024:.1f}KB')
for w in larguras:
    print(f'  {w}w total: {total_avif[w]/1024:.1f}KB AVIF ({(1 - total_avif[w]/total_orig)*100:.1f}% menor) | {total_webp[w]/1024:.1f}KB WebP ({(1 - total_webp[w]/total_orig)*100:.1f}% menor)')
`;

if (!existsSync(PASTA_MURAL)) {
  console.error(`Pasta não encontrada: ${PASTA_MURAL}`);
  process.exit(1);
}

const qtd = readdirSync(PASTA_MURAL, { withFileTypes: true }).filter(
  (entry) => entry.isFile() && /\.(jpe?g|png)$/i.test(entry.name),
).length;

if (qtd === 0) {
  console.log('Nenhuma imagem encontrada em public/mural/.');
  process.exit(0);
}

execFileSync('python', ['-c', SCRIPT_PYTHON, PASTA_MURAL, PASTA_SAIDA, LARGURAS.join(',')], {
  stdio: 'inherit',
});
