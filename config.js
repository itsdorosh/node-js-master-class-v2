const environments = {};

environments.staging = {
  httpPort: 3000,
  httpsPort: 3001,
  envName: "staging",
};

environments.production = {
  httpPort: 5000,
  httpsPort: 5001,
  envName: "production",
};

// Determine which environment was passed as a command-line argument

const NODE_ENV =
  typeof process.env.NODE_ENV === "string"
    ? process.env.NODE_ENV.toLowerCase()
    : "";

export const environment = environments[NODE_ENV]
  ? environments[NODE_ENV]
  : environments.staging;
