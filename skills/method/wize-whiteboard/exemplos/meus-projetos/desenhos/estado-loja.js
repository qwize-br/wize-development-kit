// Painel de estado: o trilho de partes com carimbo.
module.exports = function (b, T, M) {
  M.trilho(b, 14, 24, 1132, [
    { titulo: 'CARDÁPIO', estado: 'ok', nota: 'no ar' },
    { titulo: 'CARRINHO', estado: 'ok', nota: 'no ar' },
    { titulo: 'PAGAMENTO', estado: 'wip', nota: 'falta o pix' },
    { titulo: 'ENTREGA', estado: 'you', nota: 'você escolhe\no motoboy' },
    { titulo: 'AVALIAÇÃO', estado: 'off', nota: 'depois da entrega' }
  ]);
};
