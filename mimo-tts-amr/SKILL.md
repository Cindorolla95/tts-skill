---
name: mimo-tts-amr
description: Convert Xiaomi MiMo TTS output into WeCom-ready `.amr` voice files. Use when the user wants Xiaomi MiMo text-to-speech, needs MiMo audio converted to AMR, wants to verify MiMo TTS output, or needs a voice message pipeline that ends in an `.amr` file.
---

# MiMo TTS AMR

Generate speech with Xiaomi MiMo TTS and finish with an `.amr` file suitable for WeCom voice delivery.

## Quick Start

1. Ensure `MIMO_API_KEY` is available in the environment.
2. Run `node scripts/mimo_tts_to_amr.js "要合成的文本"` from this skill directory.
3. Read the JSON result and use the returned `amrPath` as the file to send.

## Workflow

1. Call `https://api.xiaomimimo.com/v1/chat/completions` with:
   - `model: "mimo-v2-tts"`
   - target text placed in an `assistant` message
   - `audio.format: "wav"`
   - `audio.voice: "default_zh"` unless the user asks for another built-in voice
2. Decode `choices[0].message.audio.data` from base64 into a WAV file.
3. Resample the WAV into `8000 Hz`, mono, signed 16-bit PCM.
4. Encode PCM into `AMR-NB`.
5. Return or send the `.amr` file.

## Notes

- MiMo TTS uses the `chat/completions` endpoint even for speech synthesis.
- The response is JSON; audio is embedded in `choices[0].message.audio.data`.
- This skill auto-compiles `scripts/amrnb_encoder.c` with `gcc` if `scripts/amrnb_encoder` is missing.
- This skill assumes `ffmpeg`, `gcc`, and `libopencore-amrnb` development files are available on the host.
- Output files are written to `~/.openclaw/` so they can be sent directly with `MEDIA:` or similar file-delivery flows.

## Scripts

- `scripts/mimo_tts_to_amr.js` runs the full `MiMo TTS -> wav -> pcm -> amr` pipeline.
- `scripts/amrnb_encoder.c` provides the local AMR-NB encoder source used when ffmpeg lacks an AMR encoder.
