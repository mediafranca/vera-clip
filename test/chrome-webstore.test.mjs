import { describe, expect, it } from "vitest";

import {
  endpoint,
  itemName,
  parseArgs,
  publicStatus,
  validateStoreConfig,
} from "../scripts/chrome-webstore.mjs";

const store = {
  publisherId: "c5140ec9-4038-4227-87cd-b9918854490a",
  itemId: "fdpklfjpckjmokampjceagimkdkplabf",
  serviceAccount: "publisher@example.iam.gserviceaccount.com",
  gcloudConfiguration: "test",
};

describe("Chrome Web Store release client", () => {
  it("builds v2 endpoints from public identifiers", () => {
    expect(itemName(store)).toBe(
      "publishers/c5140ec9-4038-4227-87cd-b9918854490a/items/fdpklfjpckjmokampjceagimkdkplabf",
    );
    expect(endpoint("status", store)).toMatch(/:fetchStatus$/);
    expect(endpoint("upload", store)).toContain("/upload/v2/");
    expect(endpoint("publish", store)).toMatch(/:publish$/);
  });

  it("requires explicit confirmation for mutating commands", () => {
    expect(() => parseArgs(["upload", "build.zip"])).toThrow(/confirm-upload/);
    expect(() => parseArgs(["publish"])).toThrow(/confirm-publish/);
    expect(parseArgs(["upload", "build.zip", "--confirm-upload"])).toEqual({
      command: "upload",
      file: "build.zip",
    });
    expect(parseArgs(["publish", "--confirm-publish"])).toEqual({
      command: "publish",
    });
  });

  it("does not print the store public key in status output", () => {
    expect(publicStatus({ itemId: store.itemId, publicKey: "PEM" })).toEqual({
      itemId: store.itemId,
    });
  });

  it("rejects malformed identifiers", () => {
    expect(() => validateStoreConfig({ ...store, itemId: "short" })).toThrow();
    expect(() => validateStoreConfig({ ...store, publisherId: "wrong" })).toThrow();
  });
});
