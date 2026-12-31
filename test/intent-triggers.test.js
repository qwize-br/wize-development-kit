/*
 * What people write -> the skill the intent table must pick. Each case is a
 * whole sentence, so a short phrase that also appears inside another request
 * shows up here as a wrong route.
 */
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { readTable, resolve, fold } = require('./_helpers-intent.js');

const table = readTable();

const CASES = {
  'wize-market-research': ['quem são os concorrentes nesse mercado?', 'faz uma pesquisa de mercado sobre clínicas', 'do market research on pet clinics'],
  'wize-domain-research': ['preciso entender o domínio de seguros', 'faz uma pesquisa de domínio sobre logística'],
  'wize-technical-research': ['pesquisar tecnologia para fila de mensagens', 'compara bibliotecas de gráfico pra mim'],
  'wize-research': ['quero pesquisar sobre telemedicina', 'faz uma pesquisa sobre isso'],
  'wize-prfaq': ['vamos escrever o press release do futuro', 'monta um PR/FAQ da ideia'],
  'wize-product-brief': ['cria um brief desse pedido do cliente', 'write a product brief for this'],
  'wize-trigger-map': ['faz o trigger map dos usuários'],
  'wize-create-prd': ['cria um PRD a partir do brief', 'escreve os requisitos do módulo de cobrança'],
  'wize-validate-prd': ['pode validar o PRD?', 'revisar prd antes da arquitetura'],
  'wize-edit-prd': ['preciso editar o PRD para tirar o relatório', 'atualizar prd com o novo escopo'],
  'wize-ux-scenarios': ['monta os cenários de uso do app'],
  'wize-ux-design': ['desenha o wireframe da tela de login', 'quero o design de interface do painel'],
  'wize-design-system': ['criar o design system do produto', 'define os design tokens'],
  'wize-create-architecture': ['desenha a arquitetura do sistema', 'escreve um ADR sobre o banco'],
  'wize-tech-vision': ['qual a visão técnica do projeto?'],
  'wize-nfr-principles': ['define os requisitos não funcionais'],
  'wize-create-epics-and-stories': ['quebra isso em épicos e histórias', 'criar stories a partir da arquitetura'],
  'wize-check-implementation-readiness': ['está pronto para implementar?'],
  'wize-quick-dev': ['corrige esse bug no login', 'tem um bug fix simples aqui', 'arruma o texto do botão'],
  'wize-dev-story': ['implementa a story E02-S01', 'implementar story de exportação'],
  'wize-code-review': ['faz um code review do branch', 'revisa o código dessa branch'],
  'wize-pr-audit': ['esse PR é seguro?', 'faz a auditoria de PR desse colaborador externo'],
  'wize-web-landing-page': ['quero criar uma landing page para o evento'],
  'wize-investigate': ['investiga por que o webhook falha às vezes', 'qual a causa raiz disso?', 'debug this flaky test'],
  'wize-create-story': ['escrever uma story para o login social', 'criar story de exportação'],
  'wize-sprint-planning': ['vamos planejar o sprint', 'planejar sprint 8'],
  'wize-sprint-status': ['como está o sprint?', 'me dá o status do sprint'],
  'wize-correct-course': ['o sprint saiu do trilho, precisamos corrigir o curso'],
  'wize-release': ['vamos lançar a versão 2', 'gera o release do sprint'],
  'wize-changelog': ['gerar changelog da versão', 'escreve as notas de versão'],
  'wize-tea-design': ['desenhar testes da story'],
  'wize-tea-gate': ['qual a decisão de gate dessa story?'],
  'wize-tea-risk': ['monta a matriz de risco'],
  'wize-tea-nfr': ['faz a avaliação de NFR do épico'],
  'wize-qa-generate-e2e-tests': ['gerar testes e2e do checkout'],
  'wize-sec-pentest': ['roda um pentest no ambiente de homologação', 'faz um teste de segurança'],
  'wize-check': ['o que falta para terminar?', 'faz um checklist do que já foi feito'],
  'wize-retrospective': ['vamos fazer a retro do sprint', 'retrospectiva do sprint 7'],
  'wize-grill': ['me questiona sobre esse plano', 'me sabatina antes de escrever', 'ataca essa ideia', 'grill me on this plan', 'faz perguntas até entender'],
  'wize-brainstorming': ['vamos fazer um brainstorm de nomes', 'preciso de ideias para o onboarding dos clientes'],
  'wize-advanced-elicitation': ['faz um premortem desse plano', 'aplica os 5 porquês aqui'],
  'wize-handoff': ['faz um handoff para outra conversa', 'prepara a passagem de bastão para o João', 'resume para eu continuar em outro chat'],
  'wize-questionnaire': ['monta um questionário para o cliente responder', 'escreve as perguntas para enviar ao cliente'],
  'wize-eli5': [
    'explica como se eu tivesse 5 anos', 'explica para leigo o que é webhook',
    'Wizer, onde vejo isso no código?', 'me explica esse diff do login',
    'o que esse teste garante?', 'o que a Shuri acabou de alterar?',
    'o que a Shuri mudou nesse PR?', 'where is this rule enforced?',
    'walk me through this diff', 'what does this test prove?', '¿dónde veo esto en el código?'
  ],
  'wize-no-ai-slop': ['tira a cara de IA desse texto', 'esse texto parece escrito por IA'],
  'wize-palito': ['explica com desenho de palito'],
  'wize-whiteboard': ['monta um quadro branco com as explicações'],
  'wize-spec': ['transforma essa conversa em uma spec'],
  'wize-review-adversarial': ['faz uma revisão adversarial do PRD'],
  'wize-party-mode': ['reunir agentes para decidir isso', 'abre um party mode sobre o banco'],
  'wize-shard-doc': ['esse documento grande precisa ser quebrado'],
  'wize-create-agent': ['quero criar um agente de vendas'],
  'wize-create-skill': ['criar uma skill para propostas'],
  'wize-subtract': ['esse diff está com over-engineering?', 'o que dá para simplificar nesse PR'],
  'wize-debt': ['lista a dívida técnica do projeto'],
  'wize-update': ['tem atualização do kit?', 'exportar agentes para o agentes.chat', 'exportar agentes para o openbot']
};

// Everyday words that contain a trigger ("quADRo", "monTAGem", "eSPECial").
const NO_MATCH = [
  'bom dia', 'obrigado, ficou ótimo', 'a montagem do evento é amanhã', 'coloca no quadro da sala', 'é um caso especial',
  'revisa o contrato do cliente', 'adiciona uma tag no produto', 'publicar o post no blog', 'melhora a performance da tela',
  'como funciona o frete?', 'o teste passou'
];

for (const [code, sentences] of Object.entries(CASES)) {
  for (const s of sentences) {
    test(`"${s}" -> ${code}`, () => {
      const r = resolve(s, table);
      assert.ok(r, 'no intent phrase matches');
      assert.strictEqual(r.target, code, `matched "${r.phrase}"`);
    });
  }
}

test('mentoring yields to a request to review, fix or debug', () => {
  assert.ok(table.some(r => r.yields), 'no row is marked (mentoring mode)');
  const work = {
    'faz um code review do que a Shuri mudou': 'wize-code-review',
    'explica esse diff e corrige o bug': 'wize-quick-dev',
    'investiga o que esse teste garante': 'wize-investigate'
  };
  for (const [s, code] of Object.entries(work)) assert.strictEqual(resolve(s, table).target, code, s);
});

test('everyday sentences do not trigger a skill', () => {
  for (const s of NO_MATCH) assert.strictEqual(resolve(s, table), null, `"${s}" matched`);
});

test('no phrase routes to two places', () => {
  const seen = new Map();
  for (const row of table) for (const p of row.phrases) {
    const k = fold(p);
    assert.ok(!seen.has(k) || seen.get(k) === row.target, `"${p}" routes to ${seen.get(k)} and ${row.target}`);
    seen.set(k, row.target);
  }
});
