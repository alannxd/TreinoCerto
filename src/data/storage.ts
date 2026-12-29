// Tudo que o app guarda. Nada sai do celular.
import type { Montagem } from '../domain/carga';
import type { Lembrete } from '../domain/lembrete';
import { inicioDoDia, type Peso } from '../domain/progresso';
import type { TreinoEmAndamento, TreinoFeito } from '../domain/treino';
import type { Perfil, PlanoTreino } from '../domain/types';
import { kv } from './kv';

const CHAVE_DADOS = 'treinocerto:v1';
const CHAVE_ANDAMENTO = 'treinocerto:andamento';
const CHAVE_AJUSTES = 'treinocerto:ajustes';
const CHAVE_PESOS = 'treinocerto:pesos';
/** Um registro por treino: gravar um novo nunca reescreve os antigos. */
const PREFIXO_TREINO = 'treinocerto:treino:';

export interface DadosSalvos {
  perfil: Perfil;
  plano: PlanoTreino;
}

export type EscolhaTema = 'sistema' | 'claro' | 'escuro';
export interface Ajustes {
  tema: EscolhaTema;
  somDescanso: boolean;
  lembrete?: Lembrete;
  /** Barra e anilhas da academia da pessoa. Ausente: barra de 20 kg e todas as anilhas. */
  montagem?: Montagem;
  /** Quando a pessoa preferiu manter o número de dias do plano. */
  manteveDiasEm?: number;
  ultimaCopiaEm?: number;
  /** Quando a pessoa deixou o lembrete da cópia para depois. */
  adiouCopiaEm?: number;
}

/** Último valor lido de cada chave. O mesmo texto devolve o mesmo objeto, que ninguém deve alterar. */
const lidos = new Map<string, { texto: string; valor: unknown }>();

function lerJson<T>(chave: string): T | null {
  const texto = kv.ler(chave);
  if (!texto) return null;
  const antes = lidos.get(chave);
  if (antes?.texto === texto) return antes.valor as T;
  try {
    const valor = JSON.parse(texto) as T;
    lidos.set(chave, { texto, valor });
    return valor;
  } catch {
    return null;
  }
}

export const carregarDados = () => lerJson<DadosSalvos>(CHAVE_DADOS);

/** Perfil e plano vão na mesma chave para nunca ficarem dessincronizados. */
export const salvarDados = (dados: DadosSalvos) => kv.gravar(CHAVE_DADOS, JSON.stringify(dados));

export const carregarAndamento = () => lerJson<TreinoEmAndamento>(CHAVE_ANDAMENTO);
export const salvarAndamento = (t: TreinoEmAndamento) => kv.gravar(CHAVE_ANDAMENTO, JSON.stringify(t));
export const descartarAndamento = () => kv.apagar(CHAVE_ANDAMENTO);

/** Do mais novo para o mais antigo. */
export function carregarHistorico(): TreinoFeito[] {
  return kv.chaves()
    .filter((c) => c.startsWith(PREFIXO_TREINO))
    .flatMap((c) => lerJson<TreinoFeito>(c) ?? [])
    .sort((a, b) => b.inicioMs - a.inicioMs);
}
export const salvarTreino = (t: TreinoFeito) => kv.gravar(PREFIXO_TREINO + t.id, JSON.stringify(t));
export const apagarTreino = (id: string) => kv.apagar(PREFIXO_TREINO + id);

const SEM_PESOS: Peso[] = [];
/** Do mais antigo para o mais novo, no máximo um por dia. */
export const carregarPesos = () => lerJson<Peso[]>(CHAVE_PESOS) ?? SEM_PESOS;

/** Junta as listas. No mesmo dia, vale o que vier por último em `novos`. */
export function juntarPesos(novos: Peso[]): void {
  const porDia = new Map([...carregarPesos(), ...novos].map((p) => [inicioDoDia(p.em), p]));
  kv.gravar(CHAVE_PESOS, JSON.stringify([...porDia.values()].sort((a, b) => a.em - b.em)));
}
export const apagarPeso = (em: number) =>
  kv.gravar(CHAVE_PESOS, JSON.stringify(carregarPesos().filter((p) => p.em !== em)));

/** Anota o peso de hoje e atualiza o perfil. O plano não muda. */
export function anotarPeso(kg: number, agora = Date.now()): void {
  juntarPesos([{ em: agora, kg }]);
  const dados = carregarDados();
  if (dados) salvarDados({ ...dados, perfil: { ...dados.perfil, pesoKg: kg } });
}

export const carregarAjustes = (): Ajustes => ({
  tema: 'sistema',
  somDescanso: true,
  ...lerJson<Partial<Ajustes>>(CHAVE_AJUSTES),
});
export const salvarAjustes = (a: Ajustes) => kv.gravar(CHAVE_AJUSTES, JSON.stringify(a));
