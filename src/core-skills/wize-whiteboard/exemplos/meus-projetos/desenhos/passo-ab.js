// Passo a passo: boneco explicando ao lado de quatro passos.
module.exports = function (b, T, M) {
  b.stick(70, 390, { s: 1.3, poses: [[0, 'acena'], [2.4, 'aponta']], talk: [[0.6, 2.2]] });
  b.say(8, 96, 136, 76, 'DUAS\nVERSÕES!', { size: 17, to: [64, 214] });
  M.passoAPasso(b, 170, 40, 980, [
    { titulo: 'VERSÃO A E B', texto: 'só uma coisa muda', icone: 'documento' },
    { titulo: 'METADE E METADE', texto: 'sorteio das pessoas', icone: 'pessoa' },
    { titulo: 'CONTA OS CLIQUES', texto: 'por uma semana', icone: 'grafico' },
    { titulo: 'FICA A MELHOR', texto: 'e a outra sai', desenho: function (bb, cx, cy) { bb.star(cx, cy, 30, { color: 'ok' }); } }
  ], { icone: 110 });
};
