import { StyleSheet, View } from 'react-native';
import { guardarTudo, useOffline } from '../data/offline.web';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { raio } from '../ui/tema';
import { Botao } from './Botao';
import { Texto } from './Texto';

const IPHONE = typeof navigator !== 'undefined'
  // O iPad se apresenta como Mac, mas tem tela de toque.
  && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

/** Como instalar a versão web e o que ela não faz. Antes do cadastro, só o convite para instalar. */
export function VersaoWeb({ completo = false }: { completo?: boolean }) {
  const { cores } = useTema();
  const styles = useEstilos();
  const { situacao, progresso, instalar, instalado } = useOffline();
  if (situacao === 'ausente' || (instalado && !completo)) return null;

  return (
    <View style={styles.cartao}>
      <Texto tipo="subtitulo">{completo ? 'Versão web' : 'Instale antes de começar'}</Texto>
      {!instalado && (
        <>
          {IPHONE ? (
            <Texto>
              No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Abra pelo ícone novo: no iPhone,
              o que você preencher aqui não passa para lá.
            </Texto>
          ) : instalar ? (
            <Texto>O TreinoCerto abre como um app, sem a barra do navegador.</Texto>
          ) : (
            <Texto>No menu do navegador, escolha Instalar app ou Adicionar à tela inicial.</Texto>
          )}
          {instalar && <Botao titulo="Instalar" onPress={instalar} />}
        </>
      )}
      <Texto tipo="forte" accessibilityLiveRegion="polite">
        {situacao === 'pronto'
          ? 'Pronto para usar sem internet.'
          : situacao === 'baixando'
            ? `Guardando para usar sem internet: ${Math.round(progresso * 100)}%`
            : 'Faltam alguns vídeos para usar sem internet.'}
      </Texto>
      {situacao === 'parado' && <Botao titulo="Baixar o que falta" secundario onPress={guardarTudo} />}
      {completo && (
        <>
          <Texto>O aviso de fim do descanso toca só com o app aberto na tela. Durante o treino, a tela fica acesa.</Texto>
          <Texto>
            O navegador pode apagar os dados de um site que fica muito tempo sem uso. Faça uma cópia de segurança de vez
            em quando.
          </Texto>
        </>
      )}
      {!completo && (
        <Texto tipo="nota" cor={cores.tintaSuave}>Já treina em outro aparelho? Restaure sua cópia de segurança abaixo.</Texto>
      )}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
}));
