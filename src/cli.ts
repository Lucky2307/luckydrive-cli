import { parseArgs } from 'util';
import { login, logout } from './login';
import { upload } from './upload';

const { positionals } = parseArgs({
  args: Bun.argv,
  strict: true,
  allowPositionals: true,
});

const commandList = {
  login,
  logout,
  upload
};

type Command = keyof typeof commandList;

const main = async () => {
  const [, , command, parameter] = positionals;
  
  try {
    if (!command) return printHelp();
    await commandList[command as Command](parameter);
  } catch {
    console.log('Error');
  }
};

const printHelp = () => {
  console.log(`usage: luckydrive-cli <command> <arg>
    login
    logout
    upload
    `);
};

main();