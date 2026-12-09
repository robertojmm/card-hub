import type { Translations } from './es';

export const en: Translations = {
  common: {
    retry: 'Try again',
    allGames: 'See all games',
    keepPlaying: 'Keep playing',
  },
  language: {
    label: 'Language',
    es: 'Español',
    en: 'English',
  },
  home: {
    tagline: 'Classic card games, free and with no sign-up.',
    pickGame: 'Pick your game',
    gamesFailedToLoad: 'The games could not be loaded.',
    play: 'Play',
    comingSoon: 'Coming soon',
    comingSoonDetail: 'We are shuffling more games.',
  },
  catalog: {
    tags: {
      onePlayer: '1 player',
      frenchDeck: 'French deck',
    },
    games: {
      solitaireKlondike: {
        name: 'Klondike Solitaire',
        description: 'The timeless classic: sort the four suits, from ace to king.',
      },
    },
  },
  auth: {
    signIn: 'Sign in',
    signUp: 'Sign up',
    signOut: 'Sign out',
    signInTitle: 'Sign in to your account',
    signUpTitle: 'Create your account',
    noAccount: "Don't have an account yet?",
    haveAccount: 'Already have an account?',
    username: 'Username',
    usernameHint: '3 to 20 letters, digits or underscores.',
    password: 'Password',
    passwordHint:
      "At least 8 characters. We don't ask for an email, so we can't recover it: keep it safe.",
    privacyNote:
      'We only keep your username and a hash of your password, never the password itself. We use a cookie to keep you signed in and, to stop bots, a hash of your IP for 24 hours.',
    repeatPassword: 'Repeat the password',
    errors: {
      passwordsDiffer: "The passwords don't match.",
      usernameTaken: 'That username is already taken.',
      invalidUsername: 'The username must have 3 to 20 letters, digits or underscores.',
      invalidPassword: 'The password must have between 8 and 128 characters.',
      wrongCredentials: 'Wrong username or password.',
      tooManySignUps:
        'Too many accounts have been created from your network today. Try again tomorrow.',
      tooManyAttempts: 'Too many attempts. Wait a little and try again.',
      unexpected: 'Something went wrong. Please try again.',
    },
  },
  cards: {
    name: '{{rank}} of {{suit}}',
    ranks: { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' },
    suits: { spades: 'spades', hearts: 'hearts', diamonds: 'diamonds', clubs: 'clubs' },
  },
  solitaireKlondike: {
    loading: 'Loading…',
    failedToLoad: 'The game could not be loaded.',
    intro: 'Play with no sign-up. How many cards do you want to draw?',
    introSignedIn: 'How many cards do you want to draw?',
    score: 'Score',
    newGame: 'New game',
    newGameWarning: 'You will abandon the one in progress. How many cards do you want to draw?',
    won: 'You won!',
    wonDetail: 'You scored <strong>{{score}}</strong> points. Another one?',
    deadEnd: 'No moves left',
    deadEndDetail: 'This game can no longer be won. Start another one?',
    drawOne: 'One card',
    drawThree: 'Three cards',
    recycle: 'Turn the waste back into the stock',
    draw_one: 'Draw from the stock. {{count}} card left',
    draw_other: 'Draw from the stock. {{count}} cards left',
    errors: {
      expired: 'The game has expired. Start another one whenever you like.',
      illegalMove: 'That move is not allowed.',
      offline: 'Could not connect. Please try again.',
    },
  },
};
