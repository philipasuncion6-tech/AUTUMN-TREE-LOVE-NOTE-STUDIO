# Galaxy Big Bang — isolated prototype plan

Status: planning checkpoint only. No application source, existing theme, video-export code, deployment workflow, or live `main` files are changed by this commit.

## Goal

Add **Galaxy Big Bang** as a fifth selectable world in Autumn Tree Love Note Studio while preserving the four existing themes and their message/video behavior.

## Safety rules

- Work only on `prototype/galaxy-big-bang`.
- Keep `main` and the live deployment untouched until review and explicit approval.
- Do not replace the existing video recorder/conversion pipeline.
- Keep Galaxy rendering behind its own theme key and dedicated drawing functions.
- Preserve existing Autumn, Winter, Flowers, and Garden behavior and saved-theme fallback.
- Test preview rendering and exported video separately; do not claim MP4 success until a generated file is playable.

## Existing integration points inspected

- `index.html`: theme cards are in `.theme-grid`; current keys are `autumn`, `winter`, `flowers`, and `garden`.
- `js/app.js`: `particleSets`, `themeArtwork`, `sceneCopy`, `familyCopy`, and `applyTheme()` drive the selection preview.
- `js/video.js`: `createAutumnTreeVideo()` owns a separate canvas renderer and uses MediaRecorder plus FFmpeg WASM for MP4 conversion.

## Planned implementation

1. Add a fifth `data-theme="galaxy"` selection card.
2. Add Galaxy-specific copy and theme configuration without changing the four existing entries.
3. Implement a dedicated cosmic canvas renderer: bright central ignition, expanding energy ring, rotating spiral arms, star particles, glowing trails, then a gentle artwork/message reveal.
4. Add the matching Galaxy configuration to the video scene renderer while leaving the recorder and FFmpeg conversion sequence intact.
5. Run syntax/build checks and compare existing-theme behavior; test Galaxy preview first, then actual exported video playback.
6. Review the branch diff and Actions result before considering any merge or live deployment.

## Visual direction

A cinematic, colorful galaxy forming from a Big Bang: radiant central flash, outward shockwave, swirling nebula colors, orbiting stars, sparkling trails, and a readable heartfelt message. Keep the animation smooth and phone-friendly, with reduced particle density on small/mobile devices.
