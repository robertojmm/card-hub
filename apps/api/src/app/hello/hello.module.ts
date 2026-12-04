import { DynamicModule } from '@nestjs/common';

import { AppConfig } from '../../app.config';
import { HelloController } from './hello.controller';
import { HelloService } from './hello.service';

export class HelloModule {
  static forRoot(config: AppConfig, module?: Partial<{ global: boolean }>): DynamicModule {
    return {
      module: HelloModule,
      global: module?.global,
      controllers: [HelloController],
      providers: [
        {
          provide: HelloService,
          useValue: new HelloService(config),
        },
      ],
    };
  }
}
