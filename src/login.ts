import keytar from 'keytar';

export const login = async (code: string) => {
  const response = await fetch(`${process.env.API_ENDPOINT}/api/login`, {
    method: 'POST',
    body: JSON.stringify({
      code,
    }),
  });

  if (response.status !== 200) throw new Error('Invalid credentials');

  const body = await response.json();
  keytar.setPassword('LuckyDrive', body.userName, body.userToken);
  console.log('Logged in as', body.userName);
};

export const logout = async () => {
  const accounts = await keytar.findCredentials('LuckyDrive');
  if (accounts.length == 0) return console.log('No account found');

  keytar.deletePassword('LuckyDrive', accounts[0].account);
  console.log('Logged out');
};
