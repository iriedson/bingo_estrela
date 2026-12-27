# Bingo Estrela

Site para organizar e jogar bingo, feito em React + Vite.

- **Jogar bingo** — cartelas e sorteio no mesmo jogo, em três etapas: regras, cartelas e sorteio. Serve para papel, celular ou os dois juntos. Dá as estrelas pelo número da cartela e confere pelo número ou pelo QR Code.
- **Sorteador** — só o sorteio: globo ou saco, painel com os números, automático, telão e dicas de bordões para quem canta. De 30 a 90 bolas.
- **Gerador de cartelas** — só as cartelas, para imprimir em A4 ou abrir no celular por QR Code.
- **Marcador** — guarda e marca cartelas de qualquer bingo: por QR Code, por foto (lê os números e você confere) ou digitando. Quem joga escolhe cor, fundo, ordem dos números e carimbo.

Jogar bingo e Sorteador têm as opções Bingo clássico e Bingo Estrela; no Gerador, Bingo Estrela é uma opção de marcar. Cada um guarda os próprios dados. Para criar outro tipo de bingo, comece por `KINDS` em `src/lib/options.js`.

## Publicar no GitHub Pages

1. No repositório, abra **Settings › Pages** e, em _Source_, escolha **GitHub Actions**.
2. A cada envio para a branch `main`, o GitHub monta e publica o site sozinho (aba _Actions_).
   O endereço fica `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Link para os convidados entrarem direto no jogo: o mesmo endereço terminando em `#jogar`.

## Jogo online (versão futura)

O site publicado funciona sem servidor: cada pessoa entra pelo código e marca a própria cartela. O número na tela e a repescagem aparecem como "Em breve".

O código do modo online já está em `src/lib/live/` e usa o Supabase. Ele só liga quando `public/config.js` é preenchido.

## Leitura de cartela por foto

- A leitura acontece no aparelho: o site endireita a foto, encontra a grade e lê casa por casa (Tesseract.js, carregado só quando precisa). Funciona melhor com uma cartela por foto, reta e iluminada. Sempre há a tela de conferência antes de salvar.
- Para cartelas geradas aqui, o QR Code é o caminho 100% certo.

## Rodar no computador (opcional)

Precisa do Node.js 22.12 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a pasta dist/
```

## Estrutura

```
index.html            página base do site
public/config.js      configuração do Supabase
src/App.jsx           menu e rotas (#bingo, #sorteador, #gerador, #marcador, #jogar, #marcar)
src/pages/            uma tela por seção
src/components/       cartela, janelas, painel de sorteio, globo e saco, ajuda
src/styles/           estilos, um arquivo por parte do site
src/assets/           estrelas do fundo
src/lib/options.js    tipos de bingo, jeitos de ganhar, cores e missões
src/lib/cards.js      geração e conferência das cartelas
src/lib/balls.js      bolas e estrelas de um sorteio
src/lib/draw.js       ações do sorteio, com o automático em auto.js
src/lib/codes.js      códigos do jogo e das estrelas
src/lib/calls.js      bordões do bingo
src/lib/mycards.js    cartelas guardadas no aparelho
src/lib/store.js      estado salvo no aparelho
src/lib/qr.js         geração e leitura de QR Code
src/lib/ocr/          leitura de cartelas por foto
src/lib/live/         jogo ao vivo (Supabase): organizador e jogador
```
