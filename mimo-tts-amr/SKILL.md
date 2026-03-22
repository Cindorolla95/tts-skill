---
name: mimo-tts-amr
description: Generate WeCom-ready voice clips from Xiaomi MiMo TTS. Use when the user wants to turn text into speech with MiMo, verify MiMo TTS output, convert MiMo audio to `.amr`, or prepare/send voice messages that must end as AMR files.
---

# Mimo Tts Amr

Convert text into a MiMo-generated voice clip and finish with an `.amr` file suitable for WeCom voice delivery.

## Quick Start

1. Ensure `MIMO_API_KEY` is set in the environment.
2. Run `node scripts/mimo_tts_to_amr.js "要合成的文本"` from this skill directory.
3. Read the JSON result and use the returned `amrPath` as the file to send.

## Workflow

1. Call `https://api.xiaomimimo.com/v1/chat/completions` with:
   - `model: "mimo-v2-tts"`
   - target text in an `assistant` message
   - `audio.format: "wav"`
   - `audio.voice: "default_zh"` unless the user asks otherwise
2. Decode `choices[0].message.audio.data` from base64 into a WAV file.
3. Resample to `8000 Hz`, mono, signed 16-bit PCM.
4. Encode PCM to AMR-NB.
5. Send the `.amr` file.

## Notes

- MiMo TTS uses the `chat/completions` endpoint; the response is JSON, not raw audio bytes.
- The generated audio payload lives in `choices[0].message.audio.data`.
- This skill auto-compiles `scripts/amrnb_encoder.c` with `gcc` if `scripts/amrnb_encoder` is missing.
- This skill assumes `ffmpeg`, `gcc`, and `libopencore-amrnb` development files are available on the host.
- Output files are written to `~/.openclaw/` to make them easy to send with `MEDIA:`.

## Scripts

- `scripts/mimo_tts_to_amr.js` runs the full `MiMo TTS -> wav -> pcm -> amr` pipeline.
- `scripts/amrnb_encoder.c` is the local AMR-NB encoder source used when ffmpeg lacks an AMR encoder.
