// CLI for the application

import { createInterface } from "readline";
import { debuglog } from "util";
import { EventEmitter } from "events";

import { lib } from "./data.js"; // Assuming data.js is in the same directory

const debug = debuglog("cli");
const eventEmitter = new EventEmitter();

export const cli = {};

cli._interface = null;

// Input processor
cli.processInput = function (input) {
  input = typeof input == "string" && input.trim().length > 0 ? input.trim() : false;
  // Only process the input if the user actually wrote something, otherwise ignore it
  if (input) {
    // Codify the unique strings that identify the different unique questions allowed be the asked
    var uniqueInputs = [
      "man",
      "help",
      "exit",
      "stats",
      "list users",
      "more user info",
      "list checks",
      "more check info",
      "list logs",
      "more log info",
    ];

    // Go through the possible inputs, emit event when a match is found
    var matchFound = false;

    uniqueInputs.some((uniqueInput) => {
      if (input.toLowerCase().includes(uniqueInput)) {
        matchFound = true;
        eventEmitter.emit(uniqueInput, input);
        return true;
      }
    });

    // If no match is found, tell the user to try again
    if (!matchFound) {
      console.log("Sorry, try again");
    }
  }
};

cli.init = () => {
  console.log("\x1b[34m%s\x1b[0m", "CLI is running");
  cli._interface = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "> ",
  });
  cli._interface.prompt();

  cli._interface.on("line", (input) => {
    cli.processInput(input);
  });

  cli._interface.on("close", () => {
    console.log("\x1b[31m%s\x1b[0m", "CLI closed");
    process.exit(0);
  });

  // Bind to the events
  eventEmitter.on("man", (str) => {
    cli.responders.help(str);
  });

  eventEmitter.on("help", () => {
    cli.responders.help(str);
  });

  eventEmitter.on("exit", () => {
    cli.responders.exit();
  });

  eventEmitter.on("stats", () => {
    cli.responders.stats();
  });

  eventEmitter.on("list users", () => {
    cli.responders.listUsers();
  });

  eventEmitter.on("more user info", (str) => {
    cli.responders.moreUserInfo(str);
  });

  eventEmitter.on("list checks", () => {
    cli.responders.listChecks();
  });

  eventEmitter.on("more check info", (str) => {
    cli.responders.moreCheckInfo(str);
  });

  eventEmitter.on("list logs", () => {
    cli.responders.listLogs();
  });

  eventEmitter.on("more log info", (str) => {
    cli.responders.moreLogInfo(str);
  });

  // Responders
  cli.responders = {
    help: () => {},
    exit: () => {
      cli._interface.close();
    },
    stats: () => {
      console.log("Stats are not implemented yet");
    },
    listUsers: () => {
      lib.list("users", (err, users) => {
        if (!err && users && users.length > 0) {
          users.forEach((user) => {
            console.log(user);
          });
        } else {
          console.log("No users found");
        }
      });
    },
    moreUserInfo: (str) => {
      const userId = str.split("--")[1]?.trim();
      if (userId) {
        lib.read("users", userId, (err, userData) => {
          if (!err && userData) {
            console.log(userData);
          } else {
            console.log("User not found");
          }
        });
      } else {
        console.log("Please provide a valid user ID");
      }
    },
    listChecks: () => {
      lib.list("checks", (err, checks) => {
        if (!err && checks && checks.length > 0) {
          checks.forEach((check) => {
            console.log(check);
          });
        } else {
          console.log("No checks found");
        }
      });
    },
    moreCheckInfo: (str) => {
      const checkId = str.split("--")[1]?.trim();
      if (checkId) {
        lib.read("checks", checkId, (err, checkData) => {
          if (!err && checkData) {
            console.log(checkData);
          } else {
            console.log("Check not found");
          }
        });
      } else {
        console.log("Please provide a valid check ID");
      }
    },
    listLogs: () => {
      lib.list("logs", (err, logs) => {
        if (!err && logs && logs.length > 0) {
          logs.forEach((log) => {
            console.log(log);
          });
        } else {
          console.log("No logs found");
        }
      });
    },
    moreLogInfo: (str) => {
      const logFileName = str.split("--")[1]?.trim();
      if (logFileName) {
        lib.read("logs", logFileName, (err, logData) => {
          if (!err && logData) {
            console.log(logData);
          } else {
            console.log("Log not found");
          }
        });
      } else {
        console.log("Please provide a valid log file name");
      }
    },
  };

  // Start the CLI
  console.log("\x1b[34m%s\x1b[0m", "Type 'help' for a list of commands");
  console.log("\x1b[34m%s\x1b[0m", "Type 'exit' to quit the CLI");
  debug("CLI initialized");
  cli._interface.prompt();
};
