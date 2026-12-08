import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { GuestGuard } from '@card-games/auth';

import { BaseSolitaireKlondikeController } from './base-solitaire-klondike.controller';

@ApiTags('solitaire klondike demo v1')
@Controller('v1/solitaire-klondike/demo')
@UseGuards(GuestGuard)
export class SolitaireKlondikeDemoController extends BaseSolitaireKlondikeController {}
