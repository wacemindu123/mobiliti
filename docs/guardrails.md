# What stops old mistakes coming back

Run everything with one command. It needs Node, git and [uv](https://docs.astral.sh/uv/).

```
scripts/check.sh
```

It installs the locked packages, then runs the server's lint and tests, compares the phone packages with the Expo release, checks the app's types and lint, and bundles the app for iPhone. CI runs the same file on every pull request and on `main`.

| What broke before | What stops it now |
| --- | --- |
| Asking for `/system-info` froze the server for a second | a test in `backend/tests/test_server.py`, and lint rules for code that freezes the server |
| The server took commands from anyone on the same network | a test that it only listens on this computer |
| A wrong request, such as a missing folder, came back as "server crashed" (500) | a test of each such answer |
| `/git/status` cut the first letter off the first file and called it staged | a test with a real changed file |
| The app used a type from a package it doesn't have, and read a size from files that may not exist | the type check |
| Five phone packages are older than this Expo release needs | `scripts/check-expo-versions.mjs` lists those five and fails for any other |
| Moving the cursor recoloured the whole file | nothing automatic |
| The README named files that don't exist | nothing automatic |

This repo has too little history to measure how well these checks work.

## The server still runs commands with no sign-in

Until it has one, keep it on your own computer and do not open it to a network.

The tests list the routes that do this today. A new route that runs commands fails the check: give it a sign-in instead of adding it to the list.

## Lint exceptions

`MobilitiExpo/eslint-suppressions.json` lists ten older findings. Anything new fails. If you fix one, run `npx eslint . --prune-suppressions` in `MobilitiExpo`.

## Not covered

- How the app looks and behaves on a phone. Nothing here opens it.
- Android bundling.
- `backend/requirements.txt` has no versions, so `pip install -r requirements.txt` can give you newer packages than the checks use. The checks use `backend/requirements.lock`. After adding a package, run `uv pip compile requirements-dev.txt --universal --python-version 3.12 -o requirements.lock` in `backend`.
