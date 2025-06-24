import http from "http";
import https from "https";
import { parse } from "url";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { StringDecoder } from "string_decoder";
import { debuglog } from "util";

import { handlers } from "./handlers.js";
import { helpers } from "./helpers.js";
import { environment } from "../config.js";

const debug = debuglog("server");

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const server = {};

server.unifiedServer = (req, res) => {
  const DECODER = new StringDecoder("utf-8");

  const PARSED_URL = parse(req.url, true);
  const PATH = PARSED_URL.pathname.replace(/\/+|\/+$/g, "/");
  const METHOD = req.method.toUpperCase();
  const QUERY_STRING_OBJECT = PARSED_URL.query;
  const HEADERS = req.headers;
  const BUFFER = [];

  debug(`${METHOD} request received on path: ${PATH}`);
  debug(QUERY_STRING_OBJECT);
  debug(HEADERS);
  debug("--------------------------------");

  req.on("data", (data) => {
    BUFFER.push(DECODER.write(data));
  });

  req.on("end", () => {
    BUFFER.push(DECODER.end());
    const PAYLOAD = BUFFER.join("");
    debug(PAYLOAD ? JSON.parse(PAYLOAD) : "The payload is empty");
    debug("--------------------------------");

    let routeHandler = server.router[PATH] ? server.router[PATH] : server.router.notFound;

    routeHandler = PATH.includes('public') ? server.router.public : routeHandler;

    const DATA = {
      path: PATH,
      queryStringObject: QUERY_STRING_OBJECT,
      method: METHOD,
      headers: HEADERS,
      payload: helpers.parseJsonToObject(PAYLOAD),
    };

    routeHandler(DATA, (statusCode, responsePayload, contentType) => {
      contentType = typeof contentType === "string" ? contentType : "application/json";
      statusCode = typeof statusCode === "number" ? statusCode : 200;

      let responsePayloadString = '';

      switch(contentType) {
        case "application/json": {
          res.setHeader("Content-Type", "application/json");
          responsePayload = typeof responsePayload === "object" ? responsePayload : {};
          responsePayloadString = JSON.stringify(responsePayload);
          break;
        }

        case "text/html": {
          res.setHeader("Content-Type", "text/html");
          responsePayloadString = typeof responsePayload === "string" ? responsePayload : "";
          break;
        }

        case "text/css": {
          res.setHeader("Content-Type", "text/css");
          responsePayloadString = Buffer.isBuffer(responsePayload) ? responsePayload : "";
          break;
        }

        case "text/javascript": {
          res.setHeader("Content-Type", "text/javascript");
          responsePayloadString = Buffer.isBuffer(responsePayload) ? responsePayload : "";
          break;
        }

        case "image/png": {
          res.setHeader("Content-Type", "image/png");
          responsePayloadString = Buffer.isBuffer(responsePayload) ? responsePayload : "";
          break;
        }

        case "image/jpg": {
          res.setHeader("Content-Type", "image/jpg");
          responsePayloadString = Buffer.isBuffer(responsePayload) ? responsePayload : "";
          break;
        }

        case "image/jpeg": {
          res.setHeader("Content-Type", "image/jpeg");
          responsePayloadString = Buffer.isBuffer(responsePayload) ? responsePayload : "";
          break;
        }

        case "image/x-icon": {
          res.setHeader("Content-Type", "image/x-icon");
          responsePayloadString = Buffer.isBuffer(responsePayload) ? responsePayload : "";
          break;
        }

        default: {
          res.setHeader("Content-Type", "text/plain");
          responsePayloadString = typeof responsePayload === "string" ? responsePayload : "";
        }
      }

      res.writeHead(statusCode);
      res.end(responsePayloadString);
    });
  });
};

server.httpsOptions = {
  key: readFileSync(join(__dirname, "../https/key.pem")),
  cert: readFileSync(join(__dirname, "../https/cert.pem")),
};

server.httpServer = http.createServer(server.unifiedServer);
server.httpsServer = https.createServer(server.httpsOptions, server.unifiedServer);

// Define a request router
server.router = {
  "/": handlers.index,
  "public": handlers.public,
  "account/create": handlers.accountCreate,
  "account/edit": handlers.accountEdit,
  "account/deleted": handlers.accountDeleted,
  "session/create": handlers.sessionCreate,
  "session/deleted": handlers.sessionDeleted,
  "session/edit": handlers.sessionEdit,
  "checks/all": handlers.checksList,
  "checks/create": handlers.checksCreate,
  "checks/edit": handlers.checksEdit,
  "checks/deleted": handlers.checksDeleted,

  "api/users": handlers.users,
  "api/tokens": handlers.tokens,
  "api/checks": handlers.checks,

  ping: handlers.ping,
  notFound: handlers.notFound,
};

server.init = () => {
  server.httpServer.listen(environment.httpPort, () => {
    console.log(
      "\x1b[35m%s\x1b[0m",
      `The http server is listening on port ${environment.httpPort} on env ${environment.envName}`
    );
  });

  server.httpsServer.listen(environment.httpsPort, () => {
    console.log(
      "\x1b[36m%s\x1b[0m",
      `The https server is listening on port ${environment.httpsPort} on env ${environment.envName}`
    );
  });
};
