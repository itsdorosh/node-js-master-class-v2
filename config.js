const environments = {};

environments.staging = {
  httpPort: 3000,
  httpsPort: 3001,
  envName: "staging",
  hashingSecret: "thisIsASecret",
};

environments.production = {
  httpPort: 8000,
  httpsPort: 8001,
  envName: "production",
  hashingSecret: "thisIsASecret",
};

// Determine which environment was passed as a command-line argument

const NODE_ENV =
  typeof process.env.NODE_ENV === "string"
    ? process.env.NODE_ENV.toLowerCase()
    : "";

export const environment = environments[NODE_ENV]
  ? environments[NODE_ENV]
  : environments.staging;
