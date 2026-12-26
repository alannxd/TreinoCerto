import { Redirect } from 'expo-router';

/** Um endereço que não existe leva para o começo. */
export default function NaoEncontrada() {
  return <Redirect href="/" />;
}
