import { open, writeFile, close, readFile, ftruncate, unlink, readdir } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

import { helpers } from "./helpers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const lib = {
  baseDir: join(__dirname, "/../.data/"),

  create(dir, file, data, callback) {
    open(`${this.baseDir}/${dir}/${file}.json`, "wx", (err, fileDescriptor) => {
      if (!err && fileDescriptor) {
        writeFile(fileDescriptor, JSON.stringify(data), (err) => {
          if (!err) {
            close(fileDescriptor, (err) => {
              if (!err) {
                callback(null);

                return;
              }

              callback(`Error while closing the file`);
            });

            return;
          }

          callback(`Error writing to new file`);
        });

        return;
      }

      callback(`Could not create new file, it may already exist`);
    });
  },

  read(dir, file, callback) {
    readFile(`${this.baseDir}/${dir}/${file}.json`, "utf-8", (err, data) =>
      callback(err, helpers.parseJsonToObject(data))
    );
  },

  update(dir, file, data, callback) {
    open(`${this.baseDir}/${dir}/${file}.json`, "r+", (err, fileDescriptor) => {
      if (!err && fileDescriptor) {
        ftruncate(fileDescriptor, (err) => {
          if (!err) {
            writeFile(fileDescriptor, JSON.stringify(data), (err) => {
              if (!err) {
                close(fileDescriptor, (err) => {
                  if (!err) {
                    callback(null);
                    return;
                  }

                  callback(`Error while closing the file`);
                });

                return;
              }

              callback(`Error writing to an existing file`);
            });

            return;
          }

          callback(`Error while truncating the file`);
        });

        return;
      }

      callback(`Could not open the file for updating, it may not exist yet`);
    });
  },

  delete(dir, file, callback) {
    unlink(`${this.baseDir}/${dir}/${file}.json`, (err) => {
      if (!err) {
        callback(null);
        return;
      }

      callback(`Error while deleting a file`);
    });
  },

  list(dir, callback) {
    readdir(`${lib.baseDir}/${dir}/`, (err, data) => {
      if (!err && data && data.length) {
        const trimmedFileNames = [];

        data.forEach((fileName) => trimmedFileNames.push(fileName.replace(".json", "")));

        callback(null, trimmedFileNames);
      } else {
        callback(err, data);
      }
    });
  },
};
