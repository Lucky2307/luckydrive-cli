import { parseArgs } from 'util';
import { login, logout } from './login';

const { positionals } = parseArgs({
  args: Bun.argv,
  strict: true,
  allowPositionals: true,
});

const commandList = {
  login,
  logout
};

type Command = keyof typeof commandList;

const [, , command, parameter] = positionals;

try {
  await commandList[command as Command](parameter);
} catch (err) {
  console.log((err as Error).message);
}
