import { appendFile, close, open, readdir, readFile, truncate, writeFile } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { gzip, unzip } from "zlib";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const logs = {};

logs.baseDir = join(__dirname, "/../.logs");

logs.append = (logFileName, logString, callback) => {
  open(`${logs.baseDir}/${logFileName}.log`, "a", (err, fileDescriptor) => {
    if (!err && fileDescriptor) {
      appendFile(fileDescriptor, logString + "\n", (err) => {
        if (!err) {
          close(fileDescriptor, (err) => {
            if (!err) {
              callback(null);
            } else {
              callback("Error while closing the file");
            }
          });
        } else {
          callback("Error appending to a file");
        }
      });
    } else {
      callback("Could not open file to append new line");
    }
  });
};

logs.list = (includeCompressedLogs, callback) => {
  readdir(logs.baseDir, (err, data) => {
    if (!err && data && data.length) {
      const trimmedFileNames = [];
      data.forEach((fileName) => {
        if (fileName.includes(".log")) {
          trimmedFileNames.push(fileName.replace(".log", ""));
        }

        if (fileName.includes(".gz.b64") && includeCompressedLogs) {
          trimmedFileNames.push(fileName.replace(".gz.b64", ""));
        }
      });

      callback(null, trimmedFileNames);
    }
  });
};

logs.compress = (logId, newFileId, callback) => {
  const srcFile = `${logId}.log`;
  const destFile = `${newFileId}.gz.b64`;

  readFile(`${logs.baseDir}/${srcFile}`, "utf-8", (err, inputString) => {
    if (!err && inputString) {
      gzip(inputString, (err, buffer) => {
        if (!err && buffer) {
          open(`${logs.baseDir}/${destFile}`, "wx", (err, fileDescriptor) => {
            if (!err && fileDescriptor) {
              writeFile(fileDescriptor, buffer.toString("base64"), (err) => {
                if (!err) {
                  close(fileDescriptor, (err) => {
                    if (!err) {
                      callback(null);
                    } else {
                      callback(err);
                    }
                  });
                } else {
                  callback(err);
                }
              });
            } else {
              callback(err);
            }
          });
        } else {
          callback(err);
        }
      });
    } else {
      callback(err);
    }
  });
};

logs.decompress = (fileId, callback) => {
  const fileName = `${fileId}.gz.b64`;
  readFile(`${logs.baseDir}/${fileName}`, "utf-8", (err, str) => {
    if (!err && str) {
      const inputBuffer = Buffer.from(str, "base64");
      unzip(inputBuffer, (err, outputBuffer) => {
        if (!err && outputBuffer) {
          const outputBufferStr = outputBuffer.toString();
          callback(null, outputBufferStr);
        } else {
          callback(err);
        }
      });
    } else {
      callback(err);
    }
  });
};

logs.truncate = (logId, callback) => {
  truncate(`${logs.baseDir}/${logId}.log`, 0, (err) => {
    if (!err) {
      callback(null);
    } else {
      callback(err);
    }
  });
};

export { logs };
