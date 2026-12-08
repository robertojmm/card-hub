import { DomainException } from '@card-hub/domain-driven-design-domain';

/** The player attempted something the rules of the game do not allow. */
export class IllegalMoveException extends DomainException {}
