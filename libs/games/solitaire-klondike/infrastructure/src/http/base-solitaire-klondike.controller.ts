import { BadRequestException, Body, Get, HttpCode, Inject, Post } from '@nestjs/common';
import { ApiBody, ApiCreatedResponse, ApiOkResponse, ApiOperation } from '@nestjs/swagger';

import { CurrentUser, type SessionUser } from '@card-hub/auth';
import type { UnknownAny } from '@card-hub/custom-types';
import { NotFoundException } from '@card-hub/domain-driven-design-application';
import { SchemaValidationPipe } from '@card-hub/schema-validation-pipe';
import {
  AbandonGameUseCase,
  DrawFromStockUseCase,
  FinishGameUseCase,
  GetGameInProgressQuery,
  MoveColumnToColumnUseCase,
  MoveColumnToFoundationUseCase,
  MoveFoundationToColumnUseCase,
  MoveWasteToColumnUseCase,
  MoveWasteToFoundationUseCase,
  RecycleWasteUseCase,
  RestartGameUseCase,
  StartGameUseCase,
  UndoMoveUseCase,
} from '@card-hub/solitaire-klondike-application';

import {
  type MoveRequest,
  MoveRequestSchema,
  type StartGameRequest,
  StartGameRequestSchema,
} from './requests';
import { type GameResponse, GameResponseSchema } from './responses';

const GAME_RESPONSE = { schema: GameResponseSchema.getSchema() as UnknownAny };

type Player = Pick<SessionUser, 'id'>;

export abstract class BaseSolitaireKlondikeController {
  constructor(
    @Inject(GetGameInProgressQuery)
    private readonly getGameInProgress: GetGameInProgressQuery,
    @Inject(StartGameUseCase)
    private readonly startGame: StartGameUseCase,
    @Inject(AbandonGameUseCase)
    private readonly abandonGame: AbandonGameUseCase,
    @Inject(DrawFromStockUseCase)
    private readonly drawFromStock: DrawFromStockUseCase,
    @Inject(RecycleWasteUseCase)
    private readonly recycleWaste: RecycleWasteUseCase,
    @Inject(MoveWasteToColumnUseCase)
    private readonly moveWasteToColumn: MoveWasteToColumnUseCase,
    @Inject(MoveWasteToFoundationUseCase)
    private readonly moveWasteToFoundation: MoveWasteToFoundationUseCase,
    @Inject(MoveColumnToColumnUseCase)
    private readonly moveColumnToColumn: MoveColumnToColumnUseCase,
    @Inject(MoveColumnToFoundationUseCase)
    private readonly moveColumnToFoundation: MoveColumnToFoundationUseCase,
    @Inject(MoveFoundationToColumnUseCase)
    private readonly moveFoundationToColumn: MoveFoundationToColumnUseCase,
    @Inject(RestartGameUseCase)
    private readonly restartGame: RestartGameUseCase,
    @Inject(FinishGameUseCase)
    private readonly finishGame: FinishGameUseCase,
    @Inject(UndoMoveUseCase)
    private readonly undoMove: UndoMoveUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Gets the game in progress' })
  @ApiOkResponse(GAME_RESPONSE)
  async get(@CurrentUser() player: Player): Promise<GameResponse> {
    const game = await this.getGameInProgress.execute({ playerId: player.id });

    if (!game) {
      throw new NotFoundException('Game in progress of player', player.id);
    }

    return game;
  }

  @Post('start')
  @ApiOperation({ summary: 'Starts a game, abandoning the one in progress if any' })
  @ApiCreatedResponse(GAME_RESPONSE)
  @ApiBody({ schema: StartGameRequestSchema.getSchema() as UnknownAny, required: false })
  start(
    @CurrentUser() player: Player,
    @Body(new SchemaValidationPipe(StartGameRequestSchema)) body: StartGameRequest,
  ): Promise<GameResponse> {
    return this.startGame.execute({ playerId: player.id, drawCount: body.drawCount });
  }

  @Post('abandon')
  @HttpCode(200)
  @ApiOperation({ summary: 'Abandons the game in progress' })
  @ApiOkResponse(GAME_RESPONSE)
  abandon(@CurrentUser() player: Player): Promise<GameResponse> {
    return this.abandonGame.execute({ playerId: player.id });
  }

  @Post('restart')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Deals the same cards again, once the game in progress has come to a dead end',
    description: 'Back to no points, while the clock keeps running from the first start',
  })
  @ApiOkResponse(GAME_RESPONSE)
  restart(@CurrentUser() player: Player): Promise<GameResponse> {
    return this.restartGame.execute({ playerId: player.id });
  }

  @Post('finish')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Sends every card left to the foundations, winning the game',
    description: 'Only once no card is face down, and the stock and the waste are empty',
  })
  @ApiOkResponse(GAME_RESPONSE)
  finish(@CurrentUser() player: Player): Promise<GameResponse> {
    return this.finishGame.execute({ playerId: player.id });
  }

  @Post('undo')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Takes back the last move',
    description:
      'Moves made since the game was dealt, or dealt again, can be undone one by one. Each costs the points the move gave, and 15 more',
  })
  @ApiOkResponse(GAME_RESPONSE)
  undo(@CurrentUser() player: Player): Promise<GameResponse> {
    return this.undoMove.execute({ playerId: player.id });
  }

  @Post('draw')
  @HttpCode(200)
  @ApiOperation({ summary: 'Draws cards from the stock' })
  @ApiOkResponse(GAME_RESPONSE)
  draw(@CurrentUser() player: Player): Promise<GameResponse> {
    return this.drawFromStock.execute({ playerId: player.id });
  }

  @Post('recycle')
  @HttpCode(200)
  @ApiOperation({ summary: 'Turns the waste back into the stock' })
  @ApiOkResponse(GAME_RESPONSE)
  recycle(@CurrentUser() player: Player): Promise<GameResponse> {
    return this.recycleWaste.execute({ playerId: player.id });
  }

  @Post('move')
  @HttpCode(200)
  @ApiOperation({ summary: 'Moves cards from one place to another' })
  @ApiOkResponse(GAME_RESPONSE)
  @ApiBody({ schema: MoveRequestSchema.getSchema() as UnknownAny })
  async move(
    @CurrentUser() player: Player,
    @Body(new SchemaValidationPipe(MoveRequestSchema)) { from, to, amount }: MoveRequest,
  ): Promise<GameResponse> {
    const playerId = player.id;

    if (from.type === 'column' && to.type === 'column') {
      return this.moveColumnToColumn.execute({
        playerId,
        fromColumnIndex: from.index,
        toColumnIndex: to.index,
        amount,
      });
    }

    if (amount !== undefined && amount !== 1) {
      throw new BadRequestException('Several cards can only be moved between columns');
    }

    if (to.type === 'column') {
      return from.type === 'foundation'
        ? this.moveFoundationToColumn.execute({ playerId, suit: from.suit, columnIndex: to.index })
        : this.moveWasteToColumn.execute({ playerId, columnIndex: to.index });
    }

    switch (from.type) {
      case 'waste':
        return this.moveWasteToFoundation.execute({ playerId });
      case 'column':
        return this.moveColumnToFoundation.execute({ playerId, columnIndex: from.index });
      case 'foundation':
        throw new BadRequestException('Cards cannot be moved between foundations');
    }
  }
}
