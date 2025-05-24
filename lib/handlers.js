import { lib } from "./data.js";
import { helpers } from "./helpers.js";

export const handlers = {
  ping: (data, callback) => {
    callback(200, { message: "pong" });
  },

  notFound: (data, callback) => {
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
        typeof data.payload.firstName === "string" &&
        data.payload.firstName.trim().length > 0
          ? data.payload.firstName.trim()
          : false;

      const lastName =
        typeof data.payload.lastName === "string" &&
        data.payload.lastName.trim().length > 0
          ? data.payload.lastName.trim()
          : false;

      const phone =
        typeof data.payload.phone === "string" &&
        data.payload.phone.trim().length === 10
          ? data.payload.phone.trim()
          : false;

      const password =
        typeof data.payload.password === "string" &&
        data.payload.password.trim().length > 0
          ? data.payload.password.trim()
          : false;

      const tosAgreement =
        typeof data.payload.tosAgreement === "boolean" &&
        data.payload.tosAgreement === true
          ? true
          : false;

      if (firstName && lastName && phone && password && tosAgreement) {
        lib.read("users", phone, (err, data) => {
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
        typeof data.queryStringObject.phone === "string" &&
        data.queryStringObject.phone.trim().length === 10
          ? data.queryStringObject.phone.trim()
          : false;

      if (phone) {
        const token =
          typeof data.headers.token === "string" ? data.headers.token : false;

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
              error:
                "Missing required token in the headers or token is invalid",
            });
          }
        });
      } else {
        callback(400, { error: "Missing required field: phone" });
      }
    },
    PUT: (data, callback) => {
      const phone =
        typeof data.payload.phone === "string" &&
        data.payload.phone.trim().length === 10
          ? data.payload.phone.trim()
          : false;

      const firstName =
        typeof data.payload.firstName === "string" &&
        data.payload.firstName.trim().length > 0
          ? data.payload.firstName.trim()
          : false;

      const lastName =
        typeof data.payload.lastName === "string" &&
        data.payload.lastName.trim().length > 0
          ? data.payload.lastName.trim()
          : false;

      const password =
        typeof data.payload.password === "string" &&
        data.payload.password.trim().length > 0
          ? data.payload.password.trim()
          : false;

      if (phone) {
        if (firstName || lastName || password) {
          const token =
            typeof data.headers.token === "string" ? data.headers.token : false;

          handlers.verifyToken(token, phone, (tokenIsValid) => {
            if (tokenIsValid) {
              lib.read("users", phone, (err, userData) => {
                if (!err) {
                  const updatedData = {
                    ...userData,
                    firstName: firstName || userData.firstName,
                    lastName: lastName || userData.lastName,
                    hashedPassword:
                      helpers.hash(password) || userData.hashedPassword,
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
                error:
                  "Missing required token in the headers or token is invalid",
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
        typeof data.queryStringObject.phone === "string" &&
        data.queryStringObject.phone.trim().length === 10
          ? data.queryStringObject.phone.trim()
          : false;

      if (phone) {
        const token =
          typeof data.headers.token === "string" ? data.headers.token : false;

        handlers.verifyToken(token, phone, (tokenIsValid) => {
          if (tokenIsValid) {
            lib.read("users", phone, (err) => {
              if (!err) {
                lib.delete("users", phone, (err) => {
                  if (!err) {
                    callback(200);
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
              error:
                "Missing required token in the headers or token is invalid",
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
      const phone =
        typeof data.payload.phone === "string" &&
        data.payload.phone.trim().length === 10
          ? data.payload.phone.trim()
          : false;

      const password =
        typeof data.payload.password === "string" &&
        data.payload.password.trim().length > 0
          ? data.payload.password.trim()
          : false;

      if (phone && password) {
        lib.read("users", phone, (err, userData) => {
          if (!err && userData) {
            const hashedPassword = helpers.hash(password);

            if (hashedPassword === userData.hashedPassword) {
              const tokenId = helpers.createRandomString(20);
              const expires = Date.now() + 1000 * 60 * 60;
              const tokenObject = { phone, id: tokenId, expires };

              lib.create("tokens", tokenId, tokenObject, (err) => {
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
        typeof data.queryStringObject.tokenId === "string" &&
        data.queryStringObject.tokenId.trim().length === 20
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
        typeof data.payload.tokenId === "string" &&
        data.payload.tokenId.trim().length === 20
          ? data.payload.tokenId.trim()
          : false;

      const extend =
        typeof data.payload.extend === "boolean" && data.payload.extend === true
          ? true
          : false;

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
        typeof data.queryStringObject.tokenId === "string" &&
        data.queryStringObject.tokenId.trim().length === 20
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
      if (
        !err &&
        tokenObject.phone === phone &&
        tokenObject.expires > Date.now()
      ) {
        callback(true);
      } else {
        callback(false);
      }
    });
  },
};
