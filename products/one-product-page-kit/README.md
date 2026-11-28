# One Product Page Kit — pacote white-label

Template estático em HTML, CSS e JavaScript para uma marca pequena apresentar um produto principal. O exemplo usa conteúdo e imagens geradas para demonstração; não é um cliente nem uma loja real.

## Conteúdo

- `index.html`: estrutura de página única com apresentação, produto, galeria, FAQ e CTA.
- `styles.css`: estilo editorial responsivo e animações reduzidas conforme `prefers-reduced-motion`.
- `content.js`: configuração que a pessoa responsável pode editar em qualquer editor de texto.
- `app.js`: aplica conteúdo, permite prévia local no navegador e baixa um novo `content.js` com as mudanças.
- `product-main.jpg` e `product-detail.jpg`: imagens locais de demonstração.

## Personalizar

1. Abra `index.html` no navegador.
2. Selecione **Editar página**, ajuste textos, preço ilustrativo e nomes dos arquivos de imagem.
3. Para conferir, clique **Salvar prévia**. Essa ação só grava em `localStorage` deste navegador.
4. Para criar a configuração permanente, clique **Baixar content.js** e substitua o `content.js` original. Coloque imagens autorizadas na mesma pasta e atualize os nomes dos arquivos nesse conteúdo.
5. A ação de baixar limpa a prévia salva neste navegador. Substitua o arquivo e recarregue a página para conferir a configuração que será publicada.
6. Quando estiver pronto, informe `checkoutUrl` com a URL HTTPS do checkout já existente e publique a pasta inteira em hospedagem estática que você controla.

## O que o kit não faz

Não recebe pedidos, não processa pagamentos, não envia formulários, não coleta dados e não inclui domínio, hospedagem, analytics, Brevo, WordPress, CMS ou checkout. O botão só abre a URL HTTPS indicada em `checkoutUrl`; sem URL, mostra uma explicação. Não prometa conversão ou posição no Google com base neste template.

## Requisitos

Navegador moderno. Sem build, servidor de aplicação ou dependências npm. As fontes Google Fonts são opcionais; o CSS tem fontes de reserva. As imagens de amostra ficam no pacote.

## Licença comercial

Rascunho de produto. Antes de vender, definir e publicar uma licença clara para uso comercial por uma marca e a regra de redistribuição do template. Não usar a demo fictícia como prova de venda ou de cliente.

Demo: https://tufenor.github.io/portfolio/products/one-product-page-kit/
Código público: https://github.com/tufenor/portfolio/tree/main/products/one-product-page-kit/
