# Highest Signal

[Highest Signal](https://highestsignal.link/) · [Board game](https://highestsignal.link/board-game/) · [PC game](https://highestsignal.link/pc-game/) · [Novel](https://highestsignal.link/novel/) · [Soundtrack](https://highestsignal.link/#soundtrack) · [See releases](https://github.com/MRIIOT/highestsignalgame-website/releases)

Explore the Rain Register tabletop set for 1–4 players. Choose four agents, steal the Founder’s archive and bring it back to Dock 7 before the tower collapses.

On PC, play Market Atrium, Relay Exchange, Founder’s Tower and Clinic Run for free. The separate full download includes all 14 missions. Play in real time or use action points to plan each turn. The game runs offline by default. Optional City Intelligence features use your own Gemini API key.

Vesper and Kiln have never been allowed to leave Bellwether. When a rescue boat arrives, their orders are to turn it away. [Open the book](https://highestsignal.link/novel/) or go directly to [Chapter 1, The Girl at the Gate](https://highestsignal.link/novel/#chapter-1), [Chapter 2, The Second Sitting](https://highestsignal.link/novel/#chapter-2), [Chapter 3, Someone on Nights](https://highestsignal.link/novel/#chapter-3), or [Chapter 4, The Key Business](https://highestsignal.link/novel/#chapter-4).

This repository contains the public site and the four-mission desktop demos. The game source and full downloads are kept separately. Only the demo packages belong in public releases.

## Download the free preview

| Platform | Download | Launch |
| --- | --- | --- |
| Windows x64 | [HighestSignal.exe](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal.exe) | Run the unsigned executable directly. |
| macOS, Apple silicon and Intel | [HighestSignal-macOS.zip](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal-macOS.zip) | Unzip and move the app to Applications. This ad hoc signed build lacks Apple notarization, so macOS may block it. |
| Linux x86-64 | [HighestSignal-Linux.tar.gz](https://github.com/MRIIOT/highestsignalgame-website/releases/latest/download/HighestSignal-Linux.tar.gz) | Extract the archive and launch the game from the extracted folder. |

Both editions start in fullscreen. Switch between fullscreen and windowed mode with **Alt+Enter** on Windows and Linux or **Control+Command+F** on macOS.

On macOS and Linux, Gemini keys last only for the current session. Check the [latest release notes](https://github.com/MRIIOT/highestsignalgame-website/releases/latest) for the demo’s SHA-256 checksums. The private download page lists checksums for the full game.

## Website

GitHub Pages serves the static site from the root of `main`. There’s no build step. Keep all three filenames above on the latest published release. The [platform selector](https://highestsignal.link/pc-game/#downloads) lists every build and uses the detected desktop platform for the main download buttons. Visitors on mobile or with JavaScript disabled can choose a download manually.

## Novel and store

The novel is static HTML in `novel/index.html`. The cover opens to the dedication and the list of published chapters at `#chapters`. To publish another chapter, add a link in `#contents` and an article in `#reader` with a matching `chapter-N` ID and unique heading ID. These links double as bookmarks. Only the targeted article appears, including when JavaScript is off. The cover and Bellwether artwork are in `assets/novel/`. The reader supports text sizing, a paper background, plain-text copying, and read-aloud playback with the browser’s English voices. Keep only chapter text inside `.prose`. Both copy and narration use its paragraphs and blockquotes, with `<hr>` for scene breaks.

The homepage store and PC game page use the same Stripe Payment Link for the $5 full game. Keep the two checkout URLs in sync. Stripe redirects buyers to their private download page after payment. The download window is 24 hours and the link is delivered in the browser. The board game ($70 plus $25 for US shipping) and print novel ($25 plus $10 for US shipping) remain visible with purchasing disabled.

## Soundtrack

The [player](https://highestsignal.link/#soundtrack) streams one MP3 at a time. The track list, playback controls and durations live in `soundtrack.js`. Danger is the homepage selection. The playlist continues from the selected song and returns to Opening after Main Menu.

Opening, Assassinate and Danger are Highest Signal remixes of Russell Shaw’s *Syndicate* score. Night Circuit is an original composition. The Main Menu theme uses music from ElevenLabs Music.

## Credits

Highest Signal uses the [Godot Engine](https://godotengine.org/license/). See [engine and third-party notices](NOTICES.txt), [Space Grotesk](assets/fonts/spacegrotesk-OFL.txt) and [IBM Plex Mono](assets/fonts/ibmplexmono-OFL.txt).
