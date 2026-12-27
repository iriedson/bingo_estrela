const FONTS_URL =
    'https://fonts.googleapis.com/css2?family=Lilita+One' +
    '&family=Rubik:wght@400;600;800&display=swap';

// As folhas de outros sites, como a das fontes, não podem ser lidas
function readRules(sheet) {
    try {
        return [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
    } catch {
        return '';
    }
}

// Página avulsa com as cartelas, que abre a impressão sozinha
function cardsPage(cards, seed) {
    const css = [...document.styleSheets].map(readRules).join('\n');

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Cartelas de bingo - ${seed}</title>
<link href="${FONTS_URL}" rel="stylesheet">
<style>${css}</style>
</head>
<body style="padding:16px">
<div class="printarea">${cards.outerHTML}</div>
<script>onload = () => setTimeout(print, 700)</script>
</body>
</html>`;
}

export function downloadCards(cards, seed) {
    const page = new Blob([cardsPage(cards, seed)], { type: 'text/html' });
    const link = document.createElement('a');

    link.href = URL.createObjectURL(page);
    link.download = `cartelas-bingo-${seed}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}
