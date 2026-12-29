// Gerador de treinos: recebe um Perfil e devolve um PlanoTreino semanal.
// Função determinística: o mesmo perfil e a mesma data geram o mesmo plano.

import { exerciciosSemAparelho } from '../data/aparelhos';
import { EXERCICIOS, EXERCICIOS_POR_ID } from '../data/exercises';
import { IDADE_MINIMA, precisaCautela } from './saude';
import { COMPLEMENTARES, GRUPOS_PRINCIPAIS, NOME_GRUPO, PRESCRICAO_POR_OBJETIVO, VOLUME_SEMANAL_ALVO } from './science';
import type {
  Exercicio,
  ExercicioPrescrito,
  Experiencia,
  GrupoMuscular,
  Nivel,
  Pausa,
  Perfil,
  PlanoTreino,
  Sessao,
} from './types';

interface ModeloSessao {
  nome: string;
  /** Grupos em ordem de prioridade: os primeiros recebem tempo antes. */
  grupos: GrupoMuscular[];
}

interface Divisao {
  nome: string;
  sessoes: ModeloSessao[];
}

const SUPERIOR: GrupoMuscular[] = ['costas', 'peito', 'ombros', 'triceps', 'biceps'];
const INFERIOR: GrupoMuscular[] = ['quadriceps', 'posterior', 'gluteos', 'panturrilha', 'core'];
const EMPURRAR: GrupoMuscular[] = ['peito', 'ombros', 'triceps'];
const PUXAR: GrupoMuscular[] = ['costas', 'biceps', 'core'];

// A ordem muda entre os dias de corpo inteiro para que, com pouco tempo,
// os grupos do fim da lista não sejam cortados sempre.
const CORPO_A: GrupoMuscular[] = [
  'quadriceps', 'peito', 'costas', 'posterior', 'ombros', 'core', 'biceps', 'triceps', 'panturrilha', 'gluteos',
];
const CORPO_B: GrupoMuscular[] = [
  'posterior', 'costas', 'peito', 'quadriceps', 'gluteos', 'triceps', 'biceps', 'panturrilha', 'ombros', 'core',
];
const CORPO_C: GrupoMuscular[] = [
  'costas', 'quadriceps', 'ombros', 'gluteos', 'peito', 'posterior', 'panturrilha', 'core', 'biceps', 'triceps',
];

const DIVISOES: Record<number, Divisao> = {
  2: {
    nome: 'Corpo inteiro 2x',
    sessoes: [
      { nome: 'Treino A - Corpo inteiro', grupos: CORPO_A },
      { nome: 'Treino B - Corpo inteiro', grupos: CORPO_B },
    ],
  },
  3: {
    nome: 'Corpo inteiro 3x',
    sessoes: [
      { nome: 'Treino A - Corpo inteiro', grupos: CORPO_A },
      { nome: 'Treino B - Corpo inteiro', grupos: CORPO_B },
      { nome: 'Treino C - Corpo inteiro', grupos: CORPO_C },
    ],
  },
  4: {
    nome: 'Superior/Inferior 4x',
    sessoes: [
      { nome: 'Treino A - Superior', grupos: SUPERIOR },
      { nome: 'Treino B - Inferior', grupos: INFERIOR },
      { nome: 'Treino C - Superior', grupos: SUPERIOR },
      { nome: 'Treino D - Inferior', grupos: INFERIOR },
    ],
  },
  5: {
    nome: 'Superior/Inferior + Empurrar/Puxar/Pernas 5x',
    sessoes: [
      { nome: 'Treino A - Superior', grupos: SUPERIOR },
      { nome: 'Treino B - Inferior', grupos: INFERIOR },
      { nome: 'Treino C - Empurrar', grupos: EMPURRAR },
      { nome: 'Treino D - Puxar', grupos: PUXAR },
      { nome: 'Treino E - Pernas', grupos: INFERIOR },
    ],
  },
  6: {
    nome: 'Empurrar/Puxar/Pernas 6x',
    sessoes: [
      { nome: 'Treino A - Empurrar', grupos: EMPURRAR },
      { nome: 'Treino B - Puxar', grupos: PUXAR },
      { nome: 'Treino C - Pernas', grupos: INFERIOR },
      { nome: 'Treino D - Empurrar', grupos: EMPURRAR },
      { nome: 'Treino E - Puxar', grupos: PUXAR },
      { nome: 'Treino F - Pernas', grupos: INFERIOR },
    ],
  },
};

/** Com 3 dias e um foco: um dia da região, um da outra e um de corpo inteiro. Tudo é treinado 2x. */
function divisaoComFoco(primeiro: 'Superior' | 'Inferior'): Divisao {
  const segundo = primeiro === 'Superior' ? 'Inferior' : 'Superior';
  const grupos = { Superior: SUPERIOR, Inferior: INFERIOR };
  return {
    nome: `${primeiro}/${segundo}/Corpo inteiro 3x`,
    sessoes: [
      { nome: `Treino A - ${primeiro}`, grupos: grupos[primeiro] },
      { nome: `Treino B - ${segundo}`, grupos: grupos[segundo] },
      { nome: 'Treino C - Corpo inteiro', grupos: CORPO_C },
    ],
  };
}

function escolherDivisao(perfil: Perfil): Divisao {
  const foco = perfil.prioridades?.[0];
  if (perfil.diasPorSemana === 3 && foco) return divisaoComFoco(SUPERIOR.includes(foco) ? 'Superior' : 'Inferior');
  return DIVISOES[perfil.diasPorSemana];
}

// Estimativas práticas de tempo, não valores de estudo.
const AQUECIMENTO_SEG = 5 * 60;
const PREPARO_EXERCICIO_SEG = 60;
const SEGUNDOS_POR_REP = 4;

const SERIES_INICIAIS = 2;
const SERIES_MAX_POR_EXERCICIO = 4;
const MAX_EXERCICIOS_POR_GRUPO = 2;
/** Quanto o músculo em foco passa na frente quando o tempo é curto. Escolha prática. */
const PESO_DO_FOCO = 1.5;

/** Exigem muito da lombar: o gerador evita dois no mesmo treino. */
export const PESADOS_PARA_LOMBAR = [
  'agachamento_livre', 'levantamento_terra', 'remada_curvada_barra', 'remada_curvada_halter', 'remada_cavalinho', 'stiff_barra',
  'terra_sumo', 'agachamento_frontal', 'remada_curvada_supinada', 'remada_smith', 'stiff_smith', 'bom_dia_barra',
];

/** Complementos: poucas séries, até 2 dias, junto de músculos que já trabalham com eles. Escolha prática. */
const SERIES_COMPLEMENTO = 3;
const DIAS_COMPLEMENTO = 2;
const JUNTO_DE: Partial<Record<GrupoMuscular, GrupoMuscular>> = {
  antebraco: 'biceps', trapezio: 'costas', lombar: 'posterior', adutores: 'quadriceps', abdutores: 'gluteos',
};

/** Nível pela experiência. Uma pausa longa faz recomeçar com menos volume. Escolha prática, não de estudo. */
export function nivelPor(experiencia: Experiencia, pausa: Pausa): Nivel {
  const niveis: Nivel[] = ['iniciante', 'intermediario', 'avancado'];
  const base = { nunca: 0, ate_6_meses: 0, de_6_meses_a_2_anos: 1, mais_2_anos: 2 }[experiencia];
  const queda = { treinando: 0, ate_1_mes: 0, de_1_a_6_meses: 1, mais_6_meses: 2 }[pausa];
  return niveis[Math.max(0, base - queda)];
}

/** Lança erro com mensagem legível se o perfil tiver valores fora dos limites. */
export function validarPerfil(perfil: Perfil): void {
  const faixa = (nome: string, valor: number, min: number, max: number) => {
    if (!Number.isFinite(valor) || valor < min || valor > max) {
      throw new Error(`${nome} deve estar entre ${min} e ${max}.`);
    }
  };
  faixa('Idade', perfil.idade, IDADE_MINIMA, 100);
  faixa('Altura (cm)', perfil.alturaCm, 120, 230);
  faixa('Peso (kg)', perfil.pesoKg, 30, 300);
  faixa('Dias por semana', perfil.diasPorSemana, 2, 6);
  faixa('Minutos por treino', perfil.minutosPorTreino, 30, 120);
  if (!Number.isInteger(perfil.diasPorSemana)) {
    throw new Error('Dias por semana deve ser um número inteiro.');
  }
}

export function exerciciosPermitidos(perfil: Perfil): Exercicio[] {
  const semAparelho = exerciciosSemAparelho(perfil.aparelhosFaltando);
  return EXERCICIOS.filter(
    (e) =>
      e.equipamento.includes(perfil.equipamento) &&
      !semAparelho.includes(e.id) &&
      !perfil.exerciciosEvitados?.includes(e.id) &&
      !e.contraindicacoes.some((c) => perfil.restricoes.includes(c)),
  );
}

export function prescrever(exercicio: Exercicio, perfil: Perfil): ExercicioPrescrito {
  const base = PRESCRICAO_POR_OBJETIVO[perfil.objetivo];
  let { repMin, repMax } = base;

  if (exercicio.unidade === 'segundos') {
    repMin = 20;
    repMax = 45;
  } else if (perfil.objetivo === 'forca' && (!exercicio.composto || precisaCautela(perfil))) {
    // Carga muito alta não é prática em isolados, nem prudente com condição de saúde.
    repMin = 8;
    repMax = 12;
  } else if (perfil.equipamento === 'peso_corporal') {
    // Sem carga ajustável, a faixa precisa ser mais larga.
    repMin = 8;
    repMax = 20;
  } else if (precisaCautela(perfil)) {
    repMin = Math.max(8, repMin);
  }

  return {
    exercicioId: exercicio.id,
    nome: exercicio.nome,
    grupoPrimario: exercicio.grupoPrimario,
    series: SERIES_INICIAIS,
    unidade: exercicio.unidade ?? 'repeticoes',
    repMin,
    repMax,
    descansoSegundos: exercicio.composto ? base.descansoCompostoSeg : base.descansoIsoladoSeg,
    // Iniciante estima mal a proximidade da falha: margem maior.
    rirAlvo: perfil.nivel === 'iniciante' || precisaCautela(perfil) ? 3 : base.rirAlvo,
    dica: exercicio.dica,
  };
}

function segundosPorSerie(e: ExercicioPrescrito): number {
  const execucao = e.unidade === 'segundos' ? e.repMax : e.repMax * SEGUNDOS_POR_REP;
  return execucao + e.descansoSegundos;
}

export function duracaoSegundos(exercicios: ExercicioPrescrito[]): number {
  return exercicios.reduce(
    (total, e) => total + PREPARO_EXERCICIO_SEG + e.series * segundosPorSerie(e),
    AQUECIMENTO_SEG,
  );
}

function escolherExercicio(
  grupo: GrupoMuscular,
  permitidos: Exercicio[],
  naSessao: ExercicioPrescrito[],
  usosNaSemana: Map<string, number>,
  { nivel, equipamento }: Perfil,
): Exercicio | undefined {
  const idsNaSessao = new Set(naSessao.map((e) => e.exercicioId));
  const doGrupoNaSessao = naSessao.filter((e) => e.grupoPrimario === grupo);
  const padroes = new Set(doGrupoNaSessao.map((e) => EXERCICIOS_POR_ID[e.exercicioId].padrao));

  const jaTemBarra = naSessao.some((e) => EXERCICIOS_POR_ID[e.exercicioId].carga === 'barra_olimpica');
  const jaTemPesado = PESADOS_PARA_LOMBAR.some((id) => idsNaSessao.has(id));

  // Na academia, máquinas e cabos vêm antes do que dá para fazer em casa. Para quem começa, com mais força:
  // a máquina guia o movimento. O core fica de fora, porque prancha e abdominal funcionam bem no chão.
  const foraDoAparelho = (e: Exercicio) => {
    if (equipamento !== 'academia_completa' || grupo === 'core' || e.carga === 'aparelho') return 0;
    if (e.equipamento.includes('peso_corporal') && !e.exigente) return 3;
    if (nivel === 'iniciante') return 2;
    return e.carga.startsWith('halter') ? 1 : 0;
  };

  // Menor pontuação vence. O sort é estável: empate mantém a ordem do banco.
  const pontos = (e: Exercicio) =>
    (usosNaSemana.get(e.id) ?? 0) * 2 +
    (padroes.has(e.padrao) ? 1 : 0) +
    (jaTemPesado && PESADOS_PARA_LOMBAR.includes(e.id) ? 5 : 0) +
    (e.exigente && nivel === 'iniciante' ? 12 : 0) +
    foraDoAparelho(e) +
    // Uma barra livre por treino basta, e nenhuma para quem começa: depois dela, as máquinas têm a vez.
    (e.carga === 'barra_olimpica' && (jaTemBarra || nivel === 'iniciante') ? 5 : 0) +
    // O primeiro exercício do grupo deve ser composto sempre que existir.
    (!e.composto && doGrupoNaSessao.length === 0 ? 10 : 0);

  return permitidos
    .filter((e) => e.grupoPrimario === grupo && !idsNaSessao.has(e.id))
    .sort((a, b) => pontos(a) - pontos(b))[0];
}

interface Rascunho {
  modelo: ModeloSessao;
  exercicios: ExercicioPrescrito[];
}

/**
 * Preenche a semana inteira de uma vez. Primeiro, um exercício por grupo em cada dia.
 * Depois, cada série extra vai para o grupo mais longe da meta semanal, contando também
 * o trabalho indireto, até bater as metas ou acabar o tempo.
 */
function preencherSemana(modelos: ModeloSessao[], perfil: Perfil, permitidos: Exercicio[]): Rascunho[] {
  const limite = perfil.minutosPorTreino * 60;
  const alvo = VOLUME_SEMANAL_ALVO[perfil.nivel];
  const emFoco = (g: GrupoMuscular) => !!perfil.prioridades?.includes(g);
  const meta = (g: GrupoMuscular) => (emFoco(g) ? alvo.max : Math.round((alvo.min + alvo.max) / 2));
  const usosNaSemana = new Map<string, number>();
  const semana: Rascunho[] = modelos.map((modelo) => ({ modelo, exercicios: [] }));

  const adicionar = ({ exercicios }: Rascunho, grupo: GrupoMuscular, series = SERIES_INICIAIS): boolean => {
    const escolhido = escolherExercicio(grupo, permitidos, exercicios, usosNaSemana, perfil);
    if (!escolhido) return false;
    const prescrito = { ...prescrever(escolhido, perfil), series };
    if (duracaoSegundos([...exercicios, prescrito]) > limite) return false;
    exercicios.push(prescrito);
    usosNaSemana.set(escolhido.id, (usosNaSemana.get(escolhido.id) ?? 0) + 1);
    return true;
  };

  const reforcar = (dia: Rascunho, grupo: GrupoMuscular, falta: number): boolean => {
    const doGrupo = dia.exercicios.filter((e) => e.grupoPrimario === grupo);
    if (doGrupo.length === 0) return adicionar(dia, grupo);
    const podeVariar = doGrupo.length < MAX_EXERCICIOS_POR_GRUPO && falta >= SERIES_INICIAIS;
    if (podeVariar && doGrupo[0].series >= 3 && adicionar(dia, grupo)) return true;
    const comEspaco = doGrupo.find((e) => e.series < SERIES_MAX_POR_EXERCICIO);
    if (!comEspaco || duracaoSegundos(dia.exercicios) + segundosPorSerie(comEspaco) > limite) return false;
    comEspaco.series += 1;
    return true;
  };

  for (const dia of semana) dia.modelo.grupos.forEach((g) => adicionar(dia, g));

  // Os complementos entram antes das séries extras, para caberem no tempo.
  for (const g of perfil.complementos ?? []) {
    let dias = 0;
    const doGrupo = semana
      .filter((dia) => dia.modelo.grupos.includes(JUNTO_DE[g] ?? g))
      .sort((a, b) => duracaoSegundos(a.exercicios) - duracaoSegundos(b.exercicios));
    for (const dia of doGrupo) if (dias < DIAS_COMPLEMENTO && adicionar(dia, g, SERIES_COMPLEMENTO)) dias += 1;
  }

  const grupos = [...new Set(modelos.flatMap((m) => m.grupos))];
  for (let mudou = true; mudou;) {
    const volume = calcularVolume(semana);
    const progresso = (g: GrupoMuscular) => (volume[g] ?? 0) / (meta(g) * (emFoco(g) ? PESO_DO_FOCO : 1));
    const seriesNoDia = (dia: Rascunho, g: GrupoMuscular) =>
      dia.exercicios.reduce((n, e) => n + (e.grupoPrimario === g ? e.series : 0), 0);
    mudou = grupos
      .filter((g) => (volume[g] ?? 0) < meta(g))
      .sort((a, b) => progresso(a) - progresso(b))
      // Entre os dias do grupo, começa pelo que tem menos séries dele.
      .some((g) => semana
        .filter((dia) => dia.modelo.grupos.includes(g))
        .sort((a, b) => seriesNoDia(a, g) - seriesNoDia(b, g))
        .some((dia) => reforcar(dia, g, meta(g) - (volume[g] ?? 0))));
  }
  return semana;
}

function fecharSessao({ modelo, exercicios }: Rascunho, ordem: number, foco: GrupoMuscular[]): Sessao {
  // Compostos primeiro, enquanto a pessoa está descansada; complementos e core por último.
  // Entre os compostos, o músculo em foco abre o treino.
  const peso = (e: ExercicioPrescrito) =>
    (e.grupoPrimario === 'core' ? 4 : COMPLEMENTARES.includes(e.grupoPrimario) ? 3 : EXERCICIOS_POR_ID[e.exercicioId].composto ? 0 : 2) +
    (foco.includes(e.grupoPrimario) ? 0 : 1);
  exercicios.sort((a, b) => peso(a) - peso(b));

  return {
    id: `sessao-${ordem}`,
    nome: modelo.nome,
    ordem,
    gruposAlvo: [...modelo.grupos, ...COMPLEMENTARES].filter((g) => exercicios.some((e) => e.grupoPrimario === g)),
    exercicios,
    duracaoEstimadaMin: Math.ceil(duracaoSegundos(exercicios) / 60),
  };
}

/** Soma as séries por grupo: 1 para o músculo principal, 0,5 para cada secundário. */
export function calcularVolume(sessoes: Pick<Sessao, 'exercicios'>[]): Partial<Record<GrupoMuscular, number>> {
  const volume: Partial<Record<GrupoMuscular, number>> = {};
  for (const sessao of sessoes) {
    for (const e of sessao.exercicios) {
      volume[e.grupoPrimario] = (volume[e.grupoPrimario] ?? 0) + e.series;
      for (const g of EXERCICIOS_POR_ID[e.exercicioId].gruposSecundarios) {
        volume[g] = (volume[g] ?? 0) + e.series * 0.5;
      }
    }
  }
  return volume;
}

export function montarObservacoes(
  perfil: Perfil,
  volume: Partial<Record<GrupoMuscular, number>>,
  permitidos: Exercicio[],
  sessoes: Pick<Sessao, 'exercicios'>[],
  /** Um plano pronto tem exercícios fixos: mais tempo não muda as séries dele. */
  pronto = false,
): string[] {
  const obs = [
    'Este plano segue diretrizes gerais e não substitui avaliação médica nem de profissional de educação física.',
  ];
  if (perfil.restricoes.length > 0) {
    obs.push(
      'Você informou dor ou lesão. O app retirou exercícios que costumam sobrecarregar essas regiões, mas isso não garante segurança. Busque liberação profissional antes de treinar.',
    );
  }
  if (precisaCautela(perfil)) {
    obs.push(
      'Você informou uma condição de saúde. O plano evita cargas muito altas, mas não foi feito para ela. Mostre este plano ao médico que liberou você e siga a orientação dele.',
    );
  }
  if (perfil.idade >= 60) {
    obs.push('A partir dos 60 anos, faça uma avaliação médica antes de começar.');
  }

  const complementos = perfil.complementos ?? [];
  const nomes = (lista: GrupoMuscular[]) => lista.map((g) => NOME_GRUPO[g]).join(', ');

  const semExercicio = [...GRUPOS_PRINCIPAIS, ...complementos].filter((g) => !permitidos.some((e) => e.grupoPrimario === g));
  if (semExercicio.length > 0) {
    obs.push(`Sem exercício direto compatível com seu equipamento e restrições: ${nomes(semExercicio)}.`);
  }

  const minimo = VOLUME_SEMANAL_ALVO[perfil.nivel].min;
  if (GRUPOS_PRINCIPAIS.filter((g) => !semExercicio.includes(g)).length <= 4) {
    obs.push('Restaram poucos exercícios compatíveis. Este plano é limitado: procure um profissional para adaptar o treino.');
  }
  const abaixo = GRUPOS_PRINCIPAIS.filter((g) => !semExercicio.includes(g) && (volume[g] ?? 0) < minimo);
  if (abaixo.length > 0) {
    obs.push(
      `Abaixo de ${minimo} séries por semana: ${nomes(abaixo)}. ${pronto
        ? 'Um plano montado pelo app distribui melhor as séries.' : 'Mais dias ou minutos podem aumentar esse volume.'}`,
    );
  }
  const maisLonga = Math.max(...sessoes.map((s) => duracaoSegundos(s.exercicios))) / 60;
  if (!pronto && abaixo.length === 0 && maisLonga < perfil.minutosPorTreino * 0.8) {
    obs.push('Os treinos ficaram mais curtos que o seu tempo: as séries da semana já chegam à meta do seu nível.');
  }
  const semTempo = complementos.filter((g) =>
    !semExercicio.includes(g) && !sessoes.some((s) => s.exercicios.some((e) => e.grupoPrimario === g)));
  if (semTempo.length > 0) {
    obs.push(`Não coube no tempo: ${nomes(semTempo)}. Treinos mais longos abrem espaço.`);
  }
  if (perfil.equipamento === 'peso_corporal' && permitidos.some((e) => ['barra_fixa', 'remada_invertida'].includes(e.id))) {
    obs.push('Exercícios na barra exigem uma barra firme e segura.');
  }
  return obs;
}

export function gerarPlano(perfil: Perfil, agora: Date = new Date()): PlanoTreino {
  validarPerfil(perfil);

  const divisao = escolherDivisao(perfil);
  const permitidos = exerciciosPermitidos(perfil);
  const prioridades = perfil.prioridades ?? [];

  const modelos = divisao.sessoes.map((modelo, i) => {
    // Restrições podem eliminar todos os exercícios de um dia. Nesse caso,
    // o dia usa os grupos que ainda têm exercício compatível.
    const viavel = permitidos.some((e) => modelo.grupos.includes(e.grupoPrimario));
    const usado = viavel
      ? modelo
      : { nome: `Treino ${String.fromCharCode(65 + i)} - Adaptado`, grupos: CORPO_A };
    // Músculos em foco recebem tempo antes dos outros.
    const grupos = [
      ...usado.grupos.filter((g) => prioridades.includes(g)),
      ...usado.grupos.filter((g) => !prioridades.includes(g)),
    ];
    return { ...usado, grupos };
  });
  const sessoes = preencherSemana(modelos, perfil, permitidos).map((r, i) => fecharSessao(r, i, prioridades));
  if (sessoes.some((s) => s.exercicios.length === 0)) {
    throw new Error('Sobraram poucos exercícios. Retire algum aparelho ou exercício da lista do que você não quer.');
  }
  const volume = calcularVolume(sessoes);

  return {
    criadoEm: agora.toISOString(),
    objetivo: perfil.objetivo,
    nivel: perfil.nivel,
    divisao: divisao.nome,
    sessoes,
    volumeSemanalPorGrupo: volume,
    observacoes: montarObservacoes(perfil, volume, permitidos, sessoes),
  };
}
