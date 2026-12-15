#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const STORE = Object.freeze({
  publisherId: "c5140ec9-4038-4227-87cd-b9918854490a",
  itemId: "fdpklfjpckjmokampjceagimkdkplabf",
  serviceAccount:
    "vera-clip-release@vera-clip-publisher.iam.gserviceaccount.com",
  gcloudConfiguration: "vera-clip-publisher",
});

const API = "https://chromewebstore.googleapis.com";
const IAM_CREDENTIALS = "https://iamcredentials.googleapis.com/v1";
const READ_SCOPE = "https://www.googleapis.com/auth/chromewebstore.readonly";
const WRITE_SCOPE = "https://www.googleapis.com/auth/chromewebstore";

export function validateStoreConfig(store = STORE) {
  if (!/^[a-z]{32}$/.test(store.itemId)) {
    throw new Error("Chrome Web Store item ID must contain 32 lowercase letters.");
  }
  if (!/^[0-9a-f-]{36}$/.test(store.publisherId)) {
    throw new Error("Chrome Web Store publisher ID is invalid.");
  }
  if (!store.serviceAccount.endsWith(".iam.gserviceaccount.com")) {
    throw new Error("Google Cloud service account is invalid.");
  }
  return store;
}

export function itemName(store = STORE) {
  validateStoreConfig(store);
  return `publishers/${store.publisherId}/items/${store.itemId}`;
}

export function endpoint(command, store = STORE) {
  const name = itemName(store);
  if (command === "upload") return `${API}/upload/v2/${name}:upload`;
  if (["status", "publish"].includes(command)) {
    const method = command === "status" ? "fetchStatus" : "publish";
    return `${API}/v2/${name}:${method}`;
  }
  throw new Error(`Unknown Chrome Web Store command: ${command}`);
}

export function publicStatus(value) {
  if (!value || typeof value !== "object") return value;
  const { publicKey: _publicKey, ...status } = value;
  return status;
}

function gcloud(args, options = {}) {
  const result = spawnSync("gcloud", args, {
    encoding: "utf8",
    env: {
      ...process.env,
      // Read the human principal even though the named configuration normally
      // impersonates the publisher service account.
      CLOUDSDK_AUTH_IMPERSONATE_SERVICE_ACCOUNT: "",
    },
    ...options,
  });
  if (result.status !== 0) {
    const detail = result.stderr?.trim() || result.stdout?.trim() || "unknown error";
    throw new Error(`gcloud failed: ${detail}`);
  }
  return result.stdout.trim();
}

async function scopedServiceAccountToken(scope, store = STORE) {
  const common = [`--configuration=${store.gcloudConfiguration}`];
  const account = gcloud([...common, "config", "get-value", "core/account"]);
  if (!account || account === "(unset)") {
    throw new Error(`No human account is configured in ${store.gcloudConfiguration}.`);
  }
  const humanToken = gcloud([
    ...common,
    "auth",
    "print-access-token",
    account,
  ]);
  const target = encodeURIComponent(store.serviceAccount);
  const response = await fetch(
    `${IAM_CREDENTIALS}/projects/-/serviceAccounts/${target}:generateAccessToken`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${humanToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ scope: [scope], lifetime: "600s" }),
    },
  );
  const payload = await response.json();
  if (!response.ok || !payload.accessToken) {
    throw new Error(
      `Could not obtain a scoped service-account token (${response.status}): ${payload.error?.message ?? "unknown error"}`,
    );
  }
  return payload.accessToken;
}

async function apiRequest(command, { file, store = STORE } = {}) {
  const scope = command === "status" ? READ_SCOPE : WRITE_SCOPE;
  const token = await scopedServiceAccountToken(scope, store);
  const options = {
    method: command === "status" ? "GET" : "POST",
    headers: { authorization: `Bearer ${token}` },
  };
  if (command === "upload") {
    options.body = await readFile(resolve(file));
  }
  const response = await fetch(endpoint(command, store), options);
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(
      `Chrome Web Store API ${command} failed (${response.status}): ${payload.error?.message ?? "unknown error"}`,
    );
  }
  return payload;
}

export function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (!command || !["status", "upload", "publish"].includes(command)) {
    throw new Error(
      "Usage: chrome-webstore.mjs status | upload <zip> --confirm-upload | publish --confirm-publish",
    );
  }
  if (command === "upload") {
    const file = rest.find((arg) => !arg.startsWith("--"));
    if (!file || !rest.includes("--confirm-upload")) {
      throw new Error("Upload requires <zip> and --confirm-upload.");
    }
    if (!file.endsWith(".zip")) throw new Error("Upload package must be a ZIP file.");
    return { command, file };
  }
  if (command === "publish" && !rest.includes("--confirm-publish")) {
    throw new Error("Publish requires --confirm-publish.");
  }
  return { command };
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const result = await apiRequest(args.command, args);
  console.log(JSON.stringify(publicStatus(result), null, 2));
}

const invokedDirectly =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
