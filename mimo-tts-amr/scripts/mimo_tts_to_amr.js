#!/usr/bin/env node
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const https = require('https');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(command, args, label) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    fail(`${label} failed:\n${result.stderr || result.stdout}`);
  }
  return result;
}

const apiKey = process.env.MIMO_API_KEY;
if (!apiKey) fail('Missing MIMO_API_KEY');

const text = process.argv.slice(2).join(' ').trim();
if (!text) fail('Usage: MIMO_API_KEY=... node scripts/mimo_tts_to_amr.js "要合成的文本"');

const scriptDir = __dirname;
const encoderBin = path.join(scriptDir, 'amrnb_encoder');
const encoderSrc = path.join(scriptDir, 'amrnb_encoder.c');
const outputDir = path.join(os.homedir(), '.openclaw');
fs.mkdirSync(outputDir, { recursive: true });

if (!fs.existsSync(encoderBin)) {
  run('gcc', [encoderSrc, '-o', encoderBin, '-lopencore-amrnb'], 'gcc compile');
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const wavPath = path.join(outputDir, `mimo-tts-${stamp}.wav`);
const pcmPath = path.join(outputDir, `mimo-tts-${stamp}.pcm`);
const amrPath = path.join(outputDir, `mimo-tts-${stamp}.amr`);

const payload = JSON.stringify({
  model: 'mimo-v2-tts',
  messages: [
    { role: 'assistant', content: text }
  ],
  audio: {
    format: 'wav',
    voice: 'default_zh'
  }
});

const req = https.request('https://api.xiaomimimo.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'api-key': apiKey,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  }
}, (res) => {
  let body = '';
  res.setEncoding('utf8');
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    if (res.statusCode !== 200) {
      fail(`MiMo API failed: HTTP ${res.statusCode}\n${body}`);
    }

    let parsed;
    try {
      parsed = JSON.parse(body);
    } catch (error) {
      fail(`Invalid JSON response: ${error.message}`);
    }

    const audioBase64 = parsed?.choices?.[0]?.message?.audio?.data;
    if (!audioBase64) {
      fail(`No audio data in response: ${body.slice(0, 1000)}`);
    }

    const wavBytes = Buffer.from(audioBase64, 'base64');
    if (wavBytes.subarray(0, 4).toString('ascii') !== 'RIFF') {
      fail('Decoded audio is not a WAV file');
    }

    fs.writeFileSync(wavPath, wavBytes);

    run('ffmpeg', [
      '-y',
      '-i', wavPath,
      '-f', 's16le',
      '-ar', '8000',
      '-ac', '1',
      pcmPath
    ], 'ffmpeg PCM resample');

    run(encoderBin, [pcmPath, amrPath], 'AMR encode');

    const stat = fs.statSync(amrPath);
    console.log(JSON.stringify({ wavPath, pcmPath, amrPath, amrBytes: stat.size }, null, 2));
  });
});

req.on('error', (error) => fail(`Request failed: ${error.message}`));
req.write(payload);
req.end();
