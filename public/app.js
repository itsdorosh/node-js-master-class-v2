const app = {};

app.config = {
  sessionToken: false,
};

app.client = {};

app.client.request = (headers, path, method, queryStringObject, payload, callback) => {
  // Set defaults
  headers = typeof headers == "object" && headers !== null ? headers : {};
  path = typeof path == "string" ? path : "/";
  method =
    typeof method == "string" && ["GET", "POST", "PUT", "DELETE"].includes(method) ? method.toUpperCase() : "GET";
  queryStringObject = typeof queryStringObject == "object" && queryStringObject !== null ? queryStringObject : {};
  payload = typeof payload == "object" && payload !== null ? payload : {};

  // For each query string parameter sent, add it to the path
  let requestUrl = path + "?";
  let counter = 0;
  for (let queryKey in queryStringObject) {
    if (queryStringObject.hasOwnProperty(queryKey)) {
      counter++;
      // If this is the first query string parameter, add a ? to the end of the path
      if (counter > 1) {
        requestUrl += "&";
      }
      requestUrl += queryKey + "=" + encodeURIComponent(queryStringObject[queryKey]);
    }
  }

  // Create a new XMLHttpRequest object
  const xhr = new XMLHttpRequest();
  xhr.open(method, requestUrl, true);

  // Set the headers
  for (let headerKey in headers) {
    if (headers.hasOwnProperty(headerKey)) {
      xhr.setRequestHeader(headerKey, headers[headerKey]);
    }
  }

  xhr.onreadystatechange = () => {
    if (xhr.readyState == XMLHttpRequest.DONE) {
      const statusCode = xhr.status;
      let responseReturned = xhr.responseText;

      if (callback) {
        // Try to parse the response as JSON
        try {
          responseReturned = JSON.parse(responseReturned);
        } catch (e) {
          // If parsing fails, keep it as a string
        }

        // Call the callback with the status code and response
        callback(statusCode, responseReturned);
      }
    }
  };

  // If there is a payload, convert it to a string
  const payloadString = JSON.stringify(payload);

  // Send the request
  xhr.send(payloadString);
};

// Bind the forms
app.bindForms = function () {
  document.querySelector("form").addEventListener("submit", function (e) {
    // Stop it from submitting
    e.preventDefault();
    var formId = this.id;
    var path = this.action;
    var method = this.method.toUpperCase();

    // Hide the error message (if it's currently shown due to a previous error)
    document.querySelector("#" + formId + " .formError").style.display = "hidden";

    // Turn the inputs into a payload
    var payload = {};
    var elements = this.elements;
    for (var i = 0; i < elements.length; i++) {
      if (elements[i].type !== "submit") {
        var valueOfElement = elements[i].type == "checkbox" ? elements[i].checked : elements[i].value;
        payload[elements[i].name] = valueOfElement;
      }
    }

    // Call the API
    app.client.request(undefined, path, method, undefined, payload, function (statusCode, responsePayload) {
      // Display an error on the form if needed
      if (statusCode !== 200 && statusCode !== 201) {
        // Try to get the error from the api, or set a default error message
        var error =
          typeof responsePayload.Error == "string" ? responsePayload.Error : "An error has occured, please try again";

        // Set the formError field with the error text
        document.querySelector("#" + formId + " .formError").innerHTML = error;

        // Show (unhide) the form error field on the form
        document.querySelector("#" + formId + " .formError").style.display = "block";
      } else {
        // If successful, send to form response processor
        app.formResponseProcessor(formId, payload, responsePayload);
      }
    });
  });
};

// Form response processor
app.formResponseProcessor = function (formId, requestPayload, responsePayload) {
  var functionToCall = false;
  if (formId == "accountCreate") {
    console.log("Account created successfully:", responsePayload);

    // @TODO Do something here now that the account has been created successfully
  }
};

// Init (bootstrapping)
app.init = function () {
  // Bind all form submissions
  app.bindForms();
};

// Call the init processes after the window loads
window.onload = function () {
  app.init();
};
