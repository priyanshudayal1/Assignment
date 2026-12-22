#!/bin/sh
# Needs the ai service running, plus macOS `say` and ffmpeg to make audio.
URL=${URL:-http://localhost:8001}/transcribe
d=$(mktemp -d)
say -o "$d/q.aiff" "What is the refund policy"
ffmpeg -loglevel error -f lavfi -i anullsrc -t 2 "$d/silent.wav"
ffmpeg -loglevel error -f lavfi -i anullsrc -t 40 "$d/long.wav"
echo nonsense > "$d/bad.webm"
# a very low sample rate would multiply in size when resampled to 16 kHz
ffmpeg -loglevel error -f lavfi -i anullsrc=r=16000:cl=mono -ar 100 -t 5 "$d/lowrate.wav"
# tiny file, three hours of audio: must be rejected without decoding all of it
ffmpeg -loglevel error -f lavfi -i anullsrc=r=16000:cl=mono -t 10800 -c:a libopus -b:a 6k "$d/bomb.webm"
check() { # file, expected pattern
  out=$(curl -s -w ' %{http_code}' -F "audio=@$d/$1" "$URL")
  echo "$out" | grep -qiE "$2" && echo "ok $1" || { echo "FAIL $1: $out"; failed=1; }
}
check q.aiff 'refund policy.* 200'
check silent.wav '"text": ?"" *} 200'
check long.wav '30 seconds.* 400'
check bad.webm 'could not read.* 400'
check lowrate.wav 'could not read.* 400'
# -m 3: stopping at 31 seconds is fast, decoding three hours is not
out=$(curl -s -m 3 -w ' %{http_code}' -F "audio=@$d/bomb.webm" "$URL")
echo "$out" | grep -q ' 400' && echo "ok bomb.webm" || { echo "FAIL bomb.webm: $out"; failed=1; }
rm -r "$d"
# only our own host names are accepted, so a web page cannot reach this service by DNS rebinding
code=$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: evil.example' -F "audio=@/dev/null" "$URL")
[ "$code" = 400 ] && echo "ok unknown host" || { echo "FAIL unknown host: $code"; failed=1; }
[ -z "$failed" ]
