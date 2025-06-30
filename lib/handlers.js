import { parse } from "url";
import { resolve } from "dns";
import { performance } from "perf_hooks";
import { debuglog } from "util";

import { environment } from "../config.js";
import { lib } from "./data.js";
import { helpers } from "./helpers.js";

const debug = debuglog("perf");

export const handlers = {
  index: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Uptime Monitoring - Made Simple",
        "head.description": "We offer free uptime monitoring for HTTP/HTTPS sites, with no sign-up required.",
        "body.title": "Hello, templated world!",
        "body.class": "index",
      };

      helpers.getTemplate("index", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    } else {
      callback(405, undefined, "text/html");
    }
  },

  public: (data, callback) => {
    if (data.method === "GET") {
      const trimmedAssetName = data.path.replace("public/", "").trim();

      if (trimmedAssetName) {
        helpers.getStaticAsset(trimmedAssetName, (err, assetData) => {
          if (!err && assetData) {
            let contentType = "text/plain";

            if (trimmedAssetName.endsWith(".css")) {
              contentType = "text/css";
            } else if (trimmedAssetName.endsWith(".js")) {
              contentType = "text/javascript";
            } else if (trimmedAssetName.endsWith(".png")) {
              contentType = "image/png";
            } else if (trimmedAssetName.endsWith(".jpg")) {
              contentType = "image/jpeg";
            } else if (trimmedAssetName.endsWith(".jpeg")) {
              contentType = "image/jpeg";
            } else if (trimmedAssetName.endsWith(".ico")) {
              contentType = "image/x-icon";
            }

            callback(200, assetData, contentType);
          } else {
            callback(500);
          }
        });
      } else {
        callback(404);
      }
    } else {
      callback(405);
    }
  },

  accountCreate: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Create an Account",
        "head.description": "Sign up is easy and only takes a few seconds.",
        "body.class": "accountCreate",
      };

      helpers.getTemplate("accountCreate", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    }
  },

  sessionCreate: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Login to your Account",
        "head.description": "Please enter your phone number and password to access your account.",
        "body.class": "sessionCreate",
      };

      helpers.getTemplate("sessionCreate", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    }
  },

  sessionDeleted: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Logged Out",
        "head.description": "You have been logged out of your account.",
        "body.class": "sessionDeleted",
      };
      helpers.getTemplate("sessionDeleted", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    } else {
      callback(405, undefined, "text/html");
    }
  },

  checksList: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Dashboard",
        "head.description": "View and manage your checks.",
        "body.class": "checksList",
      };

      helpers.getTemplate("checksList", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    } else {
      callback(405, undefined, "text/html");
    }
  },

  checksCreate: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Create a New Check",
        "head.description": "Create a new check to monitor your sites.",
        "body.class": "checksCreate",
      };

      helpers.getTemplate("checksCreate", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    } else {
      callback(405, undefined, "text/html");
    }
  },

  checksEdit: (data, callback) => {
    if (data.method === "GET") {
      const templateData = {
        "head.title": "Edit a Check",
        "head.description": "Edit an existing check.",
        "body.class": "checksEdit",
      };

      helpers.getTemplate("checksEdit", templateData, (err, content) => {
        if (!err && content) {
          helpers.addUniversalTemplates(content, templateData, (err, finalContent) => {
            if (!err && finalContent) {
              callback(200, finalContent, "text/html");
            } else {
              callback(500, undefined, "text/html");
            }
          });
        } else {
          callback(500, undefined, "text/html");
        }
      });
    } else {
      callback(405, undefined, "text/html");
    }
  },

  ping: (_data, callback) => {
    callback(200, { message: "pong" });
  },

  notFound: (_data, callback) => {
    callback(404);
  },

  users: (data, callback) => {
    const acceptableMethods = ["POST", "GET", "PUT", "DELETE"];

    if (acceptableMethods.includes(data.method)) {
      handlers._users[data.method](data, callback);
    } else {
      callback(405);
    }
  },

  tokens: (data, callback) => {
    const acceptableMethods = ["POST", "GET", "PUT", "DELETE"];

    if (acceptableMethods.includes(data.method)) {
      handlers._tokens[data.method](data, callback);
    } else {
      callback(405);
    }
  },

  _users: {
    POST: (data, callback) => {
      const firstName =
        typeof data.payload.firstName === "string" && data.payload.firstName.trim().length > 0
          ? data.payload.firstName.trim()
          : false;

      const lastName =
        typeof data.payload.lastName === "string" && data.payload.lastName.trim().length > 0
          ? data.payload.lastName.trim()
          : false;

      const phone =
        typeof data.payload.phone === "string" && data.payload.phone.trim().length === 10
          ? data.payload.phone.trim()
          : false;

      const password =
        typeof data.payload.password === "string" && data.payload.password.trim().length > 0
          ? data.payload.password.trim()
          : false;

      const tosAgreement =
        typeof data.payload.tosAgreement === "boolean" && data.payload.tosAgreement === true ? true : false;

      if (firstName && lastName && phone && password && tosAgreement) {
        lib.read("users", phone, (err) => {
          if (err) {
            const hashedPassword = helpers.hash(password);

            if (hashedPassword) {
              const userObject = {
                firstName,
                lastName,
                phone,
                hashedPassword,
                tosAgreement,
              };

              lib.create("users", phone, userObject, (err) => {
                if (!err) {
                  callback(201);
                } else {
                  console.error(err);
                  callback(500, { error: "cound not create the user" });
                }
              });
            } else {
              callback(500, { error: "could not create hashed password" });
            }
          } else {
            callback(400, {
              error: "A user with that phone number already exists",
            });
          }
        });
      } else {
        callback(400, { error: "Missing required fields" });
      }
    },
    GET: (data, callback) => {
      const phone =
        typeof data.queryStringObject.phone === "string" && data.queryStringObject.phone.trim().length === 10
          ? data.queryStringObject.phone.trim()
          : false;

      if (phone) {
        const token = typeof data.headers.token === "string" ? data.headers.token : false;

        handlers.verifyToken(token, phone, (tokenIsValid) => {
          if (tokenIsValid) {
            lib.read("users", phone, (err, data) => {
              if (!err) {
                delete data.hashedPassword;
                callback(200, data);
              } else {
                callback(404, { error: "User not found" });
              }
            });
          } else {
            callback(403, {
              error: "Missing required token in the headers or token is invalid",
            });
          }
        });
      } else {
        callback(400, { error: "Missing required field: phone" });
      }
    },
    PUT: (data, callback) => {
      const phone =
        typeof data.payload.phone === "string" && data.payload.phone.trim().length === 10
          ? data.payload.phone.trim()
          : false;

      const firstName =
        typeof data.payload.firstName === "string" && data.payload.firstName.trim().length > 0
          ? data.payload.firstName.trim()
          : false;

      const lastName =
        typeof data.payload.lastName === "string" && data.payload.lastName.trim().length > 0
          ? data.payload.lastName.trim()
          : false;

      const password =
        typeof data.payload.password === "string" && data.payload.password.trim().length > 0
          ? data.payload.password.trim()
          : false;

      if (phone) {
        if (firstName || lastName || password) {
          const token = typeof data.headers.token === "string" ? data.headers.token : false;

          handlers.verifyToken(token, phone, (tokenIsValid) => {
            if (tokenIsValid) {
              lib.read("users", phone, (err, userData) => {
                if (!err) {
                  const updatedData = {
                    ...userData,
                    firstName: firstName || userData.firstName,
                    lastName: lastName || userData.lastName,
                    hashedPassword: helpers.hash(password) || userData.hashedPassword,
                  };

                  lib.update("users", phone, updatedData, (err) => {
                    if (!err) {
                      callback(200);
                    } else {
                      callback(500, { error: "Cound not update the user" });
                    }
                  });
                } else {
                  callback(400, { error: "Specified user does not exists" });
                }
              });
            } else {
              callback(403, {
                error: "Missing required token in the headers or token is invalid",
              });
            }
          });
        } else {
          callback(400, { error: "Missing fields for update" });
        }
      } else {
        callback(400, { error: "Missing required field: phone" });
      }
    },
    DELETE: (data, callback) => {
      const phone =
        typeof data.queryStringObject.phone === "string" && data.queryStringObject.phone.trim().length === 10
          ? data.queryStringObject.phone.trim()
          : false;

      if (phone) {
        const token = typeof data.headers.token === "string" ? data.headers.token : false;

        handlers.verifyToken(token, phone, (tokenIsValid) => {
          if (tokenIsValid) {
            lib.read("users", phone, (err, userData) => {
              if (!err) {
                lib.delete("users", phone, (err) => {
                  if (!err) {
                    let checksDeleted = 0;
                    let deletionErrors = false;

                    const userChecks =
                      typeof userData.checks === "object" && Array.isArray(userData.checks) ? userData.checks : [];

                    if (userChecks.length) {
                      userChecks.forEach((checkId) => {
                        lib.delete("checks", checkId, (err) => {
                          if (err) {
                            deletionErrors = true;
                          }

                          checksDeleted++;

                          if (userChecks.length === checksDeleted) {
                            if (!deletionErrors) {
                              callback(200);
                            } else {
                              callback(500, {
                                error: "Error while deleting checks of the users",
                              });
                            }
                          }
                        });
                      });
                    } else {
                      callback(200);
                    }
                  } else {
                    callback(500, {
                      error: "Cound not delete the specified user",
                    });
                  }
                });
              } else {
                callback(400, { error: "Specified user does not exists" });
              }
            });
          } else {
            callback(403, {
              error: "Missing required token in the headers or token is invalid",
            });
          }
        });
      } else {
        callback(400, { error: "Missing required field: phone" });
      }
    },
  },

  _tokens: {
    POST: (data, callback) => {
      performance.mark("enter function");
      const phone =
        typeof data.payload.phone === "string" && data.payload.phone.trim().length === 10
          ? data.payload.phone.trim()
          : false;

      const password =
        typeof data.payload.password === "string" && data.payload.password.trim().length > 0
          ? data.payload.password.trim()
          : false;

      performance.mark("inputs validated");

      if (phone && password) {
        performance.mark("beggining user lookup");

        lib.read("users", phone, (err, userData) => {
          performance.mark("user lookup complete");

          if (!err && userData) {
            performance.mark("hashing password begins");
            const hashedPassword = helpers.hash(password);
            performance.mark("hashing password completed");

            if (hashedPassword === userData.hashedPassword) {
              performance.mark("creting data for token");

              const tokenId = helpers.createRandomString(20);
              const expires = Date.now() + 1000 * 60 * 60;
              const tokenObject = { phone, id: tokenId, expires };

              performance.mark("beggining storing token data");
              lib.create("tokens", tokenId, tokenObject, (err) => {
                performance.mark("storing token complete");

                performance.measure("Begging to end", "enter function", "storing token complete");
                performance.measure("Validated user nputs", "enter function", "inputs validated");
                performance.measure("User lookup", "beggining user lookup", "user lookup complete");
                performance.measure("Password hashing", "hashing password begins", "hashing password completed");
                performance.measure("Token data creation", "creting data for token", "beggining storing token data");
                performance.measure("Token storing", "beggining storing token data", "storing token complete");

                console.log("");

                const measurements = performance.getEntriesByType("measure");
                measurements.forEach((measurement) =>
                  debug("\x1b[33m%s\x1b[0m", `${measurement.name} :: ${measurement.duration}`)
                );

                if (!err) {
                  callback(200, tokenObject);
                } else {
                  callback(500, { error: "Could not create the new token" });
                }
              });
            } else {
              callback(400, {
                error: "Password did not match the specified user",
              });
            }
          } else {
            callback(400, { error: "Could not find the specified user" });
          }
        });
      } else {
        callback(400, { error: "Missing required field(s)" });
      }
    },

    GET: (data, callback) => {
      const tokenId =
        typeof data.queryStringObject.tokenId === "string" && data.queryStringObject.tokenId.trim().length === 20
          ? data.queryStringObject.tokenId.trim()
          : false;

      if (tokenId) {
        lib.read("tokens", tokenId, (err, tokenObject) => {
          if (!err) {
            callback(200, tokenObject);
          } else {
            callback(404, {
              error: "Could not find the token",
            });
          }
        });
      } else {
        callback(400, { error: "Missing required field" });
      }
    },

    PUT: (data, callback) => {
      const tokenId =
        typeof data.payload.tokenId === "string" && data.payload.tokenId.trim().length === 20
          ? data.payload.tokenId.trim()
          : false;

      const extend = typeof data.payload.extend === "boolean" && data.payload.extend === true ? true : false;

      if (tokenId && extend) {
        lib.read("tokens", tokenId, (err, tokenObject) => {
          if (!err && tokenObject) {
            if (tokenObject.expires > Date.now()) {
              const updatedTokenObject = {
                ...tokenObject,
                expires: Date.now() + 1000 * 60 * 60,
              };
              lib.update("tokens", tokenId, updatedTokenObject, (err) => {
                if (!err) {
                  callback(200);
                } else {
                  callback(400, { error: "Couldn't update the token" });
                }
              });
            } else {
              callback(400, { error: "Specified token already expired" });
            }
          } else {
            callback(400, { error: "Specified token does not exist" });
          }
        });
      } else {
        callback(400, { error: "Missing required field" });
      }
    },

    DELETE: (data, callback) => {
      const tokenId =
        typeof data.queryStringObject.tokenId === "string" && data.queryStringObject.tokenId.trim().length === 20
          ? data.queryStringObject.tokenId.trim()
          : false;

      if (tokenId) {
        lib.read("tokens", tokenId, (err) => {
          if (!err) {
            lib.delete("tokens", tokenId, (err) => {
              if (!err) {
                callback(200);
              } else {
                callback(500, {
                  error: "Cound not delete the specified token",
                });
              }
            });
          } else {
            callback(400, { error: "Specified token does not exists" });
          }
        });
      } else {
        callback(400, { error: "Missing required field: tokenId" });
      }
    },
  },

  verifyToken(tokenId, phone, callback) {
    lib.read("tokens", tokenId, (err, tokenObject) => {
      if (!err && tokenObject.phone === phone && tokenObject.expires > Date.now()) {
        callback(true);
      } else {
        callback(false);
      }
    });
  },

  checks: (data, callback) => {
    const acceptableMethods = ["POST", "GET", "PUT", "DELETE"];

    if (acceptableMethods.includes(data.method)) {
      handlers._checks[data.method](data, callback);
    } else {
      callback(405);
    }
  },

  _checks: {
    POST: (data, callback) => {
      const protocol =
        typeof data.payload.protocol === "string" && ["http", "https"].includes(data.payload.protocol)
          ? data.payload.protocol
          : false;

      const url =
        typeof data.payload.url === "string" && data.payload.url.trim().length > 0 ? data.payload.url.trim() : false;

      const method =
        typeof data.payload.method === "string" && ["POST", "GET", "PUT", "DELETE"].includes(data.payload.method)
          ? data.payload.method
          : false;

      const successCodes =
        typeof data.payload.successCodes === "object" &&
        Array.isArray(data.payload.successCodes) &&
        data.payload.successCodes.length
          ? data.payload.successCodes
          : false;

      const timeoutSeconds =
        typeof data.payload.timeoutSeconds === "number" &&
        data.payload.timeoutSeconds % 1 === 0 &&
        data.payload.timeoutSeconds >= 1 &&
        data.payload.timeoutSeconds <= 5
          ? data.payload.timeoutSeconds
          : false;

      if ((protocol, url, method, successCodes, timeoutSeconds)) {
        const token = typeof data.headers.token === "string" ? data.headers.token : false;

        lib.read("tokens", token, (err, { phone }) => {
          if (!err) {
            handlers.verifyToken(token, phone, (tokenIsValid) => {
              if (tokenIsValid) {
                lib.read("users", phone, (err, userData) => {
                  if (!err) {
                    const userChecks =
                      typeof userData.checks === "object" && Array.isArray(userData.checks) ? userData.checks : [];

                    if (userChecks.length < environment.maxChecks) {
                      const parsedUrl = parse(`${protocol}://${url}`, true);

                      resolve(parsedUrl.hostname, (err, records) => {
                        if (!err && records) {
                          const checkId = helpers.createRandomString(20);
                          const checkObject = {
                            id: checkId,
                            phone,
                            protocol,
                            url,
                            method,
                            successCodes,
                            timeoutSeconds,
                          };

                          lib.create("checks", checkId, checkObject, (err) => {
                            if (!err) {
                              if (!userData.checks) {
                                userData.checks = [];
                              }

                              userData.checks = [...userData.checks, checkId];
                              lib.update("users", phone, userData, (err) => {
                                if (!err) {
                                  callback(200, checkObject);
                                } else {
                                  callback(500, {
                                    error: "could not update the user with the new check",
                                  });
                                }
                              });
                            } else {
                              callback(500, {
                                error: "Could not create the new check",
                              });
                            }
                          });
                        } else {
                          callback(400, { Error: "The hostname of the URL didn't resolve to any DNS entries" });
                        }
                      });
                    } else {
                      callback(400, {
                        error: `The user has already the maximum (${environment.maxChecks}) number of checks`,
                      });
                    }
                  } else {
                    callback(500, { error: "Could not find the user" });
                  }
                });
              } else {
                callback(403, {
                  error: "Token is not valid or already expired",
                });
              }
            });
          } else {
            callback(403, { error: "Could not find user token" });
          }
        });
      } else {
        callback(400, {
          error: "Missing required fields or fields are invalid",
        });
      }
    },

    GET: (data, callback) => {
      const checkId =
        typeof data.queryStringObject.checkId === "string" && data.queryStringObject.checkId.trim().length === 20
          ? data.queryStringObject.checkId.trim()
          : false;

      const token = typeof data.headers.token === "string" ? data.headers.token : false;

      if (checkId) {
        lib.read("checks", checkId, (err, checkData) => {
          if (!err) {
            handlers.verifyToken(token, checkData.phone, (tokenIsValid) => {
              if (tokenIsValid) {
                callback(200, checkData);
              } else {
                callback(403, { error: "Token is invalid or already expired" });
              }
            });
          } else {
            callback(404);
          }
        });
      } else {
        callback(404);
      }
    },

    PUT: (data, callback) => {
      const checkId =
        typeof data.payload.checkId === "string" && data.payload.checkId.trim().length === 20
          ? data.payload.checkId.trim()
          : false;

      const protocol =
        typeof data.payload.protocol === "string" && ["http", "https"].includes(data.payload.protocol)
          ? data.payload.protocol
          : false;

      const url =
        typeof data.payload.url === "string" && data.payload.url.trim().length > 0 ? data.payload.url.trim() : false;

      const method =
        typeof data.payload.method === "string" && ["POST", "GET", "PUT", "DELETE"].includes(data.payload.method)
          ? data.payload.method
          : false;

      const successCodes =
        typeof data.payload.successCodes === "object" &&
        Array.isArray(data.payload.successCodes) &&
        data.payload.successCodes.length
          ? data.payload.successCodes
          : false;

      const timeoutSeconds =
        typeof data.payload.timeoutSeconds === "number" &&
        data.payload.timeoutSeconds % 1 === 0 &&
        data.payload.timeoutSeconds >= 1 &&
        data.payload.timeoutSeconds <= 5
          ? data.payload.timeoutSeconds
          : false;

      if (checkId) {
        if (protocol || url || method || successCodes || timeoutSeconds) {
          lib.read("checks", checkId, (err, checkData) => {
            if (!err) {
              const token = typeof data.headers.token === "string" ? data.headers.token : false;

              handlers.verifyToken(token, checkData.phone, (tokenIsValid) => {
                if (tokenIsValid) {
                  const updatedCheck = {
                    ...checkData,
                    protocol: protocol || checkData.protocol,
                    url: url || checkData.url,
                    method: method || checkData.method,
                    successCodes: successCodes || checkData.successCodes,
                    timeoutSeconds: timeoutSeconds || checkData.timeoutSeconds,
                  };

                  lib.update("checks", checkId, updatedCheck, (err) => {
                    if (!err) {
                      callback(200, updatedCheck);
                    } else {
                      callback(500, { error: "Could not update the check" });
                    }
                  });
                } else {
                  callback(403, {
                    error: "Token is invalid or already expired",
                  });
                }
              });
            } else {
              callback(404);
            }
          });
        } else {
          callback(400, { error: "Missing data for update" });
        }
      } else {
        callback(400, { error: "Missing required field: checkId" });
      }
    },

    DELETE: (data, callback) => {
      const checkId =
        typeof data.queryStringObject.checkId === "string" && data.queryStringObject.checkId.trim().length === 20
          ? data.queryStringObject.checkId.trim()
          : false;

      const token = typeof data.headers.token === "string" ? data.headers.token : false;

      if (checkId) {
        lib.read("checks", checkId, (err, checkData) => {
          if (!err) {
            handlers.verifyToken(token, checkData.phone, (tokenIsValid) => {
              if (tokenIsValid) {
                lib.delete("checks", checkId, (err) => {
                  if (!err) {
                    lib.read("users", checkData.phone, (err, userData) => {
                      if (!err) {
                        if (userData.checks && userData.checks.length && userData.checks.includes(checkId)) {
                          userData.checks = userData.checks.filter((savedCheckId) => savedCheckId !== checkId);
                          lib.update("users", checkData.phone, userData, (err) => {
                            if (!err) {
                              callback(200);
                            } else {
                              callback(500, {
                                error: "could not update the user info about checks",
                              });
                            }
                          });
                        }
                      } else {
                        callback(500, {
                          error: "cound not find user for check deletion",
                        });
                      }
                    });
                  } else {
                    callback(500, { error: "Could not delete check" });
                  }
                });
              } else {
                callback(403, { error: "Token is invalid or already expired" });
              }
            });
          } else {
            callback(404);
          }
        });
      } else {
        callback(404);
      }
    },
  },
};
