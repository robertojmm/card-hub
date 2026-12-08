export class HelloService {
  constructor(private readonly config: { version: string }) {}

  getHello(): string {
    return `Hello World from Card Hub! Actual version: '${this.config.version}'`;
  }
}
