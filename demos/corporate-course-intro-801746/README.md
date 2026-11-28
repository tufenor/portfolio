# Vinheta para aulas corporativas — estudo conceitual

Demonstração pública independente para mostrar uma abertura 16:9, de 4 segundos, com motion gráfico original, som sintético original e identidade trocável. A marca Northline e o curso são fictícios; nenhum vídeo do cliente foi recebido ou usado.

## Conteúdo

- `intro-demo.mp4`: amostra renderizada em 1280×720, H.264/AAC.
- `index.html`: apresentação responsiva e editor de identidade executado localmente no navegador.
- `brand-config.json`: arquivo inicial de configuração da vinheta.
- `render_intro.py`: renderizador local da animação, usando Pillow e FFmpeg.

## Editar e gerar outra versão

1. Edite `brand-config.json` com nome, assinatura, cor e duração.
2. Instale Python com Pillow e FFmpeg disponível no PATH.
3. Execute `python render_intro.py`.

A página demonstra campos editáveis no navegador e baixa uma configuração JSON. Ela não transmite dados. Para um trabalho real, a marca, o áudio, o formato e os arquivos de aula precisam ser fornecidos ou autorizados pelo cliente.

## Escopo da oportunidade 801746

O anúncio fala em 10 aulas para cortes pontuais e 18 aulas para troca de vinheta. Esta amostra demonstra apenas a vinheta. Quantidade de minutos, resolução, codecs, timecodes, sincronização e prazo precisam ser confirmados após inspeção dos arquivos. Não inclui conteúdo ou resultados de um cliente.
