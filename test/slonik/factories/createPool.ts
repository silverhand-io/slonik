import {
  createPool,
} from '../../../src/factories/createPool.js';
import test from 'ava';
import {
  type AddressInfo,
  createServer,
} from 'node:net';

// `AuthenticationOk` followed by `ReadyForQuery`.
const handshake = Buffer.from('5200000008000000005a0000000549', 'hex');

test('rejects if the connection is lost while setting up the pool', async (t) => {
  const server = createServer((socket) => {
    socket.once('data', () => {
      socket.write(handshake);
      socket.once('data', () => {
        socket.destroy();
      });
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const {
    port,
  } = server.address() as AddressInfo;

  await t.throwsAsync(createPool(`postgresql://foo:bar@127.0.0.1:${port}/baz`), {
    message: 'Connection terminated unexpectedly',
  });

  server.close();
});
