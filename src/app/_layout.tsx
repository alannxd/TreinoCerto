import { BigShoulders_700Bold } from '@expo-google-fonts/big-shoulders/700Bold';
import { BigShoulders_800ExtraBold } from '@expo-google-fonts/big-shoulders/800ExtraBold';
import { BigShoulders_900Black } from '@expo-google-fonts/big-shoulders/900Black';
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold';
import { useFonts } from 'expo-font';
import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Abertura } from '../components/Abertura';
import { agendarLembretes } from '../data/avisos';
import { iniciarOffline } from '../data/offline';
import { carregarDados, salvarDados } from '../data/storage';
import { planoComSumido, refazerPlano } from '../domain/prontos';
import { TemaProvider, useTema } from '../ui/TemaContexto';
import { fontes } from '../ui/tema';
import { useTeclado } from '../ui/useTeclado';

export { Falha as ErrorBoundary } from '../components/Falha';

/** Um link direto na web também abre o Início por baixo, para o botão voltar existir. */
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

function repararPlano(): void {
  try {
    const dados = carregarDados();
    if (dados && planoComSumido(dados.plano)) {
      salvarDados({ ...dados, plano: refazerPlano(dados.plano, dados.perfil) });
    }
  } catch (e) {
    // O app abre mesmo assim. As telas que não usam o plano continuam valendo.
    console.warn('Plano:', e);
  }
}

function Telas() {
  // Antes de qualquer tela ler o plano.
  useState(repararPlano);
  const { cores, escuro, ajustes } = useTema();
  const teclado = useTeclado();

  // Evita um clarão branco entre telas no modo escuro.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(cores.fundo).catch(() => {});
  }, [cores.fundo]);

  useEffect(iniciarOffline, []);

  // Roda ao abrir, ao mudar os ajustes e ao restaurar uma cópia.
  useEffect(() => agendarLembretes(ajustes.lembrete), [ajustes.lembrete]);

  return (
    <>
      <StatusBar style={escuro ? 'light' : 'dark'} />
      <NavigationBar style={escuro ? 'light' : 'dark'} />
      <View style={{ flex: 1, backgroundColor: cores.fundo, paddingBottom: teclado }}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.fundo },
          headerTintColor: cores.tinta,
          headerTitleStyle: { fontFamily: fontes.tituloMedio, fontSize: 22 },
          headerShadowVisible: false,
          animation: 'ios_from_right',
          headerBackTitle: 'Voltar',
          contentStyle: { backgroundColor: cores.fundo },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Início' }} />
        <Stack.Screen name="configurar" options={{ title: 'Seu perfil' }} />
        <Stack.Screen name="treino/[id]" options={{ title: 'Treino' }} />
        <Stack.Screen name="exercicio/[id]" options={{ title: 'Como fazer' }} />
        <Stack.Screen name="aovivo" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
        <Stack.Screen
          name="feito/[id]"
          options={({ route }) => ({
            title: 'Treino feito',
            // Do fim do treino para o resumo, a cor é a mesma: só o conteúdo muda.
            animation: (route.params as { novo?: string } | undefined)?.novo ? 'fade' : 'ios_from_right',
          })}
        />
        <Stack.Screen name="foco" options={{ title: 'Foco' }} />
        <Stack.Screen name="lembretes" options={{ title: 'Lembretes' }} />
        <Stack.Screen name="prontos" options={{ title: 'Prontos' }} />
        <Stack.Screen name="pronto/[id]" options={{ title: 'Pronto' }} />
        <Stack.Screen name="barra" options={{ title: 'Barra e anilhas' }} />
        <Stack.Screen name="copia" options={{ title: 'Seus dados' }} />
        <Stack.Screen name="saude" options={{ title: 'Saúde' }} />
      </Stack>
      </View>
      <Abertura />
    </>
  );
}

export default function Layout() {
  const [prontas, erro] = useFonts({
    BigShoulders_700Bold, BigShoulders_800ExtraBold, BigShoulders_900Black,
    HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold,
  });

  useEffect(() => {
    if (prontas || erro) SplashScreen.hideAsync();
  }, [prontas, erro]);

  if (!prontas && !erro) return null;
  return <TemaProvider><Telas /></TemaProvider>;
}
