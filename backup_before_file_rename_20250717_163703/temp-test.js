import { resolvePath } from './client/public/js/0200-all-common/0200-environment.mjs';

async function test() {
  try {
    const path = await resolvePath('pages/0100-user-login/js/0100-main.js');
    console.log('Resolved path:', path);
  } catch (err) {
    console.error('Error:', err);
  }
}

test();
