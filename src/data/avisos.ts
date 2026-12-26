// Aviso de fim do descanso e lembrete de treino. São notificações locais: funcionam offline e com a tela bloqueada.
import * as Notifications from 'expo-notifications';
import { Platform, Vibration } from 'react-native';
import type { Lembrete } from '../domain/lembrete';

const CANAL_SOM = 'descanso';
const CANAL_MUDO = 'descanso-mudo';
const CANAL_LEMBRETE = 'lembrete';
/** Identificadores fixos: cancelar o descanso nunca apaga os lembretes. */
const ID_DESCANSO = 'descanso';
const idLembrete = (dia: number) => `lembrete-${dia}`;
const VIBRACAO = [0, 300, 200, 300];

Notifications.setNotificationHandler({
  handleNotification: async (n) => ({
    shouldPlaySound: n.request.content.data?.som === true,
    shouldSetBadge: false,
    shouldShowBanner: false,
    shouldShowList: false,
  }),
});

/** Uma operação por vez, para cancelar e agendar nunca se cruzarem. */
let fila: Promise<unknown> = Promise.resolve();
const enfileirar = (tarefa: () => Promise<unknown>) => {
  // O aviso é um extra: se falhar, o treino continua e o cronômetro na tela segue valendo.
  fila = fila.then(tarefa).catch((e) => console.warn('Aviso:', e));
};

export function prepararAvisos(): void {
  enfileirar(async () => {
    if (Platform.OS === 'android') {
      const comum = { importance: Notifications.AndroidImportance.HIGH, vibrationPattern: VIBRACAO };
      await Notifications.setNotificationChannelAsync(CANAL_SOM, { name: 'Fim do descanso', ...comum });
      await Notifications.setNotificationChannelAsync(CANAL_MUDO, {
        name: 'Fim do descanso (sem som)', ...comum, sound: null,
      });
    }
    const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (!granted && canAskAgain) await Notifications.requestPermissionsAsync();
  });
}

export function cancelarAviso(): void {
  enfileirar(async () => {
    await Notifications.cancelScheduledNotificationAsync(ID_DESCANSO);
    // Tira da barra o aviso do descanso anterior, que já não vale.
    await Notifications.dismissNotificationAsync(ID_DESCANSO);
  });
}

export function agendarAviso(ateMs: number, aSeguir: string, som: boolean): void {
  cancelarAviso();
  enfileirar(async () => {
    if (ateMs <= Date.now()) return;
    await Notifications.scheduleNotificationAsync({
      identifier: ID_DESCANSO,
      content: { title: 'Descanso terminou', body: `A seguir: ${aSeguir}`, sound: som, vibrate: VIBRACAO, data: { som } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: ateMs,
        channelId: som ? CANAL_SOM : CANAL_MUDO,
        // Sem isto, o Android pode atrasar o aviso com a tela bloqueada.
        delivery: 'alarmClock',
      },
    });
  });
}

const criarCanalLembrete = async () => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CANAL_LEMBRETE, {
    name: 'Lembrete de treino', importance: Notifications.AndroidImportance.DEFAULT,
  });
};

export const temPermissao = async () => (await Notifications.getPermissionsAsync()).granted;

/** Pede permissão se ainda der. Devolve se o app pode avisar. */
export async function pedirPermissao(): Promise<boolean> {
  // O Android só mostra o pedido depois que existe um canal.
  await criarCanalLembrete();
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted || !canAskAgain) return granted;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Refaz todos os lembretes da semana, conforme os ajustes. */
export function agendarLembretes(lembrete: Lembrete | undefined): void {
  enfileirar(async () => {
    for (let dia = 0; dia < 7; dia++) await Notifications.cancelScheduledNotificationAsync(idLembrete(dia));
    if (!lembrete?.ativo) return;
    await criarCanalLembrete();
    for (const dia of lembrete.dias) {
      await Notifications.scheduleNotificationAsync({
        identifier: idLembrete(dia),
        content: { title: 'Dia de treino', body: 'Seu próximo treino está pronto.' },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: dia + 1, // Aqui, domingo é 1.
          hour: lembrete.hora,
          minute: lembrete.minuto,
          channelId: CANAL_LEMBRETE,
        },
      });
    }
  });
}

export function vibrarFim(): void {
  Vibration.vibrate(VIBRACAO);
}
