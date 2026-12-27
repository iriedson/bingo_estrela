# Bingo Estrela

Site para organizar e jogar bingo com a família e os amigos, no papel ou no celular.

**[Abrir o site](https://iriedson.github.io/bingo_estrela/)**

## O que dá para fazer

- **Jogar bingo:** crie as cartelas, sorteie os números e confira quem ganhou, tudo no mesmo jogo.
- **Sorteador:** para quem já tem as cartelas. Sorteia de 30 a 90 bolas, com painel, telão, histórico e os bordões do bingo.
- **Gerador de cartelas:** crie cartelas diferentes para imprimir ou abrir no celular.
- **Marcador:** guarde e marque no celular a sua cartela, de qualquer bingo. Ela entra por QR Code, por foto ou digitando os números. Também tem um painel para anotar as bolas de quem sorteia com bolinhas de verdade.

Além do bingo clássico, tem o **Bingo Estrela**: algumas bolas trazem uma missão, e quem cumpre ganha uma estrela para marcar o número que quiser.

Não precisa de cadastro. As cartelas e os jogos ficam salvos no próprio aparelho.

## Rodar no seu computador

Você precisa do [Git](https://git-scm.com) e do [Node.js](https://nodejs.org) 22.13 ou mais novo.

```bash
git clone https://github.com/iriedson/bingo_estrela.git
cd bingo_estrela
npm install
npm run dev
```

Depois, abra http://localhost:5173 no navegador.

## Contribuir

O site é feito em React com Vite. O código fica em `src/`:

- `pages/`: uma tela por seção
- `components/`: cartela, sorteio, janelas e outras partes das telas
- `lib/`: regras do bingo, cartelas, sorteio e leitura de foto
- `styles/`: estilos, um arquivo por parte do site

Antes de enviar uma mudança, rode:

```bash
npm run format
npm run lint
npm run build
```

O `format` arruma o código no padrão do projeto, o `lint` procura problemas e o `build` confere se o site monta.
