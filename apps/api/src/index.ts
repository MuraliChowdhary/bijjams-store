import { env } from './config/env';
import { createApp } from './app';

const app = createApp();

if (import.meta.main) {
  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
}

export default app;
