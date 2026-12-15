# Chrome Web Store release path

VERA Clip uses Chrome Web Store API v2 through a dedicated service account.
The local publisher stores no service-account key: Google Cloud CLI keeps a
revocable human login and obtains ten-minute tokens by impersonating only
`vera-clip-release@vera-clip-publisher.iam.gserviceaccount.com`.

The public publisher and item identifiers live in
`scripts/chrome-webstore.mjs`. Secrets, refresh tokens, browser profiles, and
downloaded credentials never belong in this repository.

## Inspect the published item

```sh
npm run store:status
```

This read-only request is the routine authentication check. It prints the
published and submitted revision states while omitting the store public key.

## Prepare a release

1. Increase the manifest/package version and update `CHANGELOG.md`.
2. Run `npm ci`, `npm run check`, and `npm run package`.
3. Inspect the ZIP and test the unpacked Chromium build.
4. Obtain explicit authorization to change the store item.
5. Upload the verified package:

   ```sh
   npm run store:upload -- .output/vera-clip-<version>-chrome.zip --confirm-upload
   ```

6. Poll `npm run store:status` until the upload succeeds.
7. Obtain explicit authorization to submit the release for review, then run:

   ```sh
   npm run store:publish -- --confirm-publish
   ```

8. Poll `npm run store:status` and verify the Developer Dashboard. Uploading is
   not publication; `publish` submits the revision to Chrome Web Store review.

The confirmation flags protect against an accidental local invocation; they do
not replace human authorization or release verification.
