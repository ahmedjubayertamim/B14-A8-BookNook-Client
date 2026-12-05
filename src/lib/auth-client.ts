
import { createAuthClient } from "better-auth/react";
import {
  adminClient,
  jwtClient,
} from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    adminClient(),
    jwtClient(),
  ],

  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
});
