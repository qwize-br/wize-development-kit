// Cartões em linha: um por projeto, com o estado na cor.
module.exports = function (b, T, M) {
  M.cartoes(b, 20, 40, 1120, [
    { titulo: 'LOJA DE\nBAIRRO', texto: 'site no ar', icone: 'carrinho', estado: 'ok' },
    { titulo: 'APP DE\nTREINO', texto: 'teste A/B rodando', icone: 'celular', estado: 'wip' },
    { titulo: 'CANAL DE\nVÍDEOS', texto: 'falta sua aprovação', icone: 'navegador', estado: 'you' }
  ], { bh: 170, setas: false });
};
