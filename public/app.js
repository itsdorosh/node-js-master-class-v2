const app = {};

app.config = {
  "sessionToken": false
};

app.client = {};

app.client.request = (headers, path, method, queryStringObject, payload, callback) => {

  // Set defaults
  headers = typeof headers == 'object' && headers !== null ? headers : {};
  path = typeof path == 'string' ? path : '/';
  method = typeof method == 'string' && ['GET', 'POST', 'PUT', 'DELETE'].indexOf(method) > -1 ? method.toUpperCase() : 'GET';
  queryStringObject = typeof queryStringObject == 'object' && queryStringObject !== null ? queryStringObject : {};
  payload = typeof payload == 'object' && payload !== null ?
    payload : {};

  // For each query string parameter sent, add it to the path
  let requestUrl = path + '?';
  let counter = 0;
  for (let queryKey in queryStringObject) {
    if (queryStringObject.hasOwnProperty(queryKey)) {
      counter++;
      // If this is the first query string parameter, add a ? to the end of the path
      if (counter > 1) {
        requestUrl += '&';
      }
      requestUrl += queryKey + '=' + encodeURIComponent(queryStringObject[queryKey]);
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
