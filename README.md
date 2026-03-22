# MiMo TTS AMR Skill

An OpenClaw skill for turning Xiaomi MiMo TTS output into WeCom-ready `.amr` voice files.

## What it does

This skill wraps the full voice pipeline:

- calls Xiaomi MiMo TTS through `chat/completions`
- extracts the returned base64 audio payload
- saves it as `wav`
- resamples it to `8kHz` mono PCM
- encodes it to `AMR-NB`
- writes the final output to `~/.openclaw/` for easy sending

## Repository contents

- `mimo-tts-amr/` — skill source
- `dist/mimo-tts-amr.skill` — packaged skill artifact ready to install

## Use cases

This is useful when you want to:

- generate spoken audio from Xiaomi MiMo TTS
- convert MiMo output into a format accepted by WeCom voice messages
- reuse the workflow as an OpenClaw skill instead of rebuilding the pipeline each time

## Requirements

- `MIMO_API_KEY` set in the environment
- `ffmpeg`
- `gcc`
- `libopencore-amrnb` development library available on the host

## Quick start

From the skill directory:

```bash
MIMO_API_KEY=your_key_here node scripts/mimo_tts_to_amr.js "你好，这是一次测试。"
```

The script prints a JSON object containing paths like:

- `wavPath`
- `pcmPath`
- `amrPath`

Use the returned `amrPath` as the final voice file.

## Install

You can install the packaged skill from:

- `dist/mimo-tts-amr.skill`

Or inspect and use the source directly under:

- `mimo-tts-amr/`

## Security

No real API keys are stored in this repository.

The skill expects credentials through environment variables, for example:

- `MIMO_API_KEY`

## Notes

- MiMo TTS is accessed through `https://api.xiaomimimo.com/v1/chat/completions`
- the TTS model used is `mimo-v2-tts`
- the audio payload is returned inside the JSON response, not as a raw audio stream
- the generated AMR file is intended for downstream delivery workflows such as WeCom voice messages
