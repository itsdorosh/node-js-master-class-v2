console.clear();

import { server } from "./lib/server.js";
import { workers } from "./lib/workers.js";
import { cli } from "./lib/cli.js";

const app = {
  init: () => {
    // Start the server
    server.init();

    // Start the workers
    workers.init();

    setTimeout(() => {
      // Start the CLI
      cli.init();
    }, 50);
  },
};

app.init();

export { app };
