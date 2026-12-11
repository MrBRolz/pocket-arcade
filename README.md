# Pocket Arcade

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

Describe a tiny game, play the result, tune the rules, then share a playable link or download a standalone offline game.

[Open the app](https://pocket-arcade-mrbrolz.glazeddog2.chatgpt.site) · [Catalog submission](https://github.com/pollinations/pollinations/issues/21907)

## Use it

Play the clearly labelled sample without signing in. To generate a new design, connect Pollinations, describe a collecting, catching or dodging game, and press Make my game. Use arrows/WASD or drag. Share the game link, tune its rules, or download an HTML game that works offline.

The Connect Pollinations control uses official Pollinations Pay. Visitors authorize their own generation budget and expiry. No shared provider key is bundled, no account-management permission is requested, and credentials are not written to this repository. Choose a small budget and short expiry on the consent screen. Requests may be billed even if you cancel them.

## Implementation and privacy

`openai/gpt-5.4-nano` returns a validated declarative design. A deterministic, hand-written canvas engine runs the game; generated JavaScript is never executed. Shared URL fragments contain validated game rules and no keys. Generated designs can be saved in localStorage. Supported mechanics are collecting, catching and dodging, not arbitrary code generation.

This is a browser-only static app with no application server or analytics. It loads the pinned official `@pollinations/ui@0.1.0-alpha.56` Connect component from jsDelivr and sends API requests directly to `gen.pollinations.ai`. Browser storage can be cleared through browser settings. Model prices and availability can change.

## Run locally

Requires Node 22+ for tests and Python 3 for a static server. There is no build step or dependency install.

```sh
npm test
python3 -m http.server 4311 --directory dist
```

Open http://localhost:4311. Camera and microphone features require localhost or HTTPS and explicit browser permission.

## Validation

`npm test` checks the core data and behavior independently of provider calls. Provider-connected end-to-end verification is documented in `VALIDATION.md`.

## License

MIT. Source by MrBRolz.
