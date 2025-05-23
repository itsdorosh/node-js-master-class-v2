console.clear();

import http from "http";
import url from "url";
import { StringDecoder } from "string_decoder";

import { environment } from "./config.js";

const server = http.createServer((req, res) => {
  const DECODER = new StringDecoder("utf-8");

  const PARSED_URL = url.parse(req.url, true);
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
      payload: PAYLOAD,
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
});

server.listen(environment.httpPort, () => {
  console.log(`The server is listening on port ${environment.httpPort} with env ${environment.envName}`);
});

// Define a request router
const router = {
  ping: (data, callback) => {
    callback(200, { message: "pong" });
  },
  notFound: (data, callback) => { 
    callback(404);
  },
};
