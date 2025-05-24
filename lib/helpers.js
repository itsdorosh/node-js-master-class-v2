import { createHmac } from "crypto";

import { environment } from "../config.js";
import { create } from "domain";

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

  createRandomString(length) {
    length = typeof length === "number" && length > 0 ? length : false;
    if (length) {
      const possibleCharacters = "abcdefghijklmnopqrstuvwxyz0123456789";
      let str = "";
      for (let i = 0; i < length; i++) {
        const randomCharacter =
          possibleCharacters.charAt(Math.floor(Math.random() * possibleCharacters.length));
        str += randomCharacter;
      }
      return str;
    } else {
      return false;
    }
  }
};
