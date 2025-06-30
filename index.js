
import { pathToFileURL } from "url";
import cluster from "cluster";
import { cpus } from "os";

import { server } from "./lib/server.js";
import { workers } from "./lib/workers.js";
import { cli } from "./lib/cli.js";

const app = {
  init: (callback) => {
    if (cluster.isPrimary) {
      // Start the workers
      workers.init();

      setTimeout(() => {
        // Start the CLI
        cli.init();

        callback();
      }, 50);

      for (let i = 0; i < cpus().length; i++) {
        cluster.fork();
      }

    } else {
        // Start the server
        server.init();
    }
  },
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  // console.clear();
  app.init(() => {});
}

export { app };
