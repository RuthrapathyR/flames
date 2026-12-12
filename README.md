# FLAMES

A small name game with a Rust API and a static frontend, ready for Vercel's Rust runtime.

## Run and test locally

Install [Rust](https://rustup.rs/) and the [Vercel CLI](https://vercel.com/docs/cli), then run:

```sh
cargo test
vercel dev
```

Open the local URL printed by Vercel. The frontend calls `POST /api/flames` with JSON such as `{"first":"Alice","second":"Bob"}`.

## Deploy on Vercel

1. Push this directory to a GitHub repository and import it as a new project in Vercel, or run `vercel` from this directory.
2. Use the default project settings and deploy. Vercel serves `public/` and detects the Rust function in `api/` using `Cargo.toml`.
3. Open the deployment URL and submit two names. For a production deployment through the CLI, run `vercel --prod`.

Vercel's Rust runtime is in beta; see the [Rust runtime documentation](https://vercel.com/docs/functions/runtimes/rust). No database or environment variables are required.

## Rules

The calculation follows the elimination rules in `flames.py`, with case-insensitive matching. Spaces count, and E means Enemy, and M means Marriage. Each matching character is removed once. If all characters cancel, the app displays a message instead of looping indefinitely. Blank names are rejected; names are limited to 100 characters.
