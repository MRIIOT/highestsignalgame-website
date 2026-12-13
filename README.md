# Highest Signal

[Highest Signal](https://highestsignal.link/) · [Board game](https://highestsignal.link/board-game/) · [PC game](https://highestsignal.link/pc-game/) · [Soundtrack](https://highestsignal.link/#soundtrack) · [Download for Windows x64](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal.exe) · [See releases](https://github.com/MRIIOT/highestsignalgame-website/releases)

Explore the Rain Register tabletop set for 1–4 players. Choose four agents, steal the Founder’s archive and bring it back to Dock 7 before the tower collapses.

On PC, lead Vesper and Kiln through 14 missions in a city controlled by an AI. Play in real time or use action points to plan each turn. The game runs offline by default. Optional City Intelligence features use your own Gemini API key.

This repository contains the public site and Windows releases. The game source is maintained separately.

## Website

GitHub Pages serves the static site from the root of `main`. There’s no build step. All assets use relative URLs. The Windows download points to the exact asset name `HighestSignal.exe` on the latest published release.

## Soundtrack

The [player](https://highestsignal.link/#soundtrack) streams one MP3 at a time. The track list, playback controls and durations live in `soundtrack.js`. Danger is the homepage selection. The playlist continues from the selected song and wraps after Founder’s Tower.

Opening, Assassinate and Danger are Highest Signal remixes of Russell Shaw’s *Syndicate* score. Night Circuit is an original composition. The menu and district selections use in-game music from ElevenLabs Music. The district mixes combine the atmospheric and pursuit layers for listening outside the game.

## Credits

Highest Signal uses the [Godot Engine](https://godotengine.org/license/). See [engine and third-party notices](NOTICES.txt), [Space Grotesk](assets/fonts/spacegrotesk-OFL.txt) and [IBM Plex Mono](assets/fonts/ibmplexmono-OFL.txt).
