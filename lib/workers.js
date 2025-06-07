import { request as httpRequest } from "http";
import { request as httpsRequest } from "https";
import { parse } from "url";
import { debuglog } from "util";

import { lib } from "./data.js";
import { logs } from "./logs.js";
import { helpers } from "./helpers.js";

const debug = debuglog("workers");

export const workers = {};

workers.validateCheckData = (ogCheckData) => {
  ogCheckData = typeof ogCheckData === "object" && ogCheckData !== null ? ogCheckData : {};
  ogCheckData.id =
    typeof ogCheckData.id === "string" && ogCheckData.id.trim().length === 20 ? ogCheckData.id.trim() : false;

  ogCheckData.phone =
    typeof ogCheckData.phone === "string" && ogCheckData.phone.trim().length === 10 ? ogCheckData.phone.trim() : false;

  ogCheckData.protocol =
    typeof ogCheckData.protocol === "string" && ["http", "https"].includes(ogCheckData.protocol)
      ? ogCheckData.protocol
      : false;

  ogCheckData.url =
    typeof ogCheckData.url === "string" && ogCheckData.url.trim().length ? ogCheckData.url.trim() : false;

  ogCheckData.method =
    typeof ogCheckData.method === "string" && ["GET", "POST", "PUT", "DELETE"].includes(ogCheckData.method)
      ? ogCheckData.method
      : false;

  ogCheckData.successCodes =
    typeof ogCheckData.successCodes === "object" &&
    Array.isArray(ogCheckData.successCodes) &&
    ogCheckData.successCodes.length
      ? ogCheckData.successCodes
      : false;

  ogCheckData.timeoutSeconds =
    typeof ogCheckData.timeoutSeconds === "number" &&
    ogCheckData.timeoutSeconds % 1 === 0 &&
    ogCheckData.timeoutSeconds >= 1 &&
    ogCheckData.timeoutSeconds <= 5
      ? ogCheckData.timeoutSeconds
      : false;

  ogCheckData.state =
    typeof ogCheckData.state === "string" && ["up", "down"].includes(ogCheckData.state) ? ogCheckData.state : "down";

  ogCheckData.lastChecked =
    typeof ogCheckData.lastChecked === "number" && ogCheckData.lastChecked ? ogCheckData.lastChecked : false;

  if (
    ogCheckData.id &&
    ogCheckData.phone &&
    ogCheckData.protocol &&
    ogCheckData.url &&
    ogCheckData.method &&
    ogCheckData.successCodes &&
    ogCheckData.timeoutSeconds
  ) {
    workers.performCheck(ogCheckData);
  } else {
    console.error("Error: one of the checks is not property formatted");
  }
};

workers.performCheck = (ogCheckData) => {
  const checkOutcome = {
    error: false,
    responseCode: NaN,
  };

  let outcomeSent = false;

  const parsedUrl = parse(`${ogCheckData.protocol}://${ogCheckData.url}`, true);
  const hostName = parsedUrl.hostname;
  const path = parsedUrl.path;

  const requestDetails = {
    protocol: ogCheckData.protocol + ":",
    hostname: hostName,
    method: ogCheckData.method,
    path,
    timeout: ogCheckData.timeoutSeconds * 1000,
  };

  const request = ogCheckData.protocol === "http" ? httpRequest : httpsRequest;

  const req = request(requestDetails, (res) => {
    const status = res.statusCode;

    checkOutcome.responseCode = status;

    if (!outcomeSent) {
      workers.processCheckOutcome(ogCheckData, checkOutcome);
      outcomeSent = true;
    }
  });

  req.on("error", (err) => {
    checkOutcome.error = { err: true, value: err };

    if (!outcomeSent) {
      workers.processCheckOutcome(ogCheckData, checkOutcome);
      outcomeSent = true;
    }
  });

  req.on("timeout", () => {
    checkOutcome.error = { err: true, value: "timeout" };

    if (!outcomeSent) {
      workers.processCheckOutcome(ogCheckData, checkOutcome);
      outcomeSent = true;
    }
  });

  req.end();
};

workers.processCheckOutcome = (ogCheckData, checkOutcome) => {
  const state =
    !checkOutcome.error && checkOutcome.responseCode && ogCheckData.successCodes.includes(checkOutcome.responseCode)
      ? "up"
      : "down";

  const alertWarranted = Boolean(ogCheckData.lastChecked && ogCheckData.state !== state);

  const timeOfCheck = Date.now();
  workers.log(ogCheckData, checkOutcome, state, alertWarranted, new Date(timeOfCheck).toLocaleDateString());

  const newCheckData = ogCheckData;
  newCheckData.state = state;
  newCheckData.lastChecked = timeOfCheck;

  lib.update("checks", newCheckData.id, newCheckData, (err) => {
    if (!err) {
      if (alertWarranted) {
        workers.alertUserToStatusChange(newCheckData);
      } else {
        debug("Check outcome has not changed, no alert needed");
      }
    } else {
      debug("Error trying to save updates to one of the checks");
    }
  });
};

workers.alertUserToStatusChange = (checkData) => {
  const message = `Alert: Your check for ${checkData.method} ${checkData.protocol}://${checkData.url}/ is currently ${checkData.state}`;

  helpers.sendTwilioSms(checkData.phone, message, (err) => {
    if (!err) {
      debug("Success: user was alerted to a status change is their check via SMS");
    } else {
      debug("Error: could not alert the user to a status change is their check via SMS");
      debug(err);
    }
  });
};

workers.gatherAllChecks = () => {
  lib.list("checks", (err, checks) => {
    if (!err && checks && checks.length) {
      checks.forEach((check) => {
        lib.read("checks", check, (err, ogCheckData) => {
          if (!err && ogCheckData) {
            workers.validateCheckData(ogCheckData);
          } else {
            console.error("Error reading one of the checks's data");
          }
        });
      });
    }
  });
};

workers.log = (ogCheckData, checkOutcome, state, alertWarranted, timeOfCheck) => {
  const logData = {
    check: ogCheckData,
    outcome: checkOutcome,
    state: state,
    alert: alertWarranted,
    time: timeOfCheck,
  };

  const logString = JSON.stringify(logData);
  const logFileName = ogCheckData.id;

  logs.append(logFileName, logString, (err) => {
    if (!err) {
      debug("Logging to file succeeded");
    } else {
      debug("Logging to file failed");
    }
  });
};

workers.logRotationLoop = () => setInterval(() => workers.rotateLogs(), 1000 * 60 * 60 * 24);

workers.rotateLogs = () => {
  logs.list(false, (err, logsList) => {
    if (!err && logsList && logsList.length) {
      logsList.forEach((logName) => {
        const logId = logName.replace(".log", "");
        const newFileId = `${logId}-${Date.now()}`;

        logs.compress(logId, newFileId, (err) => {
          if (!err) {
            logs.truncate(logId, (err) => {
              if (!err) {
                debug("Success trancating log file");
              } else {
                debug("Error trancating log file");
              }
            });
          } else {
            debug("Compressing one of the log files failed", err);
          }
        });
      });
    } else {
      debug("Error: could not fined any logs to rotate");
    }
  });
};

workers.loop = () => setInterval(() => workers.gatherAllChecks(), 1000 * 60);

workers.init = () => {

  console.log('\x1b[30m%s\x1b[0m', 'Backgorund workers are running');


  workers.gatherAllChecks();

  workers.loop();

  workers.rotateLogs();

  workers.logRotationLoop();
};
