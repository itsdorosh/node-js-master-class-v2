import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { readFile } from "fs";
import { createHmac } from "crypto";
import { stringify } from "querystring";
import { request } from "https";

import { environment } from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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

      const requestPayload = {
        protocol: "https:",
        hostname: "api.twilio.com",
        method: "POST",
        path: `/2010-04-01/Accounts/${environment.twilio.accountSid}/Messages.json`,
        auth: `${environment.twilio.accountSid}:${environment.twilio.authToken}`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(strPayload),
        },
      };

      const req = request(requestPayload, (res) => {
        const status = res.statusCode;

        if (status === 200 || status === 201) {
          callback(null);
        } else {
          callback(`Status code returned was ${status}`);
        }
      });

      req.on("error", (e) => {
        callback(e);
      });

      req.write(strPayload);
      req.end();
    } else {
      callback("Given parameters was missing or invalid");
    }
  },

  getTemplate(templateName, callback) {
    templateName = typeof templateName === 'string' && templateName.length ? templateName : false;

    if (templateName) {
      const templatesDir = join(__dirname, '/../templates');
      readFile(`${templatesDir}/${templateName}.html`, 'utf-8', (err, templateContent) => {
        if (!err && templateContent) {
          callback(null, templateContent);
        } else {
          callback("Could not find template with specified name");
        }
      });

    } else {
      callback('A valid template name was not specified');
    }
  },
};
