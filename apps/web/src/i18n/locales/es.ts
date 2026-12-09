export const es = {
  common: {
    retry: 'Reintentar',
    allGames: 'Ver todos los juegos',
    keepPlaying: 'Seguir jugando',
  },
  language: {
    label: 'Idioma',
    es: 'Español',
    en: 'English',
  },
  home: {
    tagline: 'Juegos de cartas clásicos, gratis y sin registro.',
    pickGame: 'Elige tu juego',
    gamesFailedToLoad: 'No se han podido cargar los juegos.',
    play: 'Jugar',
    comingSoon: 'Próximamente',
    comingSoonDetail: 'Estamos barajando más juegos.',
  },
  catalog: {
    tags: {
      onePlayer: '1 jugador',
      frenchDeck: 'Baraja francesa',
    },
    games: {
      solitaireKlondike: {
        name: 'Solitario Klondike',
        description: 'El clásico de siempre: ordena los cuatro palos, del as al rey.',
      },
    },
  },
  cards: {
    name: '{{rank}} de {{suit}}',
    ranks: { A: 'As', J: 'Jota', Q: 'Reina', K: 'Rey' },
    suits: { spades: 'picas', hearts: 'corazones', diamonds: 'diamantes', clubs: 'tréboles' },
  },
  solitaireKlondike: {
    loading: 'Cargando…',
    failedToLoad: 'No se ha podido cargar la partida.',
    intro: 'Juega sin registrarte. ¿Cuántas cartas quieres robar?',
    score: 'Puntos',
    newGame: 'Nueva partida',
    newGameWarning: 'Abandonarás la que tienes en curso. ¿Cuántas cartas quieres robar?',
    won: '¡Has ganado!',
    wonDetail: 'Has conseguido <strong>{{score}}</strong> puntos. ¿Otra?',
    deadEnd: 'No quedan jugadas',
    deadEndDetail: 'Esta partida ya no se puede ganar. ¿Empiezas otra?',
    drawOne: 'Una carta',
    drawThree: 'Tres cartas',
    recycle: 'Devolver el descarte al mazo',
    draw_one: 'Robar del mazo. Queda {{count}} carta',
    draw_other: 'Robar del mazo. Quedan {{count}} cartas',
    errors: {
      expired: 'La partida ha caducado. Empieza otra cuando quieras.',
      illegalMove: 'Ese movimiento no está permitido.',
      offline: 'No se ha podido conectar. Inténtalo de nuevo.',
    },
  },
};

export type Translations = typeof es;
