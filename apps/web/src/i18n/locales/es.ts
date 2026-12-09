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
  auth: {
    signIn: 'Entrar',
    signUp: 'Crear cuenta',
    signOut: 'Salir',
    signInTitle: 'Entra en tu cuenta',
    signUpTitle: 'Crea tu cuenta',
    noAccount: '¿Aún no tienes cuenta?',
    haveAccount: '¿Ya tienes cuenta?',
    username: 'Nombre de usuario',
    usernameHint: 'De 3 a 20 letras, números o guiones bajos.',
    password: 'Contraseña',
    passwordHint:
      'Al menos 8 caracteres. No pedimos correo, así que no podremos recuperarla: guárdala bien.',
    privacyNote:
      'Solo guardamos tu nombre de usuario y un hash de tu contraseña, nunca la contraseña. Usamos una cookie para mantener tu sesión y, para frenar a los bots, un hash de tu IP durante 24 horas.',
    repeatPassword: 'Repite la contraseña',
    errors: {
      passwordsDiffer: 'Las contraseñas no coinciden.',
      usernameTaken: 'Ese nombre de usuario ya está cogido.',
      invalidUsername: 'El nombre de usuario debe tener de 3 a 20 letras, números o guiones bajos.',
      invalidPassword: 'La contraseña debe tener entre 8 y 128 caracteres.',
      wrongCredentials: 'El nombre de usuario o la contraseña no son correctos.',
      tooManySignUps: 'Ya se han creado demasiadas cuentas desde tu red hoy. Inténtalo mañana.',
      tooManyAttempts: 'Demasiados intentos. Espera un poco y vuelve a probar.',
      unexpected: 'Algo ha fallado. Inténtalo de nuevo.',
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
    introSignedIn: '¿Cuántas cartas quieres robar?',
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
