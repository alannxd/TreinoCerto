import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { anotarPeso, apagarPeso } from '../data/storage';
import { usePesos } from '../data/useDados';
import {
  evolucao, exerciciosComEvolucao, inicioDoDia, medidaDe, semanas, seriesPorMusculo, somarDias, type Medida, type Ponto,
} from '../domain/progresso';
import { VOLUME_SEMANAL_ALVO } from '../domain/science';
import type { TreinoFeito } from '../domain/treino';
import type { Perfil, PlanoTreino } from '../domain/types';
import { dataCurta, dataMedia, numero, plural } from '../ui/formatos';
import { comUnidade, leituraCarga, leituraEvolucao, leituraFrequencia, leituraPeso } from '../ui/leituras';
import { entrar } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { raio } from '../ui/tema';
import { BarrasMusculo } from './BarrasMusculo';
import { Botao } from './Botao';
import { Folha } from './Folha';
import { CartaoGrafico, GraficoColunas, GraficoLinha } from './Grafico';
import { Passador } from './Passador';
import { Texto } from './Texto';
import { Toque } from './Toque';

/** Limite de pontos em uma linha, para continuar legível. */
const MAXIMO_PONTOS = 30;
/** A partir de 10.000 kg, o eixo inteiro passa para toneladas. */
const eixoDeCarga = (maior: number) => (n: number) => (maior >= 10000 ? `${numero(n / 1000)} t` : numero(n));

const paraLinha = (pontos: Ponto[], medida: Medida) => pontos.map((p) => ({
  em: p.em, curto: dataCurta(p.em), longo: dataMedia(p.em), valor: p.valor, texto: comUnidade(p.valor, medida),
}));

interface Props {
  historico: TreinoFeito[];
  perfil: Perfil;
  plano: PlanoTreino;
}

/** Os cinco gráficos, cada um com uma frase sobre os números da pessoa e outra sobre o que ele mede. */
export function ProgressoGraficos({ historico, perfil, plano }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const [pesos, recarregarPesos] = usePesos();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [escolher, setEscolher] = useState(false);
  const [anotar, setAnotar] = useState(false);
  const [peso, setPeso] = useState(perfil.pesoKg);

  const lista = useMemo(() => semanas(historico, Date.now()), [historico]);
  const exercicios = useMemo(() => exerciciosComEvolucao(historico), [historico]);
  const musculos = useMemo(() => seriesPorMusculo(historico, somarDias(inicioDoDia(Date.now()), -6)), [historico]);
  const minimo = VOLUME_SEMANAL_ALVO[plano.nivel].min;
  const noMinimo = Object.values(musculos).filter((n) => n >= minimo).length;

  const exercicio = exercicios.find((e) => e.id === escolhido) ?? exercicios[0];
  const medida = exercicio ? medidaDe(exercicio.id) : 'kg';
  const pontos = useMemo(
    () => (exercicio ? evolucao(historico, exercicio.id).slice(-MAXIMO_PONTOS) : []), [historico, exercicio],
  );
  const pontosPeso = pesos.map((p) => ({ em: p.em, valor: p.kg })).slice(-MAXIMO_PONTOS);
  const ultimoPeso = pesos.at(-1);
  const pesoErrado = peso < 30 || peso > 300;

  const porSemana = (valor: (s: (typeof lista)[number]) => number, texto: (n: number) => string) =>
    lista.map((s, i) => ({
      curto: dataCurta(s.inicioMs),
      longo: i === lista.length - 1 ? 'Esta semana, até agora' : `Semana de ${dataMedia(s.inicioMs)}`,
      valor: valor(s), texto: texto(valor(s)),
    }));
  const frequencia = porSemana((s) => s.dias, (n) => `${n} ${plural(n, 'dia', 'dias')}`);
  const cargas = porSemana((s) => s.cargaKg, (n) => `${numero(Math.round(n))} kg`);
  const linhaExercicio = paraLinha(pontos, medida);
  const linhaPeso = paraLinha(pontosPeso, 'kg');

  return (
    <>
      {lista.length === 0 && (
        <View style={styles.vazio}>
          <Texto tipo="subtitulo">Os gráficos começam no primeiro treino</Texto>
          <Texto cor={cores.tintaSuave}>
            Aqui você vai ver sua frequência, sua força por exercício, as séries por músculo e a carga da semana.
          </Texto>
        </View>
      )}

      {lista.length > 0 && (
        <Animated.View entering={entrar(0)}>
          <CartaoGrafico
            titulo="Frequência" dados={frequencia} leitura={leituraFrequencia(lista, perfil.diasPorSemana)}
            explicacao="Dias com treino em cada semana, de segunda a domingo. Manter a regularidade importa mais que um plano perfeito."
          >
            <GraficoColunas
              dados={frequencia} formatarEixo={numero} inteiro
              referencia={{ valor: perfil.diasPorSemana, nome: `${perfil.diasPorSemana} dias, o seu plano de hoje` }}
            />
          </CartaoGrafico>
        </Animated.View>
      )}

      {exercicio && (
        <Animated.View entering={entrar(1)}>
          <CartaoGrafico
            titulo={medida === 'kg' ? 'Força estimada' : 'Evolução por exercício'} dados={linhaExercicio}
            leitura={leituraEvolucao(pontos, medida)}
            explicacao={medida === 'kg'
              ? 'Junta a carga e as repetições da melhor série de cada treino em um número só. Serve para comparar você com você. Não tente levantar esse peso.'
              : `Mostra ${medida === 'reps' ? 'as repetições' : 'os segundos'} da melhor série de cada treino. Carga extra não entra na conta.`}
          >
            <Toque
              accessibilityLabel={`Exercício: ${exercicio.nome}. Trocar`} onPress={() => setEscolher(true)}
              disabled={exercicios.length < 2} style={styles.seletor}
            >
              <Texto tipo="forte" style={{ flex: 1 }}>{exercicio.nome}</Texto>
              {exercicios.length > 1 && <Texto tipo="forte" cor={cores.marcaTexto}>Trocar</Texto>}
            </Toque>
            <GraficoLinha key={exercicio.id} dados={linhaExercicio} formatarEixo={numero} />
          </CartaoGrafico>
        </Animated.View>
      )}

      {lista.length > 0 && (
        <>
          <Animated.View entering={entrar(2)}>
            <CartaoGrafico
              titulo="Séries por músculo"
              leitura={noMinimo === 0
                ? `Nos últimos 7 dias, nenhum músculo chegou a ${minimo} séries ainda.`
                : `Nos últimos 7 dias, ${noMinimo} ${plural(noMinimo, 'músculo chegou', 'músculos chegaram')} a ${minimo} séries.`}
              explicacao={`O traço marca ${minimo} séries, o mínimo sugerido para o seu nível em uma semana cheia.`}
            >
              <BarrasMusculo series={musculos} minimo={minimo} />
            </CartaoGrafico>
          </Animated.View>
          <Animated.View entering={entrar(3)}>
            <CartaoGrafico
              titulo="Carga da semana" dados={cargas} leitura={leituraCarga(lista)}
              explicacao="Soma de carga vezes repetições. Mostra quanto trabalho você fez e muda conforme os exercícios. Mais nem sempre é melhor."
            >
              <GraficoColunas dados={cargas} formatarEixo={eixoDeCarga(Math.max(...cargas.map((c) => c.valor)))} />
            </CartaoGrafico>
          </Animated.View>
        </>
      )}

      <Animated.View entering={entrar(4)}>
        <CartaoGrafico
          titulo="Peso corporal" dados={linhaPeso}
          leitura={pontosPeso.length ? leituraPeso(pontosPeso) : 'Anote seu peso quando quiser acompanhar. É opcional.'}
          explicacao="O peso oscila durante o dia. Prefira o mesmo horário e olhe a tendência, não um dia só."
        >
          {linhaPeso.length > 0 && <GraficoLinha dados={linhaPeso} formatarEixo={numero} />}
          <Botao
            titulo="Anotar peso" icone="mais" secundario
            onPress={() => {
              setPeso(ultimoPeso?.kg ?? perfil.pesoKg);
              setAnotar(true);
            }}
          />
        </CartaoGrafico>
      </Animated.View>

      <Folha aberta={escolher} titulo="Escolha o exercício" aoFechar={() => setEscolher(false)}>
        {exercicios.map((e) => {
          const ativo = e.id === exercicio?.id;
          return (
            <Toque
              key={e.id} accessibilityState={{ selected: ativo }}
              onPress={() => {
                setEscolhido(e.id);
                setEscolher(false);
              }}
              style={[styles.opcao, ativo && { backgroundColor: cores.tinta }]}
            >
              <Texto tipo="forte" cor={ativo ? cores.fundo : cores.tinta}>{e.nome}</Texto>
              <Texto tipo="nota" cor={ativo ? cores.fundo : cores.tintaSuave}>
                {e.vezes} {plural(e.vezes, 'registro', 'registros')}
              </Texto>
            </Toque>
          );
        })}
      </Folha>

      <Folha aberta={anotar} titulo="Seu peso hoje" aoFechar={() => setAnotar(false)}>
        <Passador rotulo="Peso (kg)" valor={peso} passo={0.1} aoMudar={setPeso} />
        {pesoErrado && <Texto tipo="forte" cor={cores.erro}>O peso deve estar entre 30 e 300 kg.</Texto>}
        {ultimoPeso && inicioDoDia(ultimoPeso.em) === inicioDoDia(Date.now()) && (
          <Texto cor={cores.tintaSuave}>Você já anotou hoje. Salvar troca o valor.</Texto>
        )}
        <Botao
          titulo="Salvar" icone="certo" disabled={pesoErrado}
          onPress={() => {
            anotarPeso(peso);
            recarregarPesos();
            setAnotar(false);
          }}
        />
        {ultimoPeso && (
          <Botao
            titulo={`Apagar o de ${dataMedia(ultimoPeso.em)}`} secundario
            onPress={() => {
              apagarPeso(ultimoPeso.em);
              recarregarPesos();
              setAnotar(false);
            }}
          />
        )}
      </Folha>
    </>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  vazio: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
  seletor: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: raio.m, backgroundColor: cores.fundo,
  },
  opcao: { minHeight: 60, justifyContent: 'center', paddingHorizontal: 14, borderRadius: raio.m, backgroundColor: cores.cartao },
}));
