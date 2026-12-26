// Triagem de saúde antes do primeiro treino. As perguntas são próprias do app:
// não são um questionário validado e precisam da revisão de um profissional antes de abrir ao público.
import type { CondicaoSaude, Perfil, Saude, Sexo } from './types';

export const IDADE_MINIMA = 18;

export const PERGUNTAS_SAUDE: { id: CondicaoSaude; pergunta: string; resumo: string }[] = [
  { id: 'coracao', pergunta: 'Você tem doença do coração ou pressão alta?', resumo: 'Coração ou pressão alta' },
  { id: 'dor_peito', pergunta: 'Sente dor ou aperto no peito, em repouso ou ao se esforçar?', resumo: 'Dor no peito' },
  { id: 'tontura', pergunta: 'Teve desmaio ou tontura forte nos últimos 12 meses?', resumo: 'Desmaio ou tontura' },
  { id: 'gravidez', pergunta: 'Está grávida ou teve bebê nos últimos 6 meses?', resumo: 'Gravidez ou pós-parto' },
  {
    id: 'outra',
    pergunta: 'Tem outra doença, cirurgia recente ou orientação médica que limite exercícios?',
    resumo: 'Outra condição ou orientação médica',
  },
];

export type RespostasSaude = Partial<Record<CondicaoSaude, boolean>>;

export const perguntasPara = (sexo: Sexo) =>
  PERGUNTAS_SAUDE.filter((p) => p.id !== 'gravidez' || sexo !== 'masculino');

/** Devolve null enquanto faltar resposta: silêncio nunca vale como "não". */
export function montarSaude(
  respostas: RespostasSaude, sexo: Sexo, liberacaoMedica: boolean, agora: Date = new Date(),
): Saude | null {
  const perguntas = perguntasPara(sexo);
  if (perguntas.some((p) => respostas[p.id] === undefined)) return null;
  const condicoes = perguntas.filter((p) => respostas[p.id]).map((p) => p.id);
  return {
    condicoes,
    liberacaoMedica: condicoes.length > 0 && liberacaoMedica,
    respondidoEm: agora.toISOString(),
  };
}

export function respostasDe(saude: Saude | undefined): RespostasSaude {
  if (!saude) return {};
  return Object.fromEntries(PERGUNTAS_SAUDE.map((p) => [p.id, saude.condicoes.includes(p.id)]));
}

/** 'ok' é a única situação em que o app deixa começar um treino. */
export function situacaoSaude(perfil: Perfil): 'ok' | 'responder' | 'sem_liberacao' | 'menor' {
  if (perfil.idade < IDADE_MINIMA) return 'menor';
  if (!perfil.saude) return 'responder';
  return perfil.saude.condicoes.length > 0 && !perfil.saude.liberacaoMedica ? 'sem_liberacao' : 'ok';
}

/** Com condição de saúde, mesmo liberada, o plano evita cargas muito altas. */
export const precisaCautela = (perfil: Perfil) => (perfil.saude?.condicoes.length ?? 0) > 0;
