// Cópia de segurança em arquivo. O conteúdo vem de fora do app, então tudo é conferido antes de gravar.
import type { Ajustes, DadosSalvos } from '../data/storage';
import { EXERCICIOS_POR_ID } from '../data/exercises';
import { montagemValida } from './carga';
import { gerarPlano, validarPerfil } from './generator';
import { lembreteValido } from './lembrete';
import type { Peso } from './progresso';
import { PERGUNTAS_SAUDE } from './saude';
import { NOME_GRUPO } from './science';
import type { TreinoFeito } from './treino';
import type { Perfil, PlanoTreino, Saude } from './types';

export const VERSAO_COPIA = 1;

export interface Copia {
  app: 'treinocerto';
  versao: number;
  criadaEm: string;
  dados: DadosSalvos | null;
  treinos: TreinoFeito[];
  pesos: Peso[];
  ajustes: Partial<Ajustes>;
}

export function montarCopia(
  conteudo: Pick<Copia, 'dados' | 'treinos' | 'pesos' | 'ajustes'>, agora: Date = new Date(),
): Copia {
  const { tema, somDescanso, lembrete, montagem } = conteudo.ajustes;
  return {
    app: 'treinocerto', versao: VERSAO_COPIA, criadaEm: agora.toISOString(),
    ...conteudo, ajustes: { tema, somDescanso, lembrete, montagem },
  };
}

const dois = (n: number) => String(n).padStart(2, '0');
export const nomeDoArquivo = (d: Date, extensao: 'json' | 'csv' = 'json') =>
  `treinocerto-${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}-${dois(d.getHours())}${dois(d.getMinutes())}.${extensao}`;

type Objeto = Record<string, unknown>;
const objeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null && !Array.isArray(v);
const numero = (v: unknown, min = 0, max = Infinity): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const texto = (v: unknown): v is string => typeof v === 'string';
const umDe = (v: unknown, opcoes: readonly string[]) => texto(v) && opcoes.includes(v);
const listaDe = (v: unknown, serve: (x: unknown) => boolean) => Array.isArray(v) && v.every(serve);
const grupo = (v: unknown) => texto(v) && Object.hasOwn(NOME_GRUPO, v);
const conhecido = (v: unknown) => texto(v) && Object.hasOwn(EXERCICIOS_POR_ID, v);

const prescritoValido = (e: unknown) =>
  objeto(e) && texto(e.exercicioId) && texto(e.nome) && grupo(e.grupoPrimario) && numero(e.series, 1, 50) &&
  umDe(e.unidade, ['repeticoes', 'segundos']) && numero(e.repMin) && numero(e.repMax) &&
  numero(e.descansoSegundos) && numero(e.rirAlvo) && texto(e.dica);

const serieValida = (s: unknown) =>
  objeto(s) && numero(s.cargaKg, 0, 2000) && numero(s.reps, 0, 100000) && numero(s.em) &&
  (s.esforco === undefined || umDe(s.esforco, ['facil', 'bom', 'dificil']));

const treinoValido = (t: unknown) =>
  objeto(t) && texto(t.id) && /^\d+$/.test(t.id) && texto(t.planoId) && texto(t.sessaoId) && texto(t.nome) &&
  numero(t.ordem, 0, 20) && Number.isInteger(t.ordem) && numero(t.inicioMs, 0, 8e15) && numero(t.fimMs, t.inicioMs, 8e15) &&
  typeof t.parcial === 'boolean' &&
  Array.isArray(t.exercicios) && t.exercicios.every((e) =>
    objeto(e) && prescritoValido(e.prescrito) && listaDe(e.series, serieValida) &&
    (e.parada === undefined || umDe(e.parada, ['dor', 'protegido'])));

const saudeValida = (s: unknown): s is Saude =>
  objeto(s) && typeof s.liberacaoMedica === 'boolean' && texto(s.respondidoEm) &&
  listaDe(s.condicoes, (c) => umDe(c, PERGUNTAS_SAUDE.map((p) => p.id)));

function lerPerfil(v: unknown): Perfil {
  const textos = (x: unknown) => x === undefined || listaDe(x, texto);
  const certo = objeto(v) && texto(v.nome) &&
    umDe(v.sexo, ['masculino', 'feminino', 'outro']) &&
    umDe(v.objetivo, ['hipertrofia', 'forca', 'emagrecimento', 'resistencia', 'condicionamento']) &&
    umDe(v.nivel, ['iniciante', 'intermediario', 'avancado']) &&
    umDe(v.equipamento, ['academia_completa', 'halteres', 'peso_corporal']) &&
    listaDe(v.restricoes, (r) => umDe(r, ['joelho', 'ombro', 'lombar', 'cotovelo', 'punho', 'quadril'])) &&
    textos(v.exerciciosEvitados) && textos(v.aparelhosFaltando) &&
    (v.prioridades === undefined || listaDe(v.prioridades, grupo)) &&
    (v.complementos === undefined || listaDe(v.complementos, grupo)) &&
    (v.experiencia === undefined || umDe(v.experiencia, ['nunca', 'ate_6_meses', 'de_6_meses_a_2_anos', 'mais_2_anos'])) &&
    (v.pausa === undefined || umDe(v.pausa, ['treinando', 'ate_1_mes', 'de_1_a_6_meses', 'mais_6_meses'])) &&
    (v.cargasConhecidas === undefined || (objeto(v.cargasConhecidas) && Object.values(v.cargasConhecidas)
      .every((c) => objeto(c) && numero(c.kg, 0, 500) && numero(c.reps, 1, 30))));
  if (!certo) throw new Error('O perfil deste arquivo está incompleto ou foi alterado.');
  const perfil = v as unknown as Perfil;
  validarPerfil(perfil);
  // Sem uma triagem válida, o app volta a perguntar antes de liberar o treino.
  return saudeValida(perfil.saude) ? perfil : { ...perfil, saude: undefined };
}

const planoValido = (p: unknown): p is PlanoTreino =>
  objeto(p) && texto(p.criadoEm) && Number.isFinite(Date.parse(p.criadoEm)) && texto(p.objetivo) &&
  umDe(p.nivel, ['iniciante', 'intermediario', 'avancado']) && texto(p.divisao) && listaDe(p.observacoes, texto) &&
  objeto(p.volumeSemanalPorGrupo) &&
  Object.entries(p.volumeSemanalPorGrupo).every(([g, n]) => grupo(g) && numero(n)) &&
  Array.isArray(p.sessoes) && p.sessoes.length > 0 && p.sessoes.every((s) =>
    objeto(s) && texto(s.id) && texto(s.nome) && numero(s.ordem, 0, 20) && Number.isInteger(s.ordem) &&
    numero(s.duracaoEstimadaMin) && listaDe(s.gruposAlvo, grupo) &&
    Array.isArray(s.exercicios) && s.exercicios.length > 0 &&
    s.exercicios.every((e) => prescritoValido(e) && conhecido((e as Objeto).exercicioId)));

/** Lê e confere o arquivo. Em qualquer problema, explica e não devolve nada pela metade. */
export function lerCopia(conteudo: string): Copia {
  let v: unknown;
  try {
    v = JSON.parse(conteudo.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('Este arquivo não é uma cópia do TreinoCerto.');
  }
  if (!objeto(v) || v.app !== 'treinocerto' || !numero(v.versao, 1)) {
    throw new Error('Este arquivo não é uma cópia do TreinoCerto.');
  }
  if (v.versao > VERSAO_COPIA) throw new Error('Esta cópia foi feita por uma versão mais nova. Atualize o app e tente de novo.');
  if (!texto(v.criadaEm) || !Number.isFinite(Date.parse(v.criadaEm))) throw new Error('A data desta cópia está errada.');
  if (!listaDe(v.treinos, treinoValido)) throw new Error('Há um treino com problema neste arquivo. Nada foi mudado.');
  if (!listaDe(v.pesos, (p) => objeto(p) && numero(p.em, 0, 8e15) && numero(p.kg, 30, 300))) {
    throw new Error('Há um peso com problema neste arquivo. Nada foi mudado.');
  }

  let dados: DadosSalvos | null = null;
  if (v.dados !== null) {
    if (!objeto(v.dados)) throw new Error('O perfil deste arquivo está incompleto ou foi alterado.');
    const perfil = lerPerfil(v.dados.perfil);
    // Se o plano não serve mais, monta outro com o mesmo perfil.
    dados = { perfil, plano: planoValido(v.dados.plano) ? v.dados.plano : gerarPlano(perfil) };
  }

  const a = objeto(v.ajustes) ? v.ajustes : {};
  const ajustes: Partial<Ajustes> = {
    ...(umDe(a.tema, ['sistema', 'claro', 'escuro']) ? { tema: a.tema as Ajustes['tema'] } : {}),
    ...(typeof a.somDescanso === 'boolean' ? { somDescanso: a.somDescanso } : {}),
    ...(lembreteValido(a.lembrete) ? { lembrete: a.lembrete } : {}),
    ...(montagemValida(a.montagem) ? { montagem: a.montagem } : {}),
  };
  return {
    app: 'treinocerto', versao: v.versao, criadaEm: v.criadaEm, dados,
    treinos: v.treinos as TreinoFeito[], pesos: v.pesos as Peso[], ajustes,
  };
}
