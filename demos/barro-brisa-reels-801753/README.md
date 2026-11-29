# Barro & Brisa — estudo de Reels para cerâmica

Demonstração conceitual para a oportunidade 99Freelas 801753. Barro & Brisa é uma marca fictícia; as imagens foram geradas para este estudo e não vieram da cliente. O vídeo não usa material enviado pela cliente nem música de terceiros.

## Abrir

Abra `index.html` em qualquer navegador ou visite a página publicada no GitHub Pages. O reel está em `reel-conceito.mp4`, vertical 1080 × 1920, com cortes, movimento lento e texto embutido. A amostra é silenciosa; trilha e referências seriam combinadas com a cliente.

## Reconstruir o MP4

Requisitos: Python 3, Pillow e FFmpeg no PATH.

```powershell
python build_reel.py
```

Os textos das quatro cenas e as imagens base estão em `build_reel.py` e `assets/`.
