import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable");
}

const globalForMongo = globalThis;

async function getDb() {
  if (!globalForMongo._caterproMongoClient) {
    globalForMongo._caterproMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
  }

  if (!globalForMongo._caterproMongoPromise) {
    globalForMongo._caterproMongoPromise = globalForMongo._caterproMongoClient
      .connect()
      .catch((err) => {
        globalForMongo._caterproMongoPromise = undefined;
        throw err;
      });
  }

  const client = await globalForMongo._caterproMongoPromise;
  return client.db(process.env.DB_NAME || "caterpro");
}

const db = await getDb();

const ISSUER = (
  process.env.BETTER_AUTH_URL ||
  process.env.AUTH_URL ||
  "https://caterpro-client-ashy.vercel.app"
).replace(/\/+$/, "");

const trustedOrigins = Array.from(
  new Set(
    [
      ISSUER,
      "https://caterpro-client-ashy.vercel.app",
      process.env.CLIENT_URL?.replace(/\/+$/, ""),
      process.env.NODE_ENV !== "production" ? "http://localhost:3000" : null,
    ].filter(Boolean)
  )
);

export const auth = betterAuth({
  baseURL: ISSUER,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: false },
      status: { type: "string", defaultValue: "active", input: false },
      phone: { type: "string", required: false },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: ISSUER,
        audience: ISSUER,
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
    nextCookies(),
  ],
});