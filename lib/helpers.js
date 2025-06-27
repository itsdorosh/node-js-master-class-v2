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

  // Sample for testing that simply returns a number
  getANumber() {
    return 1;
  },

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

  getTemplate(templateName, data, callback) {
    templateName = typeof templateName === 'string' && templateName.length ? templateName : false;
    data = typeof data === 'object' && data !== null ? data : {};

    if (templateName) {
      const templatesDir = join(__dirname, '/../templates');
      readFile(`${templatesDir}/${templateName}.html`, 'utf-8', (err, templateContent) => {
        if (!err && templateContent) {
          const interpolatedTemplateContent = this.interpolate(templateContent, data);
          callback(null, interpolatedTemplateContent);
        } else {
          callback("Could not find template with specified name");
        }
      });

    } else {
      callback('A valid template name was not specified');
    }
  },

  addUniversalTemplates(contentString, data, callback) {
    contentString = typeof contentString === 'string' && contentString.length ? contentString : '';
    data = typeof data === 'object' && data !== null ? data : {};

    this.getTemplate("_header", data, (err, headerString) => {
      if (!err && headerString) {
        this.getTemplate("_footer", data, (err, footerString) => {
          if (!err && footerString) {
            const wrappedContentString = headerString + contentString + footerString;
            callback(null, wrappedContentString);
          } else {
            callback("Could not find the footer template");
          }
        });
      } else {
        callback("Could not find the header template");
      }
    });
  },

  interpolate(str, data) {
    str = typeof str === 'string' && str.length ? str : '';
    data = typeof data === 'object' && data !== null ? data : {};

    for (const key in environment.templateGlobals) {
      if (environment.templateGlobals.hasOwnProperty(key)) {
        data[`global.${key}`] = environment.templateGlobals[key];
      }
    }

    for (const dataKey in data) {
      if (data.hasOwnProperty(dataKey) && typeof data[dataKey] === "string") {
        const find = `{${dataKey}}`;
        const replace = data[dataKey];

        str = str.replaceAll(find, replace);
      }
    }

    return str;
  },

  getStaticAsset(fileName, callback) {
    fileName = typeof fileName === 'string' && fileName.length ? fileName : false;

    if(fileName) {
      const publicDir = join(__dirname, '/../public');
      readFile(join(`${publicDir}/${fileName}`), (err, data) => {
        if (!err && data) {
          callback(null, data);
        } else {
          callback("Error while reading the file");
        }
      })
    } else {
      callback("File name was not specified");
    }

  },
};
