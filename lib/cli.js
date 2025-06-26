// CLI for the application

import { createInterface } from "readline";
import { debuglog } from "util";
import { EventEmitter } from "events";
import { cpus, freemem, loadavg } from "os";
import { getHeapStatistics } from "v8";

import { logs } from "./logs.js";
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
      "clear",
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

cli.verticalSpace = (lines) => {
  lines = typeof lines == "number" && lines ? lines : 1;

  for (let i = 0; i < lines; i++) {
    console.log("");
  }
};

cli.horizontalLine = () => {
  const width = process.stdout.columns;
  console.log("-".repeat(width));
};

cli.centered = (str) => {
  str = typeof str == "string" && str.trim().length > 0 ? str.trim() : "";
  const width = process.stdout.columns;
  const leftPadding = Math.floor((width - str.length) / 2);
  console.log(" ".repeat(leftPadding) + str);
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
    cli._interface.prompt();
  });

  cli._interface.on("close", () => {
    console.log("\x1b[31m%s\x1b[0m", "CLI closed");
    process.exit(0);
  });

  // Bind to the events
  eventEmitter.on("man", (str) => {
    cli.responders.help(str);
  });

  eventEmitter.on("help", (str) => {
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

  eventEmitter.on("list checks", (str) => {
    cli.responders.listChecks(str);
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

  eventEmitter.on("clear", () => {
    cli.responders.clear();
  });

  // Responders
  cli.responders = {
    help: () => {
      const commands = {
        man: "Displays the manual for a command",
        help: "Displays this help message",
        exit: "Exits the CLI",
        stats: "Displays the system statistics",
        "list users": "Lists all users",
        "more user info --(userID)": "Displays more information about a specific user",
        "list checks [up][down]": "Lists all checks",
        "more check info -- (checkID)": "Displays more information about a specific check",
        "list logs": "Lists all logs",
        "more log info -- (fileName)": "Displays more information about a specific log file",
      };

      cli.horizontalLine();
      cli.centered("CLI Manual");
      cli.horizontalLine();
      cli.verticalSpace(2);

      console.log("\x1b[34m%s\x1b[0m", "Available commands:");

      for (const key in commands) {
        if (Object.hasOwnProperty.call(commands, key)) {
          const value = commands[key];
          const line = `\x1b[33m${key}\x1b[0m:`;
          const padding = " ".repeat(40 - line.length);
          console.log(line + padding + "\x1b[36m" + value + "\x1b[0m");
        }
      }
    },
    exit: () => {
      cli._interface.close();
    },

    stats: () => {
      const stats = {
        "Load Average": loadavg()
          .map((avg) => `${avg.toFixed(2)}`)
          .join(", "),
        "CPU Count": cpus().length,
        "Free Memory": freemem(),
        "Current Malloced Memory": getHeapStatistics().malloced_memory,
        "Peak Malloced Memory": getHeapStatistics().peak_malloced_memory,
        "Available Heap Used (%)": `${(
          (getHeapStatistics().used_heap_size / getHeapStatistics().total_heap_size) *
          100
        ).toFixed(2)}%`,
        Uptime: `${Math.floor(process.uptime() / 60)} minutes`,
        "Node Version": process.version,
        Platform: process.platform,
        Architecture: process.arch,
        "Process ID": process.pid,
        "Process Title": process.title,
        "Process CWD": process.cwd(),
        "Process Exec Path": process.execPath,
        "Process Memory Usage": JSON.stringify(process.memoryUsage(), null, 2),
        "Process CPU Usage": JSON.stringify(process.cpuUsage(), null, 2),
      };

      cli.horizontalLine();
      cli.centered("System Statistics");
      cli.horizontalLine();
      cli.verticalSpace(2);

      for (const key in stats) {
        if (Object.hasOwnProperty.call(stats, key)) {
          const value = stats[key];
          console.log(`\x1b[33m${key}\x1b[0m: \x1b[36m${value}\x1b[0m`);
        }
      }
    },

    listUsers: () => {
      lib.list("users", (err, users) => {
        if (!err && users && users.length > 0) {
          users.forEach((user) => {
            lib.read("users", user, (err, userData) => {
              if (!err && userData) {
                cli.verticalSpace(1);
                cli.horizontalLine();
                console.log(`User ID: ${user}`);
                cli.verticalSpace(1);
                const userChecks = userData.checks || [];
                delete userData.checks;
                delete userData.hashedPassword;
                console.table(userData);
                cli.verticalSpace(1);
                console.log("Checks associated with this user:");
                console.table(userChecks.map((check) => ({ CheckID: check })));
                cli.verticalSpace(1);
              } else {
                console.log(`Error reading user data for ${user}`);
              }
            });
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

    listChecks: (str) => {
      const filter = str.split("--")[1]?.trim();
      lib.list("checks", (err, checks) => {
        if (!err && checks && checks.length > 0) {
          checks.forEach((check) => {
            lib.read("checks", check, (err, checkData) => {
              if (!err && checkData) {
                if (
                  !filter ||
                  (filter === "up" && checkData.state === "up") ||
                  (filter === "down" && checkData.state === "down")
                ) {
                  cli.verticalSpace(1);
                  cli.horizontalLine();
                  console.log(`Check ID: ${check}`);
                  cli.verticalSpace(1);
                  console.table(checkData);
                  cli.verticalSpace(1);
                }
              } else {
                console.log(`Error reading check data for ${check}`);
              }
            });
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
      logs.list(true, (err, logFiles) => {
        if (!err && logFiles && logFiles.length > 0) {
          cli.verticalSpace(1);
          cli.horizontalLine();
          console.log("\x1b[33m%s\x1b[0m", "Available Log Files:");
          logFiles.forEach((logFile) => {
            console.log(`- ${logFile}`);
          });
          cli.verticalSpace(1);
        } else {
          console.log("No log files found");
        }
      });
    },

    moreLogInfo: (str) => {
      const logFileName = str.split("--")[1]?.trim();
      if (logFileName) {
        logs.decompress(logFileName, (err, logData) => {
          if (!err && logData) {
            cli.verticalSpace(1);
            cli.horizontalLine();
            console.log(`Log File: ${logFileName}`);
            cli.verticalSpace(1);
            console.log(logData);
            cli.verticalSpace(1);
          } else {
            console.log("Log file not found or could not be decompressed");
          }
        });
      } else {
        console.log("Please provide a valid log file name");
      }
    },

    clear: () => {
      // Clear the console
      console.clear();
    },
  };

  // Start the CLI
  console.log("\x1b[34m%s\x1b[0m", "Type 'help' for a list of commands");
  console.log("\x1b[34m%s\x1b[0m", "Type 'exit' to quit the CLI");
  debug("CLI initialized");
  cli._interface.prompt();
};
