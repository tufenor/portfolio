# Forma — demonstração de padronização de imagens

Demo conceitual para uma oportunidade de organização de imagens de catálogo. As peças exibidas são ilustrações fictícias. A ferramenta ajusta proporção, fundo e margem no navegador, mantém os arquivos de origem intactos e exporta PNG individual ou ZIP. Não retoca produto/modelo e não conecta a Shopify ou Meta.

## Abrir

Abra `index.html` num navegador moderno. O processamento usa Canvas; a criação de ZIP usa JSZip via CDN. Sem a CDN, imagens individuais ainda podem ser baixadas. Nenhuma imagem é enviada a um servidor.

## CLI local opcional

O script `standardize.py` percorre imagens em uma pasta (inclusive subpastas), corrige orientação EXIF, encaixa cada item num quadro quadrado sem deformar e escreve cópias PNG numa pasta de saída preservando a estrutura relativa. Processa uma imagem por vez e grava um manifesto CSV. Use-o para pastas maiores que o limite de 40 imagens por lote da interface do navegador. Requer Python 3.10+ e Pillow (`python -m pip install Pillow`).

```powershell
python standardize.py ./entrada ./saida --size 2048 --padding 12 --background FFFFFF
```

Com `--mode cover` o quadro é preenchido e a imagem pode ser cortada. O padrão é `contain`, que conserva a imagem inteira. A ferramenta não redimensiona o original in-place.

## Limites

Esta interface é um protótipo de fluxo e não prova processamento de fotos de cliente, experiência profissional de retoque nem conformidade automática de canal. Inspecione as saídas e valide as especificações do canal antes de publicar.
