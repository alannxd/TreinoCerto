import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Botao } from '../components/Botao';
import { Faixa } from '../components/Faixa';
import { Folha } from '../components/Folha';
import { Texto } from '../components/Texto';
import { enviarArquivo, escolherArquivo, PODE_ESCOLHER_PASTA, salvarEmPasta } from '../data/arquivo';
import { pedirPermissao } from '../data/avisos';
import {
  carregarAndamento, carregarDados, carregarHistorico, carregarPesos, juntarPesos, salvarDados, salvarTreino,
} from '../data/storage';
import { lerCopia, montarCopia, nomeDoArquivo, type Copia } from '../domain/copia';
import { montarPlanilha } from '../domain/planilha';
import { dataMedia, haQuantoTempo, plural } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { AQUI } from '../ui/textos';

const contar = (n: number) => `${n} ${plural(n, 'treino', 'treinos')}`;

export default function TelaCopia() {
  const { cores, ajustes, mudarAjustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [tem] = useState(() => ({
    dados: carregarDados(), treinos: carregarHistorico(), andamento: carregarAndamento(),
  }));
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState<{ texto: string; erro?: boolean } | null>(null);
  const [lida, setLida] = useState<Copia | null>(null);
  const [enviada, setEnviada] = useState(false);

  /** Um arquivo por vez, e todo erro vira uma mensagem na tela. */
  const tentar = async (tarefa: () => Promise<void>) => {
    if (ocupado) return;
    setOcupado(true);
    setMensagem(null);
    try {
      await tarefa();
    } catch (e) {
      setMensagem({ texto: e instanceof Error ? e.message : 'Não deu certo. Tente de novo.', erro: true });
    } finally {
      setOcupado(false);
    }
  };

  const montar = (): [string, string] => [
    nomeDoArquivo(new Date()),
    JSON.stringify(montarCopia({ dados: tem.dados, treinos: tem.treinos, pesos: carregarPesos(), ajustes })),
  ];
  const guardada = (texto: string) => {
    mudarAjustes({ ultimaCopiaEm: Date.now() });
    setMensagem({ texto });
  };

  const enviar = () => tentar(async () => {
    if (!await enviarArquivo(...montar())) return;
    // O celular não informa se o envio terminou. Só a pessoa sabe se a cópia chegou.
    if (PODE_ESCOLHER_PASTA) setEnviada(true);
    else guardada('Cópia pronta. Confira onde ela ficou.');
  });
  const salvarNaPasta = () => tentar(async () => {
    if (await salvarEmPasta(...montar())) guardada('Cópia salva na pasta escolhida.');
  });

  const enviarPlanilha = () => tentar(async () => {
    await enviarArquivo(nomeDoArquivo(new Date(), 'csv'), montarPlanilha(tem.treinos), 'text/csv');
  });

  const abrir = () => tentar(async () => {
    const texto = await escolherArquivo();
    if (texto !== null) setLida(lerCopia(texto));
  });

  const restaurar = (copia: Copia) => {
    setLida(null);
    try {
      // O perfil vai por último: se algo falhar antes, é só repetir.
      copia.treinos.forEach(salvarTreino);
      juntarPesos([...copia.pesos, ...carregarPesos()]);
      if (copia.dados) salvarDados(copia.dados);
      mudarAjustes(copia.ajustes);
      // Em um celular novo, o lembrete da cópia ainda não tem permissão para avisar.
      if (copia.ajustes.lembrete?.ativo) pedirPermissao().catch(() => {});
    } catch {
      setMensagem({ texto: 'Não foi possível gravar tudo. Libere espaço e tente de novo.', erro: true });
      return;
    }
    if (copia.dados || tem.dados) router.dismissTo('/');
    else setMensagem({ texto: 'Treinos recuperados. Agora volte e preencha o seu perfil.' });
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + espaco.g }]}>
        <Texto tipo="destaque">Cópia de segurança</Texto>
        <Texto cor={cores.tintaSuave}>
          Seus dados ficam só {AQUI}.{' '}
          {Platform.OS === 'web'
            ? 'Se os dados do site forem apagados, só uma cópia traz tudo de volta. Ela também leva tudo para outro aparelho.'
            : 'Se ele for perdido ou o app for apagado, só uma cópia traz tudo de volta.'}
        </Texto>
        {mensagem && (
          <View style={mensagem.erro ? styles.erro : styles.certo}>
            <Texto tipo="forte" cor={mensagem.erro ? cores.erro : cores.tinta} accessibilityRole="alert">{mensagem.texto}</Texto>
          </View>
        )}

        {tem.dados && (
          <View style={styles.cartao}>
            <Texto tipo="titulo">Guardar</Texto>
            <Texto>
              A cópia leva seu perfil, o plano, {contar(tem.treinos.length)} e os pesos anotados.{' '}
              {ajustes.ultimaCopiaEm ? `A última foi feita ${haQuantoTempo(ajustes.ultimaCopiaEm)}.` : 'Você ainda não fez nenhuma.'}
            </Texto>
            <Botao
              titulo={PODE_ESCOLHER_PASTA ? 'Enviar para outro app' : 'Guardar cópia'} disabled={ocupado}
              onPress={enviar}
            />
            {PODE_ESCOLHER_PASTA && (
              <>
                <Botao
                  titulo="Salvar em uma pasta" secundario disabled={ocupado}
                  onPress={salvarNaPasta}
                />
                <Texto tipo="nota" cor={cores.tintaSuave}>
                  O Android não aceita a pasta Download direto. Crie uma pasta dentro dela.
                </Texto>
              </>
            )}
            <Texto tipo="nota" cor={cores.tintaSuave}>
              O arquivo não tem senha e inclui suas respostas de saúde. Guarde em um lugar só seu, fora deste aparelho.
            </Texto>
          </View>
        )}

        <View style={styles.cartao}>
          <Texto tipo="titulo">Restaurar</Texto>
          {tem.andamento ? (
            <Texto>Você tem um treino em andamento. Finalize ou descarte antes de restaurar.</Texto>
          ) : (
            <>
              <Texto>Escolha o arquivo da cópia. Você confere o conteúdo antes de confirmar.</Texto>
              <Botao titulo="Escolher arquivo" secundario disabled={ocupado} onPress={abrir} />
            </>
          )}
        </View>

        {tem.treinos.length > 0 && (
          <View style={styles.cartao}>
            <Texto tipo="titulo">Planilha</Texto>
            <Texto>
              Seus treinos em um arquivo CSV, uma linha por série. Abre no Excel e no Google Planilhas, e serve para
              mostrar a um professor. Não leva suas respostas de saúde.
            </Texto>
            <Botao titulo="Exportar planilha" secundario disabled={ocupado} onPress={enviarPlanilha} />
            <Texto tipo="nota" cor={cores.tintaSuave}>A planilha não substitui a cópia: o app não lê esse arquivo de volta.</Texto>
          </View>
        )}

        <Folha aberta={enviada} titulo="A cópia chegou?" aoFechar={() => setEnviada(false)}>
          <Texto>Confira no app que você escolheu, como o Drive. O celular não avisa se o envio deu certo.</Texto>
          <Botao
            titulo="Sim, está guardada" icone="certo"
            onPress={() => {
              setEnviada(false);
              guardada('Cópia guardada.');
            }}
          />
          <Botao titulo="Não chegou" secundario onPress={() => setEnviada(false)} />
        </Folha>

        <Folha aberta={!!lida} titulo="Restaurar esta cópia?" aoFechar={() => setLida(null)}>
          {lida && (
            <>
              <Texto>
                Feita em {dataMedia(Date.parse(lida.criadaEm))}
                {lida.dados?.perfil.nome ? `, de ${lida.dados.perfil.nome}` : ''}, com {contar(lida.treinos.length)}.
              </Texto>
              {tem.dados && (
                <Texto>
                  Os treinos do arquivo se juntam aos que já estão aqui.
                  {lida.dados ? ' O perfil e o plano daqui são trocados pelos do arquivo. Isso não dá para desfazer.' : ''}
                </Texto>
              )}
              <Botao titulo="Restaurar" onPress={() => restaurar(lida)} />
              <Botao titulo="Cancelar" secundario onPress={() => setLida(null)} />
            </>
          )}
        </Folha>
      </ScrollView>
      <Faixa lado="base" />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: 12 },
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
  certo: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m },
  erro: { backgroundColor: cores.cartao, borderRadius: raio.m, padding: espaco.m, borderWidth: 2, borderColor: cores.erro },
}));
