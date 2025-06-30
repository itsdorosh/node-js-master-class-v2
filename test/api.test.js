import { request } from "http";
import assert from "assert";

import { app } from "../index.js";
import { environment } from "../config.js";

export const api = {};
const xapi = {};

const apiHelpers = {
  makeGetRequest(path, callback) {

    const options = {
      protocol: "http:",
      hostname: "localhost",
      port: environment.httpPort,
      method: "GET",
      path: path,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = request(options, (res) => {
      const status = res.statusCode;
      let buffer = "";

      res.on("data", (chunk) => {
        buffer += chunk;
      });

      res.on("end", () => {
        callback(status, buffer);
      });
    });

    req.on("error", (e) => {
      console.error(`Problem with request: ${e.message}`);
    });

    req.end();
  },
};

api["app.init should start without throwing"] = function (done) {
  assert.doesNotThrow(() => {
    app.init(done);
  }, Error);
};

api["/ping should respond to GET with 200"] = (done) => {
  apiHelpers.makeGetRequest("/ping", (statusCode) => {
    assert.equal(statusCode, 200);
    done();
  });
};

api["/api/users should respond to GET with 400"] = (done) => {
  apiHelpers.makeGetRequest("/api/users", (statusCode) => {
    assert.equal(statusCode, 400);
    done();
  });
};

api["call to an random path should respond to GET with 404"] = (done) => {
  apiHelpers.makeGetRequest("/this/path/should-not/exist", (statusCode) => {
    assert.equal(statusCode, 404);
    done();
  });
};
