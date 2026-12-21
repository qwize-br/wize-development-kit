// Comparação: antes e depois, com o boneco reagindo.
module.exports = function (b, T, M) {
  M.antesDepois(b, 40, 24, 1080, 350,
    { titulo: 'ANTES', nota: 'cinco botões', desenho: function (bb, x, y, w, h) { bb.stick(x + w / 2, y + h - 10, { s: 1.5, pose: 'duvida', face: 'triste' }); } },
    { titulo: 'DEPOIS', nota: 'um botão só', desenho: function (bb, x, y, w, h) { bb.stick(x + w / 2, y + h - 10, { s: 1.5, pose: 'comemora', face: 'feliz' }); } });
};
