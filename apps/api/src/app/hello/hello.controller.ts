import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { HelloService } from './hello.service.js';

@ApiTags('hello v1')
@Controller('v1/hello')
export class HelloController {
  constructor(
    @Inject(HelloService)
    private readonly helloService: HelloService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Greets the user' })
  @ApiOkResponse({ description: 'Greetings from Card Hub', schema: { type: 'string' } })
  getHello() {
    return this.helloService.getHello();
  }
}
