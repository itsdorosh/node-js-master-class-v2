console.clear();

import { server } from "./lib/server.js";
import { workers } from "./lib/workers.js";

const app = {
  init: () => {
    // Start the server
    server.init();

    // Start the workers
    workers.init();
  },
};

app.init();

export { app };
