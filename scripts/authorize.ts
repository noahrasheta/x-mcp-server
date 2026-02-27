#!/usr/bin/env npx tsx
/**
 * OAuth 1.0a PIN-based authorization flow.
 *
 * Generates access tokens for any X account that authorizes your app.
 * Usage: npx tsx scripts/authorize.ts
 *
 * Requires X_API_KEY and X_API_SECRET environment variables
 * (or pass them as arguments: npx tsx scripts/authorize.ts <key> <secret>)
 */

import { TwitterApi } from "twitter-api-v2";
import * as readline from "readline";

const appKey = process.argv[2] || process.env.X_API_KEY;
const appSecret = process.argv[3] || process.env.X_API_SECRET;

if (!appKey || !appSecret) {
  console.error("Missing credentials. Either set X_API_KEY and X_API_SECRET env vars, or pass them as arguments:");
  console.error("  npx tsx scripts/authorize.ts <consumer_key> <consumer_secret>");
  process.exit(1);
}

const client = new TwitterApi({ appKey, appSecret });

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  console.log("\n=== X/Twitter OAuth Authorization ===\n");

  // Step 1: Get request token with PIN-based (oob) callback
  const { url, oauth_token, oauth_token_secret } = await client.generateAuthLink("oob");

  console.log("1. Open this URL in a browser where you're logged into the X account you want to authorize:\n");
  console.log(`   ${url}\n`);
  console.log("2. Click 'Authorize app'");
  console.log("3. Copy the PIN code shown on screen\n");

  const pin = await ask("4. Paste the PIN here: ");

  // Step 2: Exchange for access tokens
  const loginClient = new TwitterApi({
    appKey,
    appSecret,
    accessToken: oauth_token,
    accessSecret: oauth_token_secret,
  });

  const { accessToken, accessSecret, screenName, userId } = await loginClient.login(pin.trim());

  console.log(`\n=== Success! Authorized as @${screenName} (ID: ${userId}) ===\n`);
  console.log("Add these to your MCP server config:\n");
  console.log(`  X_ACCESS_TOKEN=${accessToken}`);
  console.log(`  X_ACCESS_TOKEN_SECRET=${accessSecret}`);
  console.log(`\nFull MCP config block:\n`);
  console.log(JSON.stringify({
    [`x-${screenName}`]: {
      command: "node",
      args: ["/Users/noahrasheta/Dev/GitHub/x-mcp-server/build/index.js"],
      env: {
        X_API_KEY: appKey,
        X_API_SECRET: appSecret,
        X_ACCESS_TOKEN: accessToken,
        X_ACCESS_TOKEN_SECRET: accessSecret,
      },
    },
  }, null, 2));

  console.log("\nCopy the block above into the mcpServers section of ~/.claude.json");

  rl.close();
}

main().catch((err) => {
  console.error("\nError:", err.message);
  rl.close();
  process.exit(1);
});
