
import { authClient } from "./auth-client";

export async function getAuthToken() {
  const { data, error } = await authClient.token();

  if (error) {
    throw new Error("Could not get authentication token");
  }

  if (!data?.token) {
    throw new Error("JWT token was not returned");
  }

  return data.token;
}
