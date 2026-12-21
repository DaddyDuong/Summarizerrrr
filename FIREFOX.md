# Firefox Unlisted

The fork's release build uses its own ID and requires desktop Firefox 140 or later. Settings from the original add-on and temporary builds are separate. The new ID can require a separate OAuth redirect registration for Google Drive sync.

## First release

1. Open [AMO API credentials](https://addons.mozilla.org/en-US/developers/addon/api/key/), sign in, complete developer registration and generate credentials.
2. In [Actions secrets](https://github.com/DaddyDuong/Summarizerrrr/settings/secrets/actions), create two repository secrets. Store the JWT issuer in `AMO_JWT_ISSUER` and the JWT secret in `AMO_JWT_SECRET`. Never commit them. OpenCode keys belong only in extension settings.
3. In [Firefox Unlisted](https://github.com/DaddyDuong/Summarizerrrr/actions/workflows/firefox.yml), run the workflow on main. Leave the checkbox clear for validation only. Checking it sends the build and source to Mozilla and publishes the signed XPI and update manifest publicly on GitHub after approval. The extension is unlisted on AMO.
4. Install [the signed XPI](https://github.com/DaddyDuong/Summarizerrrr/releases/latest/download/Summarizerrrr-Go.xpi) in Firefox. For a downloaded file, open about:addons and use the gear menu to install from a file.

## Updates

Start a new workflow run for each version. A rerun reuses the previous version number. Keep the latest GitHub release reserved for Firefox because the update URL uses the latest release. If signing times out, check AMO for pending review before submitting another version.

## Reproduce the Firefox build

Use Linux, Node.js 24 and npm. In the extracted source root, run `npm ci`, then `npm run build:firefox`. Run `node build/firefox-release.mjs N` replacing N with the build number in BUILD-NUMBER.txt from the submitted archive. The unpacked add-on is in `.output/firefox-mv2`.
