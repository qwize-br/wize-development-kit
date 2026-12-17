// Fluxo com boneco: cinco paradas, o boneco anda e o círculo vermelho marca onde mais gente desiste.
module.exports = function (b, T) {
  var G = 400, xs = [130, 330, 530, 730, 930], starts = [];
  var nomes = ['ABRE\nO SITE', 'ESCOLHE\nO PRATO', 'PREENCHE\nO ENDEREÇO', 'PAGA', 'RECEBE'];
  var notas = ['pelo celular', 'cardápio do dia', 'aqui desistem', 'pix ou cartão', 'em 40 minutos'];
  b.line(30, G + 2, 1130, G + 2, { sw: 2, color: 'muted' });
  xs.forEach(function (cx, i) {
    starts.push(b.cursor);
    b.box(cx - 78, 60, 156, 120, { r: 14, label: nomes[i], size: 20, color: i === 2 ? 'you' : 'ink', sw: i === 2 ? 4 : 3 });
    b.text(cx, 222, notas[i], { size: 16, color: i === 2 ? 'you' : 'muted' });
    if (i < xs.length - 1) b.arrow(cx + 82, 120, xs[i + 1] - 82, 120);
  });
  b.ring(530, 120, 104, 76, { color: 'you' });
  var mv = [[0, 60, G]];
  xs.forEach(function (cx, i) { mv.push([starts[i] - 0.1, i ? xs[i - 1] + 10 : 60, G], [starts[i] + 1.0, cx + 10, G]); });
  b.stick(60, G, { at: 0, s: 1.25, moves: mv, poses: [[0, 'em_pe'], [starts[2], 'duvida'], [starts[3], 'em_pe'], [starts[4] + 1.0, 'comemora']],
    faces: [[0, 'neutro'], [starts[2], 'pensativo'], [starts[4] + 1.0, 'feliz']] });
};
