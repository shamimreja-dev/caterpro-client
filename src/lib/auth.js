import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const client = (globalThis._caterproMongo ||= new MongoClient(process.env.MONGODB_URI));
const db = client.db(process.env.DB_NAME || "caterpro");
const ISSUER = process.env.BETTER_AUTH_URL;

export const auth = betterAuth({
  baseURL: ISSUER,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  trustedOrigins: [ISSUER],
  emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 64 },
  socialProviders: process.env.GOOGLE_CLIENT_ID
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : {},
  user: {
    additionalFields: {
      // input:false => nobody can set role/status from the browser (no self-assigned Manager/Admin)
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
        definePayload: ({ user }) => ({ id: user.id, email: user.email, name: user.name, role: user.role }),
      },
    }),
    nextCookies(),
  ],
});