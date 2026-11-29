from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import shutil, subprocess, tempfile

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'
SIZE = (1080, 1920)
SCENES = [
    ('atelier-gesto.jpg', 'Cada peça começa\ncom um gesto.'),
    ('atelier-gesto.jpg', 'A forma aparece\nno tempo certo.'),
    ('peca-pronta.jpg', 'Feita à mão,\npara fazer parte.'),
    ('peca-pronta.jpg', 'Um processo real,\ncontado em poucos segundos.'),
]

def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()

SERIF = font('C:/Windows/Fonts/georgia.ttf', 78)
SANS = font('C:/Windows/Fonts/arial.ttf', 25)
SMALL = font('C:/Windows/Fonts/arial.ttf', 20)

def cover(path):
    im = Image.open(path).convert('RGB')
    target_ratio = SIZE[0] / SIZE[1]
    ratio = im.width / im.height
    if ratio > target_ratio:
        width = int(im.height * target_ratio)
        x = (im.width - width) // 2
        im = im.crop((x, 0, x + width, im.height))
    else:
        height = int(im.width / target_ratio)
        y = (im.height - height) // 2
        im = im.crop((0, y, im.width, y + height))
    return im.resize(SIZE, Image.Resampling.LANCZOS).convert('RGBA')

def make_frame(scene, caption, target):
    im = cover(ASSETS / scene)
    shade = Image.new('RGBA', SIZE, (0, 0, 0, 0))
    px = shade.load()
    for y in range(1100, SIZE[1]):
        alpha = int(15 + 90 * (y - 1100) / (SIZE[1] - 1100))
        for x in range(SIZE[0]):
            px[x, y] = (27, 25, 20, alpha)
    im = Image.alpha_composite(im, shade)
    draw = ImageDraw.Draw(im)
    box = (72, 190, 1008, 690)
    draw.rounded_rectangle(box, radius=34, fill=(248, 244, 235, 232))
    draw.text((120, 240), 'BARRO & BRISA  /  ESTUDO DE REELS', font=SMALL, fill=(117, 80, 55, 255))
    draw.line((120, 292, 960, 292), fill=(205, 190, 167, 255), width=2)
    draw.multiline_text((120, 330), caption, font=SERIF, fill=(35, 29, 24, 255), spacing=10, align='left')
    draw.text((74, 1798), 'CERÂMICA · PROCESSO · TEXTURA', font=SANS, fill=(255, 250, 239, 245))
    im.convert('RGB').save(target, 'PNG', optimize=True)


def main():
    ffmpeg = shutil.which('ffmpeg')
    if not ffmpeg:
        raise SystemExit('ffmpeg não encontrado no PATH')
    with tempfile.TemporaryDirectory(prefix='moneyia-reel-') as tmp:
        temp = Path(tmp)
        frames = []
        for i, (scene, caption) in enumerate(SCENES, 1):
            target = temp / f'frame-{i:02d}.png'
            make_frame(scene, caption, target)
            frames.append(target)
        Image.open(frames[0]).convert('RGB').save(ROOT / 'poster.jpg', 'JPEG', quality=88, optimize=True)
        graph = []
        for i in range(4):
            graph.append(f"[{i}:v]zoompan=z='min(zoom+0.00035,1.035)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=105:s=1080x1920:fps=30,setsar=1,settb=AVTB,setpts=PTS-STARTPTS[v{i}]")
        graph += [
            '[v0][v1]xfade=transition=fade:duration=0.45:offset=3.05[x1]',
            '[x1][v2]xfade=transition=fade:duration=0.45:offset=6.10[x2]',
            '[x2][v3]xfade=transition=fade:duration=0.45:offset=9.15,format=yuv420p[outv]',
        ]
        cmd = [ffmpeg, '-y']
        for frame in frames:
            cmd += ['-i', str(frame)]
        cmd += [
            '-filter_complex', ';'.join(graph), '-map', '[outv]', '-an',
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
            '-r', '30', '-movflags', '+faststart', '-metadata', 'title=Barro & Brisa — estudo de Reels',
            str(ROOT / 'reel-conceito.mp4'),
        ]
        subprocess.run(cmd, check=True)
        print('Gerado:', ROOT / 'reel-conceito.mp4')
        print('Quadros:', len(frames), '| duração aproximada: 12,65 s | sem trilha/licença de áudio')

if __name__ == '__main__':
    main()
