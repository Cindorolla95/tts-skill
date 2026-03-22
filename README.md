# tts-skill

This repository contains the `mimo-tts-amr` OpenClaw skill.

## Contents
- `mimo-tts-amr/` - skill source
- `dist/mimo-tts-amr.skill` - packaged skill artifact

## What It Does
- Calls Xiaomi MiMo TTS via `chat/completions`
- Decodes returned WAV audio
- Resamples to 8kHz mono PCM
- Encodes to AMR-NB for WeCom voice delivery

## Secrets
- No API keys are stored in this repository
- Set `MIMO_API_KEY` in your environment before running the skill
