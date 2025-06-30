import { env } from "process";

const environments = {};

environments.staging = {
  httpPort: 3000,
  httpsPort: 3001,
  envName: "staging",
  hashingSecret: "thisIsASecret",
  maxChecks: 5,
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    from: process.env.TWILIO_NUMBER,
  },
  templateGlobals: {
    appName: "UptimeChecker",
    companyName: "NotARealCompany, Inc",
    yearCreated: "2025",
    baseUrl: "http://localhost:3000/"
  },
};

environments.testing = {
  httpPort: 4000,
  httpsPort: 4001,
  envName: "testing",
  hashingSecret: "thisIsASecret",
  maxChecks: 5,
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    from: process.env.TWILIO_NUMBER,
  },
  templateGlobals: {
    appName: "UptimeChecker",
    companyName: "NotARealCompany, Inc",
    yearCreated: "2025",
    baseUrl: "http://localhost:4000/"
  },
};

environments.production = {
  httpPort: 8000,
  httpsPort: 8001,
  envName: "production",
  hashingSecret: "thisIsASecret",
  maxChecks: 5,
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    from: process.env.TWILIO_NUMBER,
  },
    templateGlobals: {
    appName: "UptimeChecker",
    companyName: "NotARealCompany, Inc",
    yearCreated: "2025",
    baseUrl: "http://localhost:8000/"
  },
};

// Determine which environment was passed as a command-line argument
const NODE_ENV = typeof env.NODE_ENV === "string" ? env.NODE_ENV.toLowerCase() : "";
export const environment = environments[NODE_ENV] ? environments[NODE_ENV] : environments.staging;
