# Firefox signing

Firefox and Zen use the Mozilla-signed, self-distributed (`unlisted`) XPI from
GitHub Releases. Signing runs in GitHub Actions and does not depend on a local
TPM, sudo, or a particular developer computer.

## One-time setup

In this repository's **Settings → Secrets and variables → Actions**, create two
**repository secrets** using the credentials from the Mozilla Add-ons account:

| Secret name | Mozilla value |
| --- | --- |
| `AMO_JWT_ISSUER` | JWT issuer / API key (`user:…`) |
| `AMO_JWT_SECRET` | JWT secret |

Do not store their values in a file, a repository variable, source code, or a
command argument. The workflow passes them to `web-ext` through its environment.

## Sign a release

Pushing a version tag triggers **Sign Firefox**. For an existing tag, use:

```sh
gh workflow run sign-firefox.yml --repo mediafranca/vera-clip -f tag=v0.6.0
```

The workflow checks the tag against `package.json`, runs the extension checks,
builds both browser packages and the source archive, submits Firefox to Mozilla,
and checks the downloaded XPI's version, extension ID, and signing metadata.
It stores the packages as a workflow artifact and attaches them, `updates.json`,
and SHA-256 checksums to the GitHub release draft.

The workflow does not publish the draft or change the public update feed.
After signing succeeds, publish the reviewed release and update
`docs/updates.json` to the generated manifest. This preserves the previous signed
version for installed clients until its replacement is available. These steps
can be completed by the release agent without another credential prompt.

Mozilla can require manual review; creating a submission does not guarantee an
immediately signed XPI. If the signing wait times out, check that submission
before rerunning the workflow.
