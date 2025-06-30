
import { pathToFileURL } from "url";

import { server } from "./lib/server.js";
import { workers } from "./lib/workers.js";
import { cli } from "./lib/cli.js";

const app = {
  init: (callback) => {
    // Start the server
    server.init();

    // Start the workers
    workers.init();

    setTimeout(() => {
      // Start the CLI
      cli.init();

      callback();
    }, 50);
  },
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.clear();
  app.init(() => {});
}

export { app };
