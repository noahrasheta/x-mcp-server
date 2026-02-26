import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient, getUserId } from "../client.js";
import { jsonResult, textResult, withErrorHandling } from "../utils.js";

export function registerWriteTools(server: McpServer): void {
  // --- x_post_tweet ---
  server.tool(
    "x_post_tweet",
    "Post a new tweet. Can optionally be a reply or quote tweet.",
    {
      text: z.string().max(280).describe("Tweet text (max 280 characters)"),
      reply_to: z
        .string()
        .optional()
        .describe("Tweet ID to reply to"),
      quote_tweet_id: z
        .string()
        .optional()
        .describe("Tweet ID to quote"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const params: Record<string, unknown> = { text: args.text };

      if (args.reply_to) {
        params.reply = { in_reply_to_tweet_id: args.reply_to };
      }
      if (args.quote_tweet_id) {
        params.quote_tweet_id = args.quote_tweet_id;
      }

      const result = await client.v2.tweet(params as Parameters<typeof client.v2.tweet>[0]);
      return jsonResult({ id: result.data.id, text: result.data.text });
    })
  );

  // --- x_delete_tweet ---
  server.tool(
    "x_delete_tweet",
    "Delete a tweet by ID",
    {
      tweet_id: z.string().describe("ID of the tweet to delete"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const result = await client.v2.deleteTweet(args.tweet_id);
      return textResult(
        result.data.deleted ? `Tweet ${args.tweet_id} deleted.` : `Failed to delete tweet ${args.tweet_id}.`
      );
    })
  );

  // --- x_like_tweet ---
  server.tool(
    "x_like_tweet",
    "Like a tweet",
    {
      tweet_id: z.string().describe("ID of the tweet to like"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const result = await client.v2.like(userId, args.tweet_id);
      return textResult(
        result.data.liked ? `Liked tweet ${args.tweet_id}.` : `Failed to like tweet ${args.tweet_id}.`
      );
    })
  );

  // --- x_unlike_tweet ---
  server.tool(
    "x_unlike_tweet",
    "Unlike a tweet",
    {
      tweet_id: z.string().describe("ID of the tweet to unlike"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const result = await client.v2.unlike(userId, args.tweet_id);
      return textResult(
        !result.data.liked ? `Unliked tweet ${args.tweet_id}.` : `Failed to unlike tweet ${args.tweet_id}.`
      );
    })
  );

  // --- x_retweet ---
  server.tool(
    "x_retweet",
    "Retweet a tweet",
    {
      tweet_id: z.string().describe("ID of the tweet to retweet"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const result = await client.v2.retweet(userId, args.tweet_id);
      return textResult(
        result.data.retweeted ? `Retweeted tweet ${args.tweet_id}.` : `Failed to retweet ${args.tweet_id}.`
      );
    })
  );

  // --- x_unretweet ---
  server.tool(
    "x_unretweet",
    "Remove a retweet",
    {
      tweet_id: z.string().describe("ID of the tweet to unretweet"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const result = await client.v2.unretweet(userId, args.tweet_id);
      return textResult(
        !result.data.retweeted ? `Unretweeted tweet ${args.tweet_id}.` : `Failed to unretweet ${args.tweet_id}.`
      );
    })
  );

  // --- x_post_reply ---
  server.tool(
    "x_post_reply",
    "Reply to a specific tweet",
    {
      tweet_id: z.string().describe("ID of the tweet to reply to"),
      text: z.string().max(280).describe("Reply text (max 280 characters)"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const result = await client.v2.reply(args.text, args.tweet_id);
      return jsonResult({ id: result.data.id, text: result.data.text });
    })
  );
}
