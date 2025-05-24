import { createHmac } from "crypto";
import { stringify } from "querystring";
import { request } from "https";

import { environment } from "../config.js";

export const helpers = {
  hash(str) {
    if (typeof str === "string" && str.length) {
      return createHmac("sha256", environment.hashingSecret).update(str).digest("hex");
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
        const randomCharacter = possibleCharacters.charAt(Math.floor(Math.random() * possibleCharacters.length));
        str += randomCharacter;
      }

      return str;
    } else {
      return false;
    }
  },

  sendTwilioSms(phone, message, callback) {
    phone = typeof phone === "string" && phone.trim().length === 10 ? phone.trim() : false;
    message =
      typeof message === "string" && message.trim().length > 0 && message.trim().length <= 1600
        ? message.trim()
        : false;

    if (phone && message) {
      const payload = {
        From: environment.twilio.from,
        To: `+38${phone}`,
        Body: message,
      };

      const strPayload = stringify(payload);
      console.log(strPayload);
      console.log(Buffer.byteLength(strPayload));

      const req = request(
        {
          protocol: "https:",
          hostname: "api.twilio.com",
          method: "POST",
          path: `2010-04-01/Accounts/${environment.twilio.accountSid}/Messages.json`,
          auth: `${environment.twilio.accountSid}:${environment.twilio.authToken}`,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Content-Length": Buffer.byteLength(strPayload),
          },
        },
        (res) => {
          const status = res.statusCode;

          if (status === 200 || status === 201) {
            callback(null);
          } else {
            callback(`Status code returned was ${status}`);
          }
        }
      );

      req.on("error", (e) => {
        callback(e);
      });

      req.write(strPayload);
      req.end();
    } else {
      callback("Given parameters was missing or invalid");
    }
  },
};
