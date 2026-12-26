import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { porDia } from '../domain/progresso';
import type { TreinoFeito } from '../domain/treino';
import { comMaiuscula, dataLonga, nomeDoMes, plural } from '../ui/formatos';
import { entrar, entrarDoLado } from '../ui/movimento';
import { abrirTela } from '../ui/navegar';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { raio } from '../ui/tema';
import { Botao } from './Botao';
import { Calendario } from './Calendario';
import { Folha } from './Folha';
import { Icone } from './Icone';
import { LinhaTreino } from './LinhaTreino';
import { Texto } from './Texto';
import { Toque } from './Toque';

/** Meses contados em sequência, para avançar e voltar com uma soma. */
const mesDe = (ms: number) => new Date(ms).getFullYear() * 12 + new Date(ms).getMonth();
const abrir = (t: TreinoFeito) => abrirTela({ pathname: '/feito/[id]', params: { id: t.id } });

/** O mês em anilhas e, embaixo, os treinos dele. */
export function ProgressoCalendario({ historico }: { historico: TreinoFeito[] }) {
  const { cores } = useTema();
  const styles = useEstilos();
  const ultimo = mesDe(Date.now());
  const primeiro = historico.length ? Math.min(ultimo, mesDe(historico.at(-1)!.inicioMs)) : ultimo;
  const [escolhido, setEscolhido] = useState<{ mes: number; volta: boolean } | null>(null);
  const [noDia, setNoDia] = useState<TreinoFeito[]>([]);
  const dias = useMemo(() => porDia(historico), [historico]);
  const mes = Math.min(ultimo, Math.max(primeiro, escolhido?.mes ?? ultimo));
  const ano = Math.floor(mes / 12);
  const doMes = historico.filter((t) => mesDe(t.inicioMs) === mes);
  const parciais = doMes.filter((t) => t.parcial).length;
  const resumo = doMes.length === 0
    ? 'Nenhum treino registrado'
    : `${doMes.length} ${plural(doMes.length, 'treino', 'treinos')}${parciais ? `, ${parciais} ${plural(parciais, 'parcial', 'parciais')}` : ''}`;

  const seta = (volta: boolean) => {
    const parada = volta ? mes <= primeiro : mes >= ultimo;
    return (
      <Toque
        accessibilityLabel={volta ? 'Mês anterior' : 'Próximo mês'} disabled={parada}
        accessibilityState={{ disabled: parada }}
        onPress={() => setEscolhido({ mes: mes + (volta ? -1 : 1), volta })}
        style={[styles.seta, parada && { opacity: 0.3 }]}
      >
        <Icone nome={volta ? 'voltar' : 'avancar'} cor={cores.tinta} />
      </Toque>
    );
  };

  return (
    <>
      <View style={styles.cartao}>
        <View style={styles.topo}>
          {seta(true)}
          <View style={styles.mes}>
            <Texto tipo="titulo">{comMaiuscula(nomeDoMes(new Date(ano, mes % 12, 1)))}</Texto>
            <Texto tipo="nota" cor={cores.tintaSuave}>{resumo}</Texto>
          </View>
          {seta(false)}
        </View>
        <Animated.View key={mes} entering={escolhido ? entrarDoLado(escolhido.volta) : undefined}>
          <Calendario
            ano={ano} mes={mes % 12} dias={dias}
            aoTocar={(treinos) => (treinos.length === 1 ? abrir(treinos[0]) : setNoDia(treinos))}
          />
        </Animated.View>
      </View>

      {historico.length === 0 && (
        <View style={styles.vazio}>
          <Texto tipo="subtitulo">Seu primeiro treino vai aparecer aqui</Texto>
          <Texto cor={cores.tintaSuave}>Cada treino finalizado vira uma anilha no calendário.</Texto>
          <Botao titulo="Ir para o treino de hoje" onPress={() => router.navigate('/')} />
        </View>
      )}
      {doMes.map((t, i) => (
        <Animated.View key={t.id} entering={i < 10 ? entrar(i) : undefined}>
          <LinhaTreino treino={t} aoTocar={() => abrir(t)} />
        </Animated.View>
      ))}

      <Folha aberta={noDia.length > 0} titulo={noDia[0] ? dataLonga(noDia[0].inicioMs) : ''} aoFechar={() => setNoDia([])}>
        {noDia.map((t) => (
          <LinhaTreino
            key={t.id} treino={t}
            aoTocar={() => {
              setNoDia([]);
              abrir(t);
            }}
          />
        ))}
      </Folha>
    </>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 12, gap: 12, overflow: 'hidden' },
  topo: { flexDirection: 'row', alignItems: 'center' },
  mes: { flex: 1, alignItems: 'center' },
  seta: {
    width: 48, height: 48, borderRadius: raio.m, backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center',
  },
  vazio: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
}));
