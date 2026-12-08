
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin, jwt } from "better-auth/plugins";
import nodemailer from "nodemailer";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME;
const secret = process.env.BETTER_AUTH_SECRET;

if (!uri) {
  throw new Error("MONGODB_URI is missing");
}

if (!dbName) {
  throw new Error("DB_NAME is missing");
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing");
}

const client = new MongoClient(uri);
const db = client.db(dbName);

export const auth = betterAuth({
  appName: "BookNook",
  baseURL: process.env.BETTER_AUTH_URL,
  secret,

  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: false,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      try {
        const host = process.env.SMTP_HOST?.trim();
        const port = Number(process.env.SMTP_PORT);
        const username = process.env.SMTP_USER;
        const password = process.env.SMTP_PASS;
        const from = process.env.SMTP_FROM?.trim();

        if (
          !host ||
          !Number.isInteger(port) ||
          port < 1 ||
          port > 65535 ||
          !username ||
          !password ||
          !from
        ) {
          throw new Error("SMTP settings are incomplete.");
        }

        const transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user: username, pass: password },
        });

        await transporter.sendMail({
          from,
          to: user.email,
          subject: "Reset your BookNook password",
          text: `We received a request to reset your BookNook password.\n\nUse the link below to choose a new password. This link expires in one hour.\n\n${url}\n\nIf you did not request this change, you can ignore this email.`,
        });
      } catch {
        // Keep reset-request responses indistinguishable for known and unknown accounts.
        console.error("Password reset email delivery failed.");
      }
    },
  },

  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
    }),

    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          sub: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
  ],

socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  },
},

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 7 * 24 * 60 * 60,
    },
  },
});
