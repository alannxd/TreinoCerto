import Svg, { Path } from 'react-native-svg';

// Ícones desenhados numa grade de 24 x 24, todos em traço.
const CAMINHOS = {
  treinos: 'M8 12h8M5.5 7v10M8 5v14M16 5v14M18.5 7v10M3 10v4M21 10v4',
  exercicios: 'M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 6l4 4h8l4-4M9.5 10v5L8 21M14.5 10v5l1.5 6M9.5 15h5',
  perfil: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c.6-4.4 3.6-7 8-7s7.4 2.6 8 7',
  avancar: 'M9 5l7 7-7 7',
  voltar: 'M15 5l-7 7 7 7',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l5 5',
  pausar: 'M8 5v14M16 5v14',
  tocar: 'M8 5l11 7-11 7V5Z',
  mais: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  certo: 'M4 12.500l5.500 5.500L20 7',
  fechar: 'M6 6l12 12M18 6 6 18',
  lista: 'M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1',
  trocar: 'M4 8h15l-4-4M20 16H5l4 4',
  progresso: 'M4 20h16M7 16v-3M12 16V5M17 16V9',
  relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
  ajuda: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .9-1 1.700M12 17v.1',
  editar: 'M4 20l1-4L16.5 4.500l3 3L8 19l-4 1ZM14 7l3 3',
  trofeu: 'M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4c0 3 1.500 4.500 4.300 4.500M16 6h4c0 3-1.500 4.500-4.300 4.500M12 13v7M8 20h8',
  alerta: 'M12 4 2.500 20h19L12 4ZM12 10v5M12 17.500v.1',
} as const;

export type NomeIcone = keyof typeof CAMINHOS;

export function Icone({ nome, cor, tamanho = 24 }: { nome: NomeIcone; cor: string; tamanho?: number }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
      <Path
        d={CAMINHOS[nome]}
        stroke={cor}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={nome === 'tocar' ? cor : 'none'}
      />
    </Svg>
  );
}
