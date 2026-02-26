import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient, getUserId } from "../client.js";
import {
  jsonResult,
  withErrorHandling,
  TWEET_FIELDS,
  USER_FIELDS,
  TWEET_EXPANSIONS,
} from "../utils.js";

export function registerReadTools(server: McpServer): void {
  // --- x_get_me ---
  server.tool(
    "x_get_me",
    "Get authenticated user's profile including follower, following, and tweet counts",
    {},
    withErrorHandling(async () => {
      const client = getClient();
      const me = await client.v2.me({
        "user.fields": [...USER_FIELDS],
      });
      return jsonResult(me.data);
    })
  );

  // --- x_get_my_tweets ---
  server.tool(
    "x_get_my_tweets",
    "Get recent tweets from the authenticated account with engagement metrics",
    {
      max_results: z
        .number()
        .min(5)
        .max(100)
        .default(10)
        .describe("Number of tweets to return (5-100)"),
      pagination_token: z
        .string()
        .optional()
        .describe("Token for next page of results"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const timeline = await client.v2.userTimeline(userId, {
        max_results: args.max_results,
        pagination_token: args.pagination_token,
        "tweet.fields": [...TWEET_FIELDS],
        expansions: [...TWEET_EXPANSIONS],
      });
      return jsonResult({
        tweets: timeline.data.data ?? [],
        meta: timeline.data.meta,
      });
    })
  );

  // --- x_get_tweet ---
  server.tool(
    "x_get_tweet",
    "Get a single tweet by ID with full metrics",
    {
      tweet_id: z.string().describe("The tweet ID to look up"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const tweet = await client.v2.singleTweet(args.tweet_id, {
        "tweet.fields": [...TWEET_FIELDS],
        expansions: [...TWEET_EXPANSIONS],
      });
      return jsonResult(tweet.data);
    })
  );

  // --- x_search_recent ---
  server.tool(
    "x_search_recent",
    "Search tweets from the last 7 days",
    {
      query: z.string().describe("Search query (X search syntax)"),
      max_results: z
        .number()
        .min(10)
        .max(100)
        .default(10)
        .describe("Number of results (10-100)"),
      pagination_token: z
        .string()
        .optional()
        .describe("Token for next page"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const results = await client.v2.search(args.query, {
        max_results: args.max_results,
        next_token: args.pagination_token,
        "tweet.fields": [...TWEET_FIELDS],
        expansions: [...TWEET_EXPANSIONS],
        "user.fields": [...USER_FIELDS],
      });
      return jsonResult({
        tweets: results.data.data ?? [],
        meta: results.data.meta,
      });
    })
  );

  // --- x_get_mentions ---
  server.tool(
    "x_get_mentions",
    "Get recent mentions of the authenticated account",
    {
      max_results: z
        .number()
        .min(5)
        .max(100)
        .default(10)
        .describe("Number of mentions (5-100)"),
      pagination_token: z
        .string()
        .optional()
        .describe("Token for next page"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const mentions = await client.v2.userMentionTimeline(userId, {
        max_results: args.max_results,
        pagination_token: args.pagination_token,
        "tweet.fields": [...TWEET_FIELDS],
        expansions: [...TWEET_EXPANSIONS],
      });
      return jsonResult({
        tweets: mentions.data.data ?? [],
        meta: mentions.data.meta,
      });
    })
  );

  // --- x_get_followers ---
  server.tool(
    "x_get_followers",
    "Get followers of the authenticated account with profile info",
    {
      max_results: z
        .number()
        .min(1)
        .max(1000)
        .default(100)
        .describe("Number of followers (1-1000)"),
      pagination_token: z
        .string()
        .optional()
        .describe("Token for next page"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const followers = await client.v2.followers(userId, {
        max_results: args.max_results,
        pagination_token: args.pagination_token,
        "user.fields": [...USER_FIELDS],
      });
      return jsonResult({
        users: followers.data ?? [],
        meta: followers.meta,
      });
    })
  );

  // --- x_get_following ---
  server.tool(
    "x_get_following",
    "Get accounts the authenticated user follows",
    {
      max_results: z
        .number()
        .min(1)
        .max(1000)
        .default(100)
        .describe("Number of following (1-1000)"),
      pagination_token: z
        .string()
        .optional()
        .describe("Token for next page"),
    },
    withErrorHandling(async (args) => {
      const client = getClient();
      const userId = await getUserId();
      const following = await client.v2.following(userId, {
        max_results: args.max_results,
        pagination_token: args.pagination_token,
        "user.fields": [...USER_FIELDS],
      });
      return jsonResult({
        users: following.data ?? [],
        meta: following.meta,
      });
    })
  );
}
