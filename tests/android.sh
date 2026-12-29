#!/bin/bash
adb shell pm grant com.android.chrome android.permission.POST_NOTIFICATIONS || true
adb reverse tcp:8899 tcp:8899
adb shell am set-debug-app --persistent com.android.chrome
adb shell 'echo "_ --no-first-run --disable-fre --no-default-browser-check --ignore-gpu-blocklist" > /data/local/tmp/chrome-command-line'
node tests/devices.mjs android "adb exec-out screencap -p > {}" & T=$!
sleep 2; adb shell am start -a android.intent.action.VIEW -d http://localhost:8899/ com.android.chrome
wait $T
