console.clear();

import http from "http";
import https from "https";
import { parse } from "url";
import { readFileSync } from "fs";
import { StringDecoder } from "string_decoder";

import { handlers } from "./lib/handlers.js";
import { helpers } from "./lib/helpers.js";
import { environment } from "./config.js";

const unifiedServer = (req, res) => {
  const DECODER = new StringDecoder("utf-8");

  const PARSED_URL = parse(req.url, true);
  const PATH = PARSED_URL.pathname.replace(/\/+|\/+$/g, "");
  const METHOD = req.method.toUpperCase();
  const QUERY_STRING_OBJECT = PARSED_URL.query;
  const HEADERS = req.headers;
  const BUFFER = [];

  console.log(`${METHOD} request received on path: ${PATH}`);
  console.log(QUERY_STRING_OBJECT);
  console.log(HEADERS);
  console.log("--------------------------------");

  req.on("data", (data) => {
    BUFFER.push(DECODER.write(data));
  });

  req.on("end", () => {
    BUFFER.push(DECODER.end());
    const PAYLOAD = BUFFER.join("");
    console.log(PAYLOAD ? JSON.parse(PAYLOAD) : "The payload is empty");
    console.log("--------------------------------");

    const routeHandler = router[PATH] ? router[PATH] : router.notFound;

    const DATA = {
      path: PATH,
      queryStringObject: QUERY_STRING_OBJECT,
      method: METHOD,
      headers: HEADERS,
      payload: helpers.parseJsonToObject(PAYLOAD),
    };

    routeHandler(DATA, (statusCode, responsePayload) => {
      statusCode = typeof statusCode === "number" ? statusCode : 200;
      responsePayload =
        typeof responsePayload === "object" ? responsePayload : {};

      res.setHeader("Content-Type", "application/json");
      res.writeHead(statusCode);
      res.end(JSON.stringify(responsePayload));
    });
  });
};

const httpsOptions = {
  key: readFileSync("./https/key.pem"),
  cert: readFileSync("./https/cert.pem"),
};

const httpServer = http.createServer(unifiedServer);
const httpsServer = https.createServer(httpsOptions, unifiedServer);

httpServer.listen(environment.httpPort, () => {
  console.log(
    `The http server is listening on port ${environment.httpPort} on env ${environment.envName}`
  );
});

httpsServer.listen(environment.httpsPort, () => {
  console.log(
    `The https server is listening on port ${environment.httpsPort} on env ${environment.envName}`
  );
});

// Define a request router
const router = {
  ping: handlers.ping,
  notFound: handlers.notFound,
  users: handlers.users,
  tokens: handlers.tokens,
  checks: handlers.checks,
};
