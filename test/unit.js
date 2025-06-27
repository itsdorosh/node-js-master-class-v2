// Dependencies
import assert from "assert";

import { helpers } from "./../lib/helpers.js";
import { logs } from "./../lib/logs.js";

export const unit = {};
const xunit = {};

// Assert that the getANumber function is returning a number
unit["helpers.getANumber should return a number"] = function (done) {
  var val = helpers.getANumber();
  assert.equal(typeof val, "number");
  done();
};

// Assert that the getANumber function is returning 1
unit["helpers.getANumber should return 1"] = function (done) {
  var val = helpers.getANumber();
  assert.equal(val, 1);
  done();
};

// Assert that the getANumber function is returning 2
xunit["helpers.getNumberOne should return 2"] = function (done) {
  var val = helpers.getANumber();
  assert.equal(val, 2);
  done();
};

unit["logs.llist should return an array of log names"] = function (done) {
  logs.list(true, function (err, logNames) {
    assert.equal(err, null);
    assert.ok(Array.isArray(logNames));
    assert.ok(logNames.length);
    done();
  });
};

unit["logs.truncate should not throw an error if logId does not exist"] = function (done) {
  logs.truncate("nonExistentLogId", (err) => {
    assert.doesNotThrow(() => {
      // This block should not throw an error
      logs.truncate("nonExistentLogId", (err) => {
        assert.ok(err);
        done();
      });
    }, Error, "Expected no error to be thrown");
  });
};

unit["logs.truncate should throw an error if logId is not a string"] = function (done) {
  assert.throws(() => {
    logs.truncate(12345, (err) => {
      assert.ok(err);
      done();
    });
  }, Error, "Expected an error to be thrown for non-string logId");
};
