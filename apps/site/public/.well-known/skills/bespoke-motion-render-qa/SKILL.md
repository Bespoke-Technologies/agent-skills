---
name: bespoke-motion-render-qa
description: Verify programmatic video output with a real render, media metadata, critical-frame inspection, and truthful delivery evidence. Use before approving a render job, video template release, media download flow, or client-facing motion output.
---

# Bespoke Motion Render QA

## Verify the artifact

1. Capture the input manifest, renderer version, command, environment boundary, output path, and expected media contract.
2. Run a real render. Record the exit code and preserve the original error if rendering fails.
3. Inspect codec, dimensions, frame rate, duration, audio presence, file size, and playable output with a media tool.
4. Extract and inspect first, middle, transition, and final critical frames for clipping, missing media, timing, contrast, and branding defects.
5. Report the artifact URL or local path, evidence, limitations, and any unverified worker or deployment boundary.

## Preserve truth

- A successful typecheck or queued job does not prove a playable video.
- Do not call an output delivered when upload, signed access, or client playback is unverified.
- Do not hide partial output, provider, worker, or transport failure behind generic status language.
