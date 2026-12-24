import type { ObstacleKind } from './config';

export const CRASH_LINES: Record<ObstacleKind, string[]> = {
  cadeira: [
    'A cadeira de plástico não quebrou. Ela nunca quebra.',
    'Sentou? Não. Deu com o focinho mesmo.',
    'Essa cadeira já sobreviveu a 40 churrascos. Não ia ser você.',
  ],
  buraco: [
    'O buraco está ali desde 2009. A prefeitura manda um abraço.',
    'Caramelo descobriu o centro da Terra.',
    'Tinha até um galho avisando!',
  ],
  ovo: [
    'Olha o carro do ovo passando... por cima de você!',
    'Trinta ovos por dez reais e um galo de brinde na cabeça.',
    'Você ouviu o alto-falante e ficou emocionado demais.',
  ],
  chinelo: [
    'Chinelada teleguiada: mãe nunca erra.',
    'Alguma mãe sabe o que você fez com o sofá.',
    'O chinelo voador fez mais uma vítima.',
  ],
  moto: [
    'O motoboy estava com o pedido atrasado.',
    'Entrega realizada: um cachorro tonto.',
    'Ele nem parou. Ainda te deu uma estrela só.',
  ],
};
