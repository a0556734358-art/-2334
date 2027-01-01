# Orchestra Pro 1.1

[הורדת APK לאנדרואיד](https://github.com/a0556734358-art/-2334/raw/refs/heads/main/Orchestra.apk)

הקליטו זמזום של עד 30 שניות עם פעמה יציבה, לחצו על סיום ואז נגן עיבוד. אפשר לערוך אקורדים, לשמור פרויקט מקומי ללא ההקלטה, ולייצא WAV או MIDI. באנדרואיד הקבצים נשמרים בתיקיית Music/Orchestra. שלושה סגנונות במשקל 4/4. נבדק בדפדפן בלבד. היישום משתמש ב־WebView ובממשק אנדרואיד להקלטה ושמירה.

הגרסה שנבנית אוטומטית ב־Actions חתומה במפתח אחר מהקובץ שבמאגר. הסרת האפליקציה תמחק את הפרויקטים המקומיים.

Offline Android and desktop HTML arranger, GPL version 2. No model or service. Input monophonic humming in 4/4. Pitch detection by cumulative normalized differences, median smoothing and tempo search. Heuristic triad scoring, pattern sequencing, offline stereo rendering. Local edits and takes are temporary. File imports up to 12 MiB, first 30 seconds only. Android 10+ and a recent WebView with Web Audio and AAC decoding required. Android saves to Music/Orchestra. For desktop open Orchestra.html in Chrome or Edge.
## Build
Use Linux, JDK 17 and Android SDK platform 34 and build-tools 34.0.0. Set ANDROID_HOME and run bash build.sh. GitHub Actions builds on push to main. Download Orchestra.apk directly from Releases. By default each CI run uses a new signing key, so an existing installation must be removed before reinstalling. To keep a stable signature configure SIGNING_KEY (base64 PKCS12) and SIGNING_PASSWORD as repository secrets. Never commit keys.
The bundled bank.ogg can optionally be regenerated in src with FluidSynth 2, pyfluidsynth, NumPy and ffmpeg.
    python bank.py
    ffmpeg -f s16le -ar 24000 -i bank.raw -c:a libvorbis -q:a 6 bank.ogg
See src/CREDITS for TimGM6mb authors and src/LICENSE. Modified sampled bank from original included soundfont.
