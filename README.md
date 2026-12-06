# Nexora – "The Door" (Remotion projesi)

1080p, 30 FPS, ~8 dk 10 sn (14.705 kare). Tüm görseller kodla (SVG) çizilir; ses dosyaların ve tüm SFX/müzikler `public/` içinde hazırdır.

## GitHub'da render (önerilen)
1. Yeni bir GitHub deposu aç, bu klasörün **içindekileri** (`package.json` kökte olacak şekilde) yükle / push et.
2. **Actions → "Render video (1080p 30fps)" → Run workflow**.
   - İlk seferde `preview` kutusunu işaretle: ilk 30 sn yarı çözünürlükte çıkar, birkaç dakikada biter. Sorun yoksa kutusuz tam render al.
3. Bitince çalışmanın sayfasında **Artifacts → nexora-video** altından `video.mp4` indir.
Tam render GitHub'ın ücretsiz 2 çekirdekli makinesinde uzun sürer (tahmini 1–3 saat); iş zaman aşımı 350 dk.

## Yerelde
`npm install` → `npm start` (Studio'da önizleme) → `npm run render` (çıktı `out/video.mp4`).

## Klasörler
- `public/voice/` senin iki ElevenLabs mp3'ün (part1, part2)
- `public/sfx/` 47 ses efekti, `public/music/` 4 müzik (hepsi sıfırdan sentezlendi, telif yok; `python3 tools/gen_audio.py` ile yeniden üretilir)
- `public/fonts/` Anton + Poppins Bold (SIL OFL lisansı)
- `src/timeline.json` kelime kelime zamanlama (sesten otomatik hizalandı; `npm run timeline`)
- `src/scenes/` 54 sahne; her sahne bir anlatım satırına bağlıdır (kayma olursa timeline.json düzeltilir, sahneler satırı takip eder)
- `src/audioPlan.ts` hangi ses efekti/müzik hangi satırda çalar, ses seviyeleri
- `tools/script.txt` anlatım metni

## Ayar
- Ses seviyeleri: `src/audioPlan.ts` içindeki `vol` değerleri (anlatım 1.0).
- Sahne süreleri/yerleşimi: ilgili sahne dosyası (`src/scenes/part1..4.tsx`).
- Altyazıyı kapatmak: `src/Video.tsx` içinde `<Subtitles />` satırını sil.
