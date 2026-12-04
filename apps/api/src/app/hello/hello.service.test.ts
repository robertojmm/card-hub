import assert from 'node:assert/strict';
import { test } from 'node:test';

import { HelloService } from './hello.service.js';

test('HelloService greets from Yomir', () => {
  // Arrange
  const config = { version: '1.0.0-test' };

  const service = new HelloService(config);

  // Act
  const result = service.getHello();

  // Assert
  assert.equal(result, `Hello World from Yomir! Actual version: '1.0.0-test'`);
});
