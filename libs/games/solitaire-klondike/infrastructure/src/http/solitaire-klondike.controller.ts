import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AuthGuard } from '@card-games/auth';

import { BaseSolitaireKlondikeController } from './base-solitaire-klondike.controller';

@ApiTags('solitaire klondike v1')
@Controller('v1/solitaire-klondike/game')
@UseGuards(AuthGuard)
export class SolitaireKlondikeController extends BaseSolitaireKlondikeController {}
