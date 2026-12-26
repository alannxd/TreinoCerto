import { Tabs } from 'expo-router';
import { BarraDeAbas } from '../../components/BarraDeAbas';
import { useTema } from '../../ui/TemaContexto';

export default function Abas() {
  const { cores } = useTema();
  return (
    <Tabs
      tabBar={(props) => <BarraDeAbas {...props} />}
      screenOptions={{ headerShown: false, animation: 'shift', sceneStyle: { backgroundColor: cores.fundo } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoje' }} />
      <Tabs.Screen name="exercicios" options={{ title: 'Exercícios' }} />
      <Tabs.Screen name="progresso" options={{ title: 'Progresso' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
