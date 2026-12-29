import { router, Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarraDeAnilhas } from '../components/BarraDeAnilhas';
import { Botao } from '../components/Botao';
import { Opcoes } from '../components/Opcoes';
import { PerguntasSaude } from '../components/PerguntasSaude';
import { Texto } from '../components/Texto';
import { VersaoWeb } from '../components/VersaoWeb';
import { APARELHOS, type Aparelho } from '../data/aparelhos';
import { EXERCICIOS_POR_ID } from '../data/exercises';
import { anotarPeso, carregarDados, salvarDados } from '../data/storage';
import { usaHalter } from '../domain/carga';
import { exerciciosPermitidos, gerarPlano, nivelPor, validarPerfil } from '../domain/generator';
import { montarPronto, planoProntoDe } from '../domain/prontos';
import { montarSaude, respostasDe } from '../domain/saude';
import type {
  Equipamento, Experiencia, GrupoMuscular, Nivel, Objetivo, Pausa, Perfil, Restricao, Sexo,
} from '../domain/types';
import { entrarDoLado } from '../ui/movimento';
import { abrirTela } from '../ui/navegar';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, fontes, raio } from '../ui/tema';
import {
  alternarFoco, AQUI, COMPLEMENTOS, EQUIPAMENTOS, EXPERIENCIAS, GRUPOS, MAX_FOCOS, NIVEIS, OBJETIVOS, PAUSAS, RESTRICOES, rotulo, SEXOS,
} from '../ui/textos';

const DIAS = [2, 3, 4, 5, 6].map((n) => ({ valor: n, rotulo: String(n) }));
const MINUTOS = [30, 45, 60, 75, 90, 120].map((n) => ({ valor: n, rotulo: `${n} min` }));
const ETAPAS = ['Sobre você', 'Sua saúde', 'O que você busca', 'Sua rotina', 'Ajuste fino'];
const ULTIMA = ETAPAS.length - 1;

/** Exercícios principais, em que mais gente sabe a carga que usa. */
const COM_CARGA = [
  'supino_reto_barra', 'supino_reto_halter', 'puxada_frente', 'agachamento_livre', 'leg_press',
  'levantamento_terra', 'desenvolvimento_halter', 'remada_halter', 'agachamento_goblet', 'stiff_halter',
];
const MAX_CARGAS = 6;

/** Perfis antigos só tinham o nível. */
const EXPERIENCIA_DO_NIVEL: Record<Nivel, Experiencia> = {
  iniciante: 'ate_6_meses', intermediario: 'de_6_meses_a_2_anos', avancado: 'mais_2_anos',
};

/** Aceita vírgula decimal. Campo vazio vira NaN, que a validação recusa. */
const paraNumero = (texto: string) =>
  texto.trim() === '' ? NaN : Number(texto.trim().replace(',', '.'));
const paraTexto = (n: number) => String(n).replace('.', ',');

const alternar = <T,>(lista: T[], item: T) =>
  lista.includes(item) ? lista.filter((x) => x !== item) : [...lista, item];

type CargaDigitada = { kg: string; reps: string };

/** Ignora linhas vazias e recusa linhas pela metade ou fora de faixa. */
function lerCargas(digitadas: Record<string, CargaDigitada>, ids: string[]): Perfil['cargasConhecidas'] {
  const cargas: NonNullable<Perfil['cargasConhecidas']> = {};
  for (const id of ids) {
    const d = digitadas[id];
    if (!d || (d.kg.trim() === '' && d.reps.trim() === '')) continue;
    const kg = paraNumero(d.kg);
    const reps = paraNumero(d.reps);
    if (!(kg > 0 && kg <= 500) || !(Number.isInteger(reps) && reps >= 1 && reps <= 30)) {
      throw new Error(`${EXERCICIOS_POR_ID[id].nome}: informe a carga (até 500 kg) e as repetições (1 a 30).`);
    }
    cargas[id] = { kg, reps };
  }
  return cargas;
}

export default function TelaConfigurar() {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [salvo] = useState(() => carregarDados()?.perfil);
  const [pronto] = useState(() => {
    const plano = carregarDados()?.plano;
    return plano && planoProntoDe(plano);
  });
  const [manter, setManter] = useState(true);
  const [etapa, setEtapa] = useState(0);
  const [erro, setErro] = useState('');
  const [voltou, setVoltou] = useState(false);

  const [nome, setNome] = useState(salvo?.nome ?? '');
  const [idade, setIdade] = useState(salvo ? String(salvo.idade) : '');
  const [altura, setAltura] = useState(salvo ? String(salvo.alturaCm) : '');
  const [peso, setPeso] = useState(salvo ? paraTexto(salvo.pesoKg) : '');
  const [sexo, setSexo] = useState<Sexo>(salvo?.sexo ?? 'outro');
  const [respostas, setRespostas] = useState(() => respostasDe(salvo?.saude));
  const [liberacao, setLiberacao] = useState(salvo?.saude?.liberacaoMedica ?? false);
  const [restricoes, setRestricoes] = useState<Restricao[]>(salvo?.restricoes ?? []);
  const [objetivo, setObjetivo] = useState<Objetivo>(salvo?.objetivo ?? 'hipertrofia');
  const [experiencia, setExperiencia] = useState<Experiencia>(
    salvo?.experiencia ?? (salvo ? EXPERIENCIA_DO_NIVEL[salvo.nivel] : 'nunca'),
  );
  const [pausa, setPausa] = useState<Pausa>(salvo?.pausa ?? 'treinando');
  const [dias, setDias] = useState(salvo?.diasPorSemana ?? 3);
  const [minutos, setMinutos] = useState(salvo?.minutosPorTreino ?? 60);
  const [equipamento, setEquipamento] = useState<Equipamento>(salvo?.equipamento ?? 'academia_completa');
  const [faltando, setFaltando] = useState<Aparelho[]>(salvo?.aparelhosFaltando ?? []);
  const [prioridades, setPrioridades] = useState<GrupoMuscular[]>(salvo?.prioridades ?? []);
  const [complementos, setComplementos] = useState<GrupoMuscular[]>(salvo?.complementos ?? []);
  const [evitados, setEvitados] = useState<string[]>(salvo?.exerciciosEvitados ?? []);
  const [verEvitados, setVerEvitados] = useState(false);
  const [cargas, setCargas] = useState<Record<string, CargaDigitada>>(() =>
    Object.fromEntries(Object.entries(salvo?.cargasConhecidas ?? {})
      .map(([id, c]) => [id, { kg: paraTexto(c.kg), reps: String(c.reps) }])));

  const pausaReal = experiencia === 'nunca' ? 'treinando' : pausa;
  const nivel = nivelPor(experiencia, pausaReal);

  const perfil: Perfil = {
    nome: nome.trim(),
    idade: paraNumero(idade),
    alturaCm: paraNumero(altura),
    pesoKg: paraNumero(peso),
    sexo, objetivo, nivel, equipamento, restricoes, experiencia, prioridades, complementos,
    pausa: pausaReal,
    saude: montarSaude(respostas, sexo, liberacao) ?? undefined,
    diasPorSemana: dias,
    minutosPorTreino: minutos,
    exerciciosEvitados: evitados,
    // Quem não treina em academia já não recebe exercícios de aparelho.
    aparelhosFaltando: equipamento === 'halteres' ? [] : faltando,
  };
  const comEvitados = exerciciosPermitidos({ ...perfil, exerciciosEvitados: [] });
  const permitidos = exerciciosPermitidos(perfil).map((e) => e.id);
  const paraCarga = experiencia === 'nunca' ? [] : COM_CARGA.filter((id) => permitidos.includes(id)).slice(0, MAX_CARGAS);
  const aparelhos = equipamento === 'peso_corporal' ? APARELHOS.filter((a) => a.valor === 'barra_fixa') : APARELHOS;

  const irPara = useCallback((nova: number) => {
    setErro('');
    setVoltou(nova < etapa);
    setEtapa(nova);
  }, [etapa]);

  // No Android, o botão voltar retorna uma etapa antes de sair da tela.
  useEffect(() => {
    if (etapa === 0) return;
    const escuta = BackHandler.addEventListener('hardwareBackPress', () => {
      irPara(etapa - 1);
      return true;
    });
    return () => escuta.remove();
  }, [etapa, irPara]);

  const avancar = () => {
    try {
      validarPerfil(perfil);
      if (etapa === 1 && !perfil.saude) throw new Error('Responda todas as perguntas de saúde.');
      if (etapa < ULTIMA) {
        irPara(etapa + 1);
        return;
      }
      const completo = { ...perfil, cargasConhecidas: lerCargas(cargas, paraCarga) };
      if (pronto && manter) {
        const montado = montarPronto(pronto, completo);
        if (!montado.ok) throw new Error(`${montado.motivo} Escolha um plano montado pelo app.`);
        salvarDados({ perfil: { ...completo, diasPorSemana: pronto.dias }, plano: montado.valor });
      } else {
        salvarDados({ perfil: completo, plano: gerarPlano(completo) });
      }
      if (completo.pesoKg !== salvo?.pesoKg) anotarPeso(completo.pesoKg);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível gerar o treino.');
      return;
    }
    router.dismissTo('/');
  };

  const campo = (
    titulo: string, valor: string, mudar: (t: string) => void, teclado: 'default' | 'number-pad' | 'decimal-pad',
    leitura = titulo,
  ) => (
    <View style={[styles.campo, teclado !== 'default' && styles.campoNumero]}>
      <Texto tipo="forte">{titulo}</Texto>
      <TextInput
        accessibilityLabel={leitura}
        style={[styles.entrada, teclado !== 'default' && styles.entradaNumero]}
        value={valor}
        onChangeText={mudar}
        keyboardType={teclado}
      />
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: `Etapa ${etapa + 1} de ${ETAPAS.length}`, headerBackVisible: !!salvo }} />
      <View style={styles.progresso}>
        <BarraDeAnilhas
          cor={cores.tinta} fundo={cores.fundo} altura={26} rotulo={`Etapa ${etapa + 1} de ${ETAPAS.length}`}
          partes={ETAPAS.map((_, i) => ({ 
            progresso: i < etapa ? 1 : 0, cor: cores.marca, atual: i === etapa,
          }))}
        />
      </View>
      <ScrollView
        key={etapa}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Animated.View entering={entrarDoLado(voltou)} style={styles.conteudo}>
        <Texto tipo="destaque">{ETAPAS[etapa]}</Texto>

        {etapa === 0 && (
          <>
            {!salvo && <VersaoWeb />}
            {campo('Como quer ser chamado? (opcional)', nome, setNome, 'default')}
            <View style={styles.linha}>
              {campo('Idade', idade, setIdade, 'number-pad')}
              {campo('Altura (cm)', altura, setAltura, 'number-pad')}
              {campo('Peso (kg)', peso, setPeso, 'decimal-pad')}
            </View>
            <Opcoes titulo="Sexo" opcoes={SEXOS} selecionados={[sexo]} aoTocar={setSexo} />
            <View style={styles.teste}>
              <Texto tipo="forte">Versão de teste</Texto>
              <Texto>
                Os treinos ainda não foram revisados por um profissional de educação física. Comece leve e pare se sentir dor.
              </Texto>
            </View>
            <Texto cor={cores.tintaSuave}>O app é para maiores de 18 anos. Seus dados ficam só {AQUI}.</Texto>
            {!salvo && (
              <Botao titulo="Já uso o app: restaurar cópia" secundario onPress={() => abrirTela('/copia')} />
            )}
          </>
        )}

        {etapa === 1 && (
          <>
            <PerguntasSaude
              sexo={sexo} respostas={respostas}
              aoResponder={(id, valor) => {
                setErro('');
                setRespostas((r) => ({ ...r, [id]: valor }));
              }}
              liberacao={liberacao} aoLiberar={setLiberacao}
            />
            <Opcoes
              titulo="Dor ou lesão em alguma região?" opcoes={RESTRICOES} selecionados={restricoes} multipla
              aoTocar={(r) => setRestricoes((l) => alternar(l, r))}
            />
            <Texto cor={cores.tintaSuave}>
              O app tira exercícios que costumam sobrecarregar as regiões marcadas. Não marque nada se não tiver.
            </Texto>
          </>
        )}

        {etapa === 2 && (
          <>
            <Opcoes titulo="Objetivo" opcoes={OBJETIVOS} selecionados={[objetivo]} aoTocar={setObjetivo} lista />
            <Opcoes
              titulo="Há quanto tempo você treina?" opcoes={EXPERIENCIAS} selecionados={[experiencia]}
              aoTocar={setExperiencia}
            />
            {experiencia !== 'nunca' && (
              <Opcoes titulo="Está parado há quanto tempo?" opcoes={PAUSAS} selecionados={[pausa]} aoTocar={setPausa} />
            )}
            <Texto cor={cores.tintaSuave}>Seu plano será de nível {rotulo(NIVEIS, nivel).toLowerCase()}.</Texto>
          </>
        )}

        {etapa === 3 && (
          <>
            <Opcoes titulo="Dias por semana" opcoes={DIAS} selecionados={[dias]} aoTocar={setDias} />
            <Opcoes titulo="Tempo por treino" opcoes={MINUTOS} selecionados={[minutos]} aoTocar={setMinutos} />
            <Opcoes titulo="Equipamento" opcoes={EQUIPAMENTOS} selecionados={[equipamento]} aoTocar={setEquipamento} />
            {equipamento !== 'halteres' && (
              <Opcoes
                titulo="Falta algum destes?" opcoes={aparelhos} selecionados={faltando} multipla
                aoTocar={(a) => setFaltando((l) => alternar(l, a))}
              />
            )}
          </>
        )}

        {etapa === ULTIMA && (
          <>
            <Texto cor={cores.tintaSuave}>Tudo aqui é opcional. Se preferir, monte o treino direto.</Texto>
            {pronto && (
              <Opcoes
                titulo="Qual plano você quer?" lista selecionados={[manter ? 'manter' : 'novo']}
                opcoes={[
                  { valor: 'manter', rotulo: `Continuar com ${pronto.nome}`, ajuda: `${pronto.dias} dias por semana, com o perfil atualizado` },
                  { valor: 'novo', rotulo: 'Montado pelo app', ajuda: `${dias} dias por semana, com foco e complementos` },
                ]}
                aoTocar={(v) => setManter(v === 'manter')}
              />
            )}
            <Opcoes
              titulo={`Quer focar em alguma região? (até ${MAX_FOCOS})`}
              opcoes={GRUPOS} selecionados={prioridades} multipla
              aoTocar={(g) => setPrioridades((l) => alternarFoco(l, g))}
            />
            <Opcoes
              titulo="Quer incluir também?"
              opcoes={COMPLEMENTOS} selecionados={complementos} multipla
              aoTocar={(g) => setComplementos((l) => alternar(l, g))}
            />
            {paraCarga.length > 0 && (
              <View style={{ gap: 12 }}>
                <Texto tipo="subtitulo">Cargas que você já usa</Texto>
                <Texto cor={cores.tintaSuave}>
                  O app começa um pouco abaixo. Com barra, conte o peso dela. Com halteres, informe o peso de um só.
                </Texto>
                {paraCarga.map((id) => {
                  const e = EXERCICIOS_POR_ID[id];
                  const c = cargas[id] ?? { kg: '', reps: '' };
                  const mudar = (m: Partial<CargaDigitada>) => setCargas((l) => ({ ...l, [id]: { ...c, ...m } }));
                  return (
                    <View key={id} style={styles.carga}>
                      <Texto tipo="forte">{e.nome}</Texto>
                      <View style={styles.linha}>
                        {campo(usaHalter(e) ? 'kg por halter' : 'kg', c.kg, (kg) => mudar({ kg }), 'decimal-pad', `${e.nome}: kg`)}
                        {campo('Repetições', c.reps, (reps) => mudar({ reps }), 'number-pad', `${e.nome}: repetições`)}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
            {verEvitados ? (
              <Opcoes
                titulo="Toque no que você não quer fazer"
                opcoes={comEvitados.map((e) => ({ valor: e.id, rotulo: e.nome }))}
                selecionados={evitados} multipla aoTocar={(id) => setEvitados((l) => alternar(l, id))}
              />
            ) : (
              <Botao
                titulo={evitados.length > 0 ? `Exercícios que não quero (${evitados.length})` : 'Tem exercício que não quer fazer?'}
                secundario onPress={() => setVerEvitados(true)}
              />
            )}
          </>
        )}
        </Animated.View>
      </ScrollView>
      <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
        {erro !== '' && <Texto tipo="forte" cor={cores.erro} accessibilityRole="alert">{erro}</Texto>}
        <View style={styles.botoes}>
          {etapa > 0 && <Botao titulo="Voltar" secundario flex={1} onPress={() => irPara(etapa - 1)} />}
          <Botao titulo={etapa < ULTIMA ? 'Continuar' : 'Montar meu treino'} flex={2} onPress={avancar} />
        </View>
      </View>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  teste: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m, gap: 4 },
  progresso: { paddingHorizontal: espaco.m, paddingVertical: 10 },
  conteudo: { padding: espaco.m, gap: espaco.g },
  linha: { flexDirection: 'row', gap: 12 },
  campo: { gap: espaco.p },
  campoNumero: { flex: 1 },
  entrada: {
    minHeight: 54, minWidth: 0, borderWidth: 1.5, borderColor: cores.borda, borderRadius: raio.p,
    paddingHorizontal: 12, fontFamily: fontes.corpo, fontSize: 17, color: cores.tinta, backgroundColor: cores.cartao,
  },
  entradaNumero: { fontFamily: fontes.titulo, fontSize: 26 },
  carga: { gap: espaco.p, borderTopWidth: 1, borderTopColor: cores.borda, paddingTop: 12 },
  rodape: {
    paddingHorizontal: espaco.m, paddingTop: 12, gap: espaco.p, backgroundColor: cores.fundo,
    borderTopWidth: 1, borderTopColor: cores.borda,
  },
  botoes: { flexDirection: 'row', gap: 10 },
}));
