# Highest Signal

[Highest Signal](https://highestsignal.link/) · [Board game](https://highestsignal.link/board-game/) · [PC game](https://highestsignal.link/pc-game/) · [Soundtrack](https://highestsignal.link/#soundtrack) · [See releases](https://github.com/MRIIOT/highestsignalgame-website/releases)

Explore the Rain Register tabletop set for 1–4 players. Choose four agents, steal the Founder’s archive and bring it back to Dock 7 before the tower collapses.

On PC, lead Vesper and Kiln through 14 missions in a city controlled by an AI. Play in real time or use action points to plan each turn. The game runs offline by default. Optional City Intelligence features use your own Gemini API key.

This repository contains the public site and desktop releases. The game source is maintained separately.

## Download the free preview

| Platform | Download | Launch |
| --- | --- | --- |
| Windows x64 | [HighestSignal.exe](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal.exe) | Run the unsigned executable directly. |
| macOS, Apple silicon and Intel | [HighestSignal-macOS.zip](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal-macOS.zip) | Unzip and move the app to Applications. This ad hoc signed build lacks Apple notarization, so macOS may block it. |
| Linux x86-64 | [HighestSignal-Linux.tar.gz](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal-Linux.tar.gz) | Extract the archive and launch the game from the extracted folder. |

On macOS and Linux, Gemini keys last only for the current session. Check the [latest release notes](https://github.com/MRIIOT/highestsignalgame-website/releases/latest) for SHA-256 checksums.

## Website

GitHub Pages serves the static site from the root of `main`. There’s no build step. Keep all three filenames above on the latest published release. The [platform selector](https://highestsignal.link/pc-game/#downloads) lists every build and uses the detected desktop platform for the main download buttons. Visitors on mobile or with JavaScript disabled can choose a download manually.

## Soundtrack

The [player](https://highestsignal.link/#soundtrack) streams one MP3 at a time. The track list, playback controls and durations live in `soundtrack.js`. Danger is the homepage selection. The playlist continues from the selected song and returns to Opening after Main Menu.

Opening, Assassinate and Danger are Highest Signal remixes of Russell Shaw’s *Syndicate* score. Night Circuit is an original composition. The Main Menu theme uses music from ElevenLabs Music.

## Credits

Highest Signal uses the [Godot Engine](https://godotengine.org/license/). See [engine and third-party notices](NOTICES.txt), [Space Grotesk](assets/fonts/spacegrotesk-OFL.txt) and [IBM Plex Mono](assets/fonts/ibmplexmono-OFL.txt).
