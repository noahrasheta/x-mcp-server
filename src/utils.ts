import { ApiResponseError, ApiRequestError } from "twitter-api-v2";

// --- Response helpers ---

export function textResult(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

export function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

export function errorResult(message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
  };
}

// --- Error handling ---

export function handleTwitterError(error: unknown): ReturnType<typeof errorResult> {
  if (error instanceof ApiResponseError) {
    const parts = [`Twitter API error ${error.code}: ${error.message}`];

    if (error.rateLimit) {
      const resetAt = new Date(error.rateLimit.reset * 1000);
      parts.push(`Rate limit resets at: ${resetAt.toISOString()}`);
    }

    if (error.errors?.length) {
      parts.push(`Details: ${JSON.stringify(error.errors)}`);
    }

    return errorResult(parts.join("\n"));
  }

  if (error instanceof ApiRequestError) {
    return errorResult(`Twitter request failed: ${error.message}`);
  }

  const msg = error instanceof Error ? error.message : String(error);
  return errorResult(`Unexpected error: ${msg}`);
}

export function withErrorHandling<T extends Record<string, unknown>>(
  fn: (args: T) => Promise<ReturnType<typeof textResult> | ReturnType<typeof jsonResult>>
): (args: T) => Promise<ReturnType<typeof textResult> | ReturnType<typeof jsonResult> | ReturnType<typeof errorResult>> {
  return async (args: T) => {
    try {
      return await fn(args);
    } catch (error) {
      return handleTwitterError(error);
    }
  };
}

// --- Shared field constants ---

export const TWEET_FIELDS = [
  "created_at",
  "public_metrics",
  "author_id",
  "conversation_id",
  "in_reply_to_user_id",
  "referenced_tweets",
  "entities",
  "lang",
] as const;

export const USER_FIELDS = [
  "created_at",
  "description",
  "location",
  "public_metrics",
  "profile_image_url",
  "url",
  "verified",
] as const;

export const TWEET_EXPANSIONS = [
  "author_id",
  "referenced_tweets.id",
] as const;
