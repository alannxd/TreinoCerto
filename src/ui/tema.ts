// Identidade do TreinoCerto. O conceito está em docs/IDENTIDADE.md:
// uma barra carregada que se dobra e vira um sinal de certo.
export interface Cores {
  fundo: string;
  cartao: string;
  /** Texto principal. Também serve de fundo de item selecionado, com texto na cor `fundo`. */
  tinta: string;
  tintaSuave: string;
  borda: string;
  /** Preenchimento da marca, sempre com texto AMEIXA. */
  marca: string;
  /** Laranja legível como texto e ícone sobre o fundo do tema. */
  marcaTexto: string;
  /** Painel escuro nos dois temas, com texto branco. */
  painel: string;
  aviso: string;
  erro: string;
}

/** A cor escura da marca. É o texto sobre qualquer cor viva, nos dois temas. */
export const AMEIXA = '#1C1226';
/** Branco levemente lilás, como magnésio. */
export const MAGNESIO = '#F6F2FA';
export const LARANJA = '#FF5A36';

export const coresClaro: Cores = {
  fundo: '#F2EFF6',
  cartao: '#FFFFFF',
  tinta: AMEIXA,
  tintaSuave: '#5F5370',
  borda: '#DAD2E5',
  marca: LARANJA,
  marcaTexto: '#B8300E',
  painel: AMEIXA,
  aviso: '#FFE7A8',
  erro: '#B3141F',
};

export const coresEscuro: Cores = {
  fundo: '#130C1B',
  cartao: '#231932',
  tinta: MAGNESIO,
  tintaSuave: '#B9AEC8',
  borda: '#43355A',
  marca: LARANJA,
  marcaTexto: '#FF8263',
  painel: '#2E2142',
  aviso: '#46360F',
  erro: '#FF8A92',
};

/** Cor de cada treino. Todas aceitam texto ameixa com contraste acima de 4,5:1. */
export const ANILHAS = [
  { fundo: LARANJA, texto: AMEIXA },
  { fundo: '#7F9BFF', texto: AMEIXA },
  { fundo: '#FFC83D', texto: AMEIXA },
  { fundo: '#3CC986', texto: AMEIXA },
  { fundo: '#B9A0FF', texto: AMEIXA },
  { fundo: '#FF9CC2', texto: AMEIXA },
];

/** Mistura duas cores em uma cor sólida. Evita transparência onde uma peça passa sobre outra. */
export function misturar(cor: string, fundo: string, quanto: number): string {
  const canal = (i: number) => {
    const [a, b] = [cor, fundo].map((c) => parseInt(c.slice(i, i + 2), 16));
    return Math.round(b + (a - b) * quanto).toString(16).padStart(2, '0');
  };
  return `#${canal(1)}${canal(3)}${canal(5)}`;
}

export const fontes = {
  gigante: 'BigShoulders_900Black',
  titulo: 'BigShoulders_800ExtraBold',
  tituloMedio: 'BigShoulders_700Bold',
  corpo: 'HankenGrotesk_400Regular',
  corpoMedio: 'HankenGrotesk_500Medium',
  corpoForte: 'HankenGrotesk_600SemiBold',
};

export const espaco = { pp: 4, p: 8, m: 16, g: 24, gg: 32 };
export const raio = { p: 8, m: 12, g: 20 };

/** Paleta das demonstrações, sempre sobre fundo escuro. */
export const coresDemo = {
  fundo: AMEIXA,
  primario: LARANJA,
  secundario: '#FFB59F',
} as const;
