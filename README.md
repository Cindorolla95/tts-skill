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

## Use case

This is useful when you want to:

- generate spoken audio from Xiaomi MiMo TTS
- convert MiMo output into a format accepted by WeCom voice messages
- reuse the workflow as an OpenClaw skill instead of rebuilding the pipeline each time

## Requirements

- `MIMO_API_KEY` set in the environment
- `ffmpeg`
- `gcc`
- `libopencore-amrnb` development library available on the host

## Security

No real API keys are stored in this repository.

The skill expects credentials through environment variables, for example:

- `MIMO_API_KEY`

## Install

You can install the packaged skill from:

- `dist/mimo-tts-amr.skill`

Or inspect the source directly under:

- `mimo-tts-amr/`
