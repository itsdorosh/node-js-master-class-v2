import { createHmac } from "crypto";

import { environment } from "../config.js";

export const helpers = {
  hash(str) {
    if (typeof str === "string" && str.length) {
      console.log("aaaa", environment);
      return createHmac("sha256", environment.hashingSecret)
        .update(str)
        .digest("hex");
    } else {
      return false;
    }
  },

  parseJsonToObject(buffer) {
    try {
      return JSON.parse(buffer);
    } catch (error) {
      return {};
    }
  },
};
