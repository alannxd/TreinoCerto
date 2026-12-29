import { Redirect, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvisoSaude } from '../../components/AvisoSaude';
import { BarraDeAnilhas } from '../../components/BarraDeAnilhas';
import { BarrasMusculo } from '../../components/BarrasMusculo';
import { Botao } from '../../components/Botao';
import { EtiquetaTreino } from '../../components/EtiquetaTreino';
import { Faixa } from '../../components/Faixa';
import { Folha } from '../../components/Folha';
import { Icone } from '../../components/Icone';
import { Marca } from '../../components/Marca';
import { Texto } from '../../components/Texto';
import { Toque } from '../../components/Toque';
import { descartarAndamento, salvarDados, salvarTreino } from '../../data/storage';
import { useAndamento, useDadosEditaveis, useHistorico } from '../../data/useDados';
import { gerarPlano } from '../../domain/generator';
import { lembrarCopia, sugerirDias } from '../../domain/progresso';
import { NOME_GRUPO, VOLUME_SEMANAL_ALVO } from '../../domain/science';
import {
  exerciciosFeitos, finalizarTreino, HORAS_PARA_PERGUNTAR, proximaSessao, ultimoFeito,
} from '../../domain/treino';
import type { Sessao } from '../../domain/types';
import { haQuantoTempo } from '../../ui/formatos';
import { entrar } from '../../ui/movimento';
import { abrirTela } from '../../ui/navegar';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { espaco, fontes, raio } from '../../ui/tema';
import { AQUI, corDaSessao, marcaDoTreino, partesDoNome } from '../../ui/textos';

const abrir = (s: Sessao) => abrirTela({ pathname: '/treino/[id]', params: { id: s.id } });

export default function TelaHoje() {
  const { cores, ajustes, mudarAjustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const visivel = useIsFocused();
  const [dados, recarregarDados] = useDadosEditaveis();
  const [historico, recarregarHistorico] = useHistorico();
  const [andamento, recarregarAndamento] = useAndamento();
  const [perguntar, setPerguntar] = useState(false);
  if (!dados) return <Redirect href="/configurar" />;

  const { perfil, plano } = dados;
  const hoje = proximaSessao(plano, historico);
  const destaque = andamento ?? hoje;
  const cor = corDaSessao(destaque);
  const { letra, nome } = partesDoNome(destaque);
  const feitoHoje = historico[0] && haQuantoTempo(historico[0].fimMs) === 'hoje';
  const esquecido = !!andamento && Date.now() - andamento.atualizadoMs > HORAS_PARA_PERGUNTAR * 3600000;

  const foco = perfil.prioridades?.map((g) => NOME_GRUPO[g]).join(' e ') || 'Equilibrado';
  const minimo = VOLUME_SEMANAL_ALVO[plano.nivel].min;

  // Uma volta do plano: os últimos treinos feitos, até completar um de cada.
  const total = plano.sessoes.length;
  const feitos = historico.filter((t) => t.planoId === plano.criadoEm).length;
  const naVolta = feitos % total;

  const novosDias = andamento ? null : sugerirDias(perfil, plano, historico, Date.now(), ajustes.manteveDiasEm);
  const refazer = (dias: number) => {
    const novo = { ...perfil, diasPorSemana: dias };
    salvarDados({ perfil: novo, plano: gerarPlano(novo) });
    recarregarDados();
  };

  const encerrar = (guardar: boolean) => {
    // O fim é a última ação registrada, não a hora em que a pessoa reabriu o app.
    if (andamento && guardar) salvarTreino(finalizarTreino(andamento, andamento.atualizadoMs));
    descartarAndamento();
    setPerguntar(false);
    recarregarAndamento();
    recarregarHistorico();
  };

  const saudacao = andamento
    ? `Seu Treino ${letra} está em andamento.`
    : feitoHoje ? `Treino de hoje feito. O próximo é o ${letra}.` : `Hoje é o Treino ${letra}.`;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={{ paddingBottom: espaco.gg }}>
        {visivel && <StatusBar style="dark" />}
        <View style={[styles.palco, { backgroundColor: cor.fundo, paddingTop: insets.top + espaco.m }]}>
          <Animated.View key={letra} entering={FadeInRight.springify().mass(1).damping(17)} style={styles.gigante}>
            <Texto cor={cor.texto} style={styles.letraGigante} accessible={false}>{marcaDoTreino(destaque)}</Texto>
          </Animated.View>
          <Marca cor={cor.texto} />
          <View style={styles.abertura}>
            <Texto tipo="subtitulo" cor={cor.texto}>{perfil.nome ? `Olá, ${perfil.nome}.` : 'Olá.'}</Texto>
            <Texto tipo="forte" cor={cor.texto}>{saudacao}</Texto>
          </View>
          <View>
            <Texto tipo="destaque" cor={cor.texto} style={styles.nome}>{nome}</Texto>
            <Texto tipo="forte" cor={cor.texto}>
              {andamento
                ? `${exerciciosFeitos(andamento)} de ${andamento.exercicios.length} exercícios`
                : `${hoje.exercicios.length} exercícios, ${hoje.duracaoEstimadaMin} min`}
            </Texto>
          </View>
          <Toque
            accessibilityLabel={andamento ? `Continuar Treino ${letra}` : `Abrir Treino ${letra}, ${nome}`}
            onPress={() => (!andamento ? abrir(hoje) : esquecido ? setPerguntar(true) : abrirTela('/aovivo'))}
            style={[styles.play, { backgroundColor: cor.texto }]}
          >
            <Texto tipo="titulo" cor={cor.fundo} style={{ flex: 1 }}>{andamento ? 'Continuar' : 'Ver treino'}</Texto>
            <Icone nome="tocar" cor={cor.fundo} tamanho={26} />
          </Toque>
          <View style={{ gap: 6 }}>
            <Texto tipo="nota" cor={cor.texto}>
              {naVolta === 0 ? `Uma volta do plano tem ${total} treinos` : `${naVolta} de ${total} treinos desta volta`}
            </Texto>
            <BarraDeAnilhas
              cor={cor.texto} fundo={cor.fundo} altura={34} rotulo={`${naVolta} de ${total} treinos desta volta do plano`}
              partes={plano.sessoes.map((s, i) => ({ progresso: i < naVolta ? 1 : 0, atual: i === naVolta }))}
            />
          </View>
        </View>

        <View style={styles.conteudo}>
          <AvisoSaude perfil={perfil} />

          {novosDias && (
            <Animated.View entering={entrar(0)} style={styles.ajuste}>
              <Texto tipo="titulo">Um plano do tamanho da sua rotina?</Texto>
              <Texto>
                Seu plano tem {perfil.diasPorSemana} dias, e nas duas últimas semanas você treinou menos que isso.
                Posso montar um plano de {novosDias} dias, com as séries distribuídas para essa rotina.
              </Texto>
              <Botao titulo={`Refazer para ${novosDias} dias`} onPress={() => refazer(novosDias)} />
              <Botao
                titulo={`Manter ${perfil.diasPorSemana} dias`} secundario
                onPress={() => mudarAjustes({ manteveDiasEm: Date.now() })}
              />
              <Texto tipo="nota" cor={cores.tintaSuave}>
                Refazer começa um plano novo no Treino A. Seu histórico e suas cargas continuam.
              </Texto>
            </Animated.View>
          )}

          {!novosDias && lembrarCopia(historico, ajustes.ultimaCopiaEm, ajustes.adiouCopiaEm) && (
            <Animated.View entering={entrar(0)} style={styles.ajuste}>
              <Texto tipo="titulo">Guarde os seus {historico.length} treinos</Texto>
              <Texto>Eles existem só {AQUI}. Uma cópia de segurança leva um minuto e evita perder tudo.</Texto>
              <Botao titulo="Fazer cópia" onPress={() => abrirTela('/copia')} />
              <Botao titulo="Agora não" secundario onPress={() => mudarAjustes({ adiouCopiaEm: Date.now() })} />
            </Animated.View>
          )}

          <Animated.View entering={entrar(0)}>
            <Toque accessibilityLabel={`Mudar foco. Agora: ${foco}`} onPress={() => abrirTela('/foco')} style={styles.linha}>
              <View style={{ flex: 1 }}>
                <Texto tipo="nota" cor={cores.tintaSuave}>Foco do plano</Texto>
                <Texto tipo="subtitulo">{foco}</Texto>
              </View>
              <Texto tipo="subtitulo" cor={cores.marcaTexto}>Mudar</Texto>
            </Toque>
          </Animated.View>

          <Texto tipo="titulo" style={{ marginTop: espaco.m }}>Seus treinos</Texto>
          {plano.sessoes.map((s, i) => {
            const partes = partesDoNome(s);
            const ultimo = ultimoFeito(plano, historico, s.id);
            return (
              <Animated.View key={s.id} entering={entrar(i + 1)}>
                <Toque accessibilityLabel={`Treino ${partes.letra}, ${partes.nome}`} onPress={() => abrir(s)} style={styles.linha}>
                  <EtiquetaTreino sessao={s} />
                  <View style={{ flex: 1 }}>
                    <Texto tipo="subtitulo">{partes.nome}</Texto>
                    <Texto tipo="nota" cor={cores.tintaSuave}>
                      {ultimo ? `Feito ${haQuantoTempo(ultimo.fimMs)}${ultimo.parcial ? ', parcial' : ''}` : 'Ainda não feito'}
                    </Texto>
                  </View>
                  <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
                </Toque>
              </Animated.View>
            );
          })}

          <Toque
            accessibilityLabel="Planos e treinos prontos" onPress={() => abrirTela('/prontos')}
            style={[styles.linha, { marginTop: espaco.p }]}
          >
            <Icone nome="lista" cor={cores.tinta} />
            <View style={{ flex: 1 }}>
              <Texto tipo="subtitulo">Planos e treinos prontos</Texto>
              <Texto tipo="nota" cor={cores.tintaSuave}>Troque de plano ou faça um treino diferente só hoje</Texto>
            </View>
            <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
          </Toque>

          <Texto tipo="titulo" style={{ marginTop: espaco.m }}>Séries por músculo</Texto>
          <Texto cor={cores.tintaSuave}>
            Previsto por semana. O traço marca {minimo}, o mínimo sugerido para o seu nível.
          </Texto>
          <View style={styles.painel}>
            <BarrasMusculo series={plano.volumeSemanalPorGrupo} minimo={minimo} />
          </View>

          <View style={styles.aviso}>
            <Icone nome="alerta" cor={cores.tinta} />
            <Texto style={{ flex: 1 }}>
              {perfil.restricoes.length > 0
                ? 'Você marcou dor ou lesão. Busque liberação profissional antes de treinar.'
                : 'Sentiu dor? Pare o exercício e procure um profissional.'}
            </Texto>
          </View>
        </View>

        <Folha aberta={perguntar} titulo="Treino esquecido?" aoFechar={() => setPerguntar(false)}>
          {andamento && (
            <>
              <Texto>
                Você parou este treino {haQuantoTempo(andamento.atualizadoMs)}, há mais de {HORAS_PARA_PERGUNTAR} horas.
              </Texto>
              {exerciciosFeitos(andamento) > 0 && (
                <Botao titulo="Finalizar com o que foi feito" onPress={() => encerrar(true)} />
              )}
              <Botao
                titulo="Continuar treinando" secundario
                onPress={() => {
                  setPerguntar(false);
                  abrirTela('/aovivo');
                }}
              />
              <Botao titulo="Descartar treino" secundario onPress={() => encerrar(false)} />
            </>
          )}
        </Folha>
      </ScrollView>
      <Faixa lado="topo" cor={cor.fundo} />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  palco: { paddingHorizontal: 20, paddingBottom: 20, gap: 18, overflow: 'hidden' },
  gigante: { position: 'absolute', right: -14, top: 20 },
  letraGigante: { fontFamily: fontes.gigante, fontSize: 380, lineHeight: 400, opacity: 0.13 },
  abertura: { gap: 2 },
  nome: { fontSize: 62, lineHeight: 74 },
  play: {
    flexDirection: 'row', alignItems: 'center', minHeight: 66, borderRadius: raio.m, paddingHorizontal: 20,
  },
  conteudo: { padding: espaco.m, gap: 10 },
  linha: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, minHeight: 72,
    backgroundColor: cores.cartao, borderRadius: raio.m,
  },
  ajuste: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
  painel: { backgroundColor: cores.cartao, borderRadius: raio.m, padding: espaco.m, gap: 10 },
  aviso: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: espaco.m,
    backgroundColor: cores.aviso, borderRadius: raio.m,
  },
}));
