// Rótulos e formatações usados em mais de uma tela.
import { Platform } from 'react-native';
import type { Opcao } from '../components/Opcoes';
import type {
  Equipamento, Esforco, ExercicioPrescrito, Experiencia, GrupoMuscular, Nivel, Objetivo, Pausa, Restricao, Sessao, Sexo,
} from '../domain/types';
import { COMPLEMENTARES, GRUPOS_PRINCIPAIS, NOME_GRUPO } from '../domain/science';
import { ANILHAS } from './tema';

/** Onde os dados moram, para completar frases. */
export const AQUI = Platform.OS === 'web' ? 'neste navegador' : 'neste celular';

export const GRUPOS: Opcao<GrupoMuscular>[] =
  GRUPOS_PRINCIPAIS.map((g) => ({ valor: g, rotulo: NOME_GRUPO[g] }));

const ONDE_FICA: Partial<Record<GrupoMuscular, string>> = {
  adutores: 'Adutores (dentro da coxa)', abdutores: 'Abdutores (lado do quadril)',
};
export const COMPLEMENTOS: Opcao<GrupoMuscular>[] =
  COMPLEMENTARES.map((g) => ({ valor: g, rotulo: ONDE_FICA[g] ?? NOME_GRUPO[g] }));

export const MAX_FOCOS = 2;
/** Marca ou desmarca. Ao passar do limite, sai o mais antigo. */
export const alternarFoco = (lista: GrupoMuscular[], g: GrupoMuscular) =>
  (lista.includes(g) ? lista.filter((x) => x !== g) : [...lista, g]).slice(-MAX_FOCOS);

export const SEXOS: Opcao<Sexo>[] = [
  { valor: 'feminino', rotulo: 'Feminino' },
  { valor: 'masculino', rotulo: 'Masculino' },
  { valor: 'outro', rotulo: 'Outro' },
];
export const OBJETIVOS: Opcao<Objetivo>[] = [
  { valor: 'hipertrofia', rotulo: 'Ganhar massa', ajuda: '6 a 12 repetições, descanso médio' },
  { valor: 'forca', rotulo: 'Ganhar força', ajuda: 'Cargas altas, poucas repetições' },
  { valor: 'emagrecimento', rotulo: 'Emagrecer', ajuda: 'Preserva massa magra. A dieta faz a maior parte' },
  { valor: 'resistencia', rotulo: 'Resistência', ajuda: 'Muitas repetições, descanso curto' },
  { valor: 'condicionamento', rotulo: 'Condicionamento', ajuda: '10 a 15 repetições, ritmo contínuo' },
];
export const NIVEIS: Opcao<Nivel>[] = [
  { valor: 'iniciante', rotulo: 'Iniciante' },
  { valor: 'intermediario', rotulo: 'Intermediário' },
  { valor: 'avancado', rotulo: 'Avançado' },
];
export const EXPERIENCIAS: Opcao<Experiencia>[] = [
  { valor: 'nunca', rotulo: 'Nunca treinei' },
  { valor: 'ate_6_meses', rotulo: 'Até 6 meses' },
  { valor: 'de_6_meses_a_2_anos', rotulo: '6 meses a 2 anos' },
  { valor: 'mais_2_anos', rotulo: 'Mais de 2 anos' },
];
export const PAUSAS: Opcao<Pausa>[] = [
  { valor: 'treinando', rotulo: 'Estou treinando' },
  { valor: 'ate_1_mes', rotulo: 'Até 1 mês' },
  { valor: 'de_1_a_6_meses', rotulo: '1 a 6 meses' },
  { valor: 'mais_6_meses', rotulo: 'Mais de 6 meses' },
];
export const ESFORCOS: { valor: Esforco; rotulo: string; ajuda: string }[] = [
  { valor: 'facil', rotulo: 'Fácil', ajuda: 'sobrou muito' },
  { valor: 'bom', rotulo: 'Bom', ajuda: 'sobrou pouco' },
  { valor: 'dificil', rotulo: 'Difícil', ajuda: 'no limite' },
];
export const EQUIPAMENTOS: Opcao<Equipamento>[] = [
  { valor: 'academia_completa', rotulo: 'Academia completa' },
  { valor: 'halteres', rotulo: 'Halteres e banco' },
  { valor: 'peso_corporal', rotulo: 'Peso do corpo' },
];
export const RESTRICOES: Opcao<Restricao>[] = [
  { valor: 'joelho', rotulo: 'Joelho' },
  { valor: 'ombro', rotulo: 'Ombro' },
  { valor: 'lombar', rotulo: 'Lombar' },
  { valor: 'cotovelo', rotulo: 'Cotovelo' },
  { valor: 'punho', rotulo: 'Punho' },
  { valor: 'quadril', rotulo: 'Quadril' },
];

export const DIAS_DA_SEMANA: Opcao<number>[] = [
  { valor: 1, rotulo: 'Seg' }, { valor: 2, rotulo: 'Ter' }, { valor: 3, rotulo: 'Qua' }, { valor: 4, rotulo: 'Qui' },
  { valor: 5, rotulo: 'Sex' }, { valor: 6, rotulo: 'Sáb' }, { valor: 0, rotulo: 'Dom' },
];

export function rotulo<T extends string | number>(opcoes: Opcao<T>[], valor: T): string {
  return opcoes.find((o) => o.valor === valor)?.rotulo ?? String(valor);
}

/** "Treino A - Superior" vira letra "A" e nome "Superior". */
export function partesDoNome(s: Pick<Sessao, 'nome'>): { letra: string; nome: string } {
  const [prefixo, ...resto] = s.nome.split(' - ');
  return { letra: prefixo.replace('Treino ', ''), nome: resto.join(' - ') };
}

/** Letra para as etiquetas pequenas. Um treino fora do plano não tem letra. */
export function marcaDoTreino(s: Pick<Sessao, 'nome'>): string {
  const { letra } = partesDoNome(s);
  return letra.length === 1 ? letra : '+';
}

export const corDaSessao = (s: Pick<Sessao, 'ordem'>) => ANILHAS[s.ordem % ANILHAS.length];

/** "6 a 12", ou só "5" quando o número é fixo. */
export const faixa = (e: Pick<ExercicioPrescrito, 'repMin' | 'repMax'>) =>
  (e.repMin === e.repMax ? String(e.repMin) : `${e.repMin} a ${e.repMax}`);

export const seriesEReps = (e: ExercicioPrescrito) =>
  `${e.series} x ${faixa(e)}${e.unidade === 'segundos' ? ' s' : ''}`;

/** 150 vira "2 min 30 s". */
export function tempo(segundos: number): string {
  const min = Math.floor(segundos / 60);
  const s = segundos % 60;
  if (min === 0) return `${s} s`;
  return s === 0 ? `${min} min` : `${min} min ${s} s`;
}
