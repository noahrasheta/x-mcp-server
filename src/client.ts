import { TwitterApi } from "twitter-api-v2";

let clientInstance: TwitterApi | null = null;
let cachedUserId: string | null = null;

export function getClient(): TwitterApi {
  if (clientInstance) return clientInstance;

  const appKey = process.env.X_API_KEY;
  const appSecret = process.env.X_API_SECRET;
  const accessToken = process.env.X_ACCESS_TOKEN;
  const accessSecret = process.env.X_ACCESS_TOKEN_SECRET;

  if (!appKey || !appSecret || !accessToken || !accessSecret) {
    throw new Error(
      "Missing Twitter credentials. Required env vars: X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET"
    );
  }

  clientInstance = new TwitterApi({
    appKey,
    appSecret,
    accessToken,
    accessSecret,
  });

  return clientInstance;
}

export async function getUserId(): Promise<string> {
  if (cachedUserId) return cachedUserId;

  const client = getClient();
  const me = await client.v2.me();
  cachedUserId = me.data.id;
  return cachedUserId!;
}
