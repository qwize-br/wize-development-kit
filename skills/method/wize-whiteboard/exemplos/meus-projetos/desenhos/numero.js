// O número que importa: barras com o valor em cima; só a barra que conta a história é colorida.
module.exports = function (b, T) {
  b.bars(200, 30, 760, 300, [42, 48, 90], {
    labels: ['SEMANA 1', 'SEMANA 2', 'SEMANA 3'], values: ['420', '480', '900'],
    colors: ['muted', 'muted', 'ok'], lsize: 20, vsize: 24
  });
};
