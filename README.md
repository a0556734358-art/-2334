# Orchestra Pro 2.0

[התקנה באנדרואיד](https://github.com/a0556734358-art/-2334/releases/latest/download/Orchestra.apk) · [גרסה בדפדפן](https://github.com/a0556734358-art/-2334/releases/latest/download/Orchestra.html)

גרסה 2 מותקנת לצד גרסה 1.1. אין צורך להסיר את הגרסה הקודמת. העבודות הישנות נשארות בה, ואין העברה אוטומטית בין הגרסאות.

## יצירת עיבוד

1. בחרו דוגמה, הקליטו עד 30 שניות של זמזום ללא ליווי או טענו קובץ קצר עד 12 MiB. המערכת מנתחת את 30 השניות הראשונות.
2. בחרו סגנון, סולן ומשקל. שינוי הסגנון טוען מהירות התחלתית. לזיהוי פעמה שגוי פתחו את התאמת הקצב ונתחו מחדש עם הקצב המקורי. אחוז התו הוא מדד מחזוריות משוער.
3. לחצו על תו לתיקון גובה או על אקורד להחלפה. שינוי משקל עלול להזיז אקורדים שתיקנתם ידנית.
4. בחרו שני סבבים ומעלה כדי לשמוע מעבר. אפשר להעלות בטון בסבב האחרון. עיבוד מוגבל ל־205 שניות. במכשיר חלש התחילו בסבב אחד.
5. לחצו על שם ערוץ לשינוי פנורמה ושליחה להדהוד. הפעילו סולו וייצאו WAV לערוץ בודד. לשמירת פלייבק הפעילו את תיבת הסימון ללא סולן.
6. הורדות באנדרואיד נשמרות בתיקיית Music/Orchestra. פרויקטים וטיוטה נשמרים במכשיר ללא הקול המקורי. הסרת האפליקציה מוחקת אותם.

## דוגמאות מאותה מנגינה

[פריילאך](demos/Freilach.mp3) · [בלדה](demos/Ballad.mp3) · [גרוב](demos/Groove.mp3) · [קומזיץ](demos/Kumzitz.mp3) · [מזרחי](demos/Eastern.mp3)

## Implementation and tests

Android 10+ with recent WebView. Java records AAC and saves MediaStore output. Web Audio uses a preset map compiled from TimGM6mb, not a full SoundFont implementation. A pitch tracker and dynamic programming chord selector run locally. The five arrangements use rules. No internet permission. Manual time signature selection. MP3 demos are converted from WAV with ffmpeg. App exports stereo WAV 44.1 kHz and multitrack MIDI. MIDI timbre depends on your player.

Run node test.cjs for synthetic signal and score tests. Linux builds require Python 3, JDK 17, Android platform 34, build tools 34.0.0 and ANDROID_HOME. Run bash build.sh. Outputs are in out/. Local builds generate a key there unless SIGNING_KEY and SIGNING_PASSWORD are supplied. Keep keys private. The distributed APK was built and signed outside CI. CI builds independently, checks the distributed APK signature, checksum, manifest and embedded HTML against the fresh build, and publishes the supplied signed APK. For a new release replace Orchestra.apk with your own signed out/Orchestra.apk and run sha256sum Orchestra.apk > SHA256SUMS. An update requires the same key. The older bank.ogg and bank.py are not used in v2.

License GPL v2, see src/LICENSE and src/CREDITS. Original TimGM6mb.sf2 included. Browser smoke tests use synthetic audio. Physical device behavior, real humming accuracy and memory limits on M36 Plus remain unverified.
