import type { ErrorBoundaryProps } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { AMEIXA, espaco, LARANJA, MAGNESIO, raio } from '../ui/tema';

/** Última proteção: aparece se uma tela quebrar. Não usa o tema nem as fontes, que podem ser a causa. */
export function Falha({ error, retry }: ErrorBoundaryProps) {
  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo} accessibilityRole="header">Algo deu errado</Text>
      <Text style={styles.texto}>
        Seus treinos continuam guardados. Se acontecer de novo, feche o app, abra outra vez e mande uma foto
        desta tela para quem passou o app para você.
      </Text>
      <Pressable accessibilityRole="button" onPress={retry} style={styles.botao}>
        <Text style={styles.textoBotao}>Tentar de novo</Text>
      </Pressable>
      <Text style={styles.detalhe}>{error.message}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: AMEIXA },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: espaco.g, gap: espaco.m },
  titulo: { color: MAGNESIO, fontSize: 32, fontWeight: '800' },
  texto: { color: MAGNESIO, fontSize: 17, lineHeight: 25 },
  botao: { minHeight: 58, borderRadius: raio.m, backgroundColor: LARANJA, alignItems: 'center', justifyContent: 'center' },
  textoBotao: { color: AMEIXA, fontSize: 18, fontWeight: '700' },
  detalhe: { color: MAGNESIO, fontSize: 13, opacity: 0.8 },
});
