# Nexora Door – 3D POV Render Paketi

`Main` kompozisyonu artık **tamamen 3D birinci şahıs (POV)**: 54 sahnenin hepsi Three.js ile.
Eski 2D sürüm bozulmadan duruyor: `Main2D`. Anlatım (voice), altyazı, müzik/efekt planı aynen korundu.

## 1) Gereksinimler
- Node.js 20+, npm, **ffmpeg** (birleştirme için), Python 3 (yalnız ses/timeline araçları için, render için gerekmez)
- Linux/macOS/WSL önerilir. GPU yoksa `GL=swangle` (yazılım), GPU varsa `GL=angle` çok daha hızlıdır.

## 2) Kurulum + doğrulama
```bash
npm ci
npx remotion browser ensure
./render/check.sh            # 3 test karesi -> out/check/
```

## 3) Tam render (tek makine)
```bash
GL=swangle ./render/render_all.sh      # GPU varsa: GL=angle
```
Çıktı: `out/final.mp4` (1920x1080, 30 fps, 14.706 kare, ~8 dk 10 sn, H.264 + AAC).
Parçalar `out/chunks/` altında; yarıda kesilirse aynı komut kaldığı yerden devam eder (biten parçaları atlar).

## 4) Birden çok makinede paralel
Her makinede aynı projeyi aç, farklı parça numaraları ver (toplam 17 parça: 0–16, 900 kare/parça):
```bash
./render/render_chunks.sh 0     # makine A
./render/render_chunks.sh 1     # makine B ...
```
Sonra tüm `out/chunks/part_XXX.mp4` dosyalarını tek makinede `out/chunks/` içine topla ve:
```bash
./render/merge.sh               # sesi de üretip out/final.mp4'e birleştirir
```
Ayarlar (ortam değişkeni): `CHUNK` (kare/parça), `CONC` (eşzamanlılık, vars. çekirdek sayısı en çok 4), `CRF` (18 = yüksek kalite), `GL`, `BROWSER` (kendi Chrome yolun).

## 5) GitHub Actions (hazır)
- `.github/workflows/render-chunks.yml`: 17 paralel iş + otomatik birleştirme -> `nexora-final` artifact'i.
- `.github/workflows/render.yml`: tek iş tam render (yavaş; 350 dk sınırına takılabilir).

## 6) Docker
```bash
docker build -t nexora-render .
docker run --rm -v "$PWD/out:/app/out" nexora-render
```

## 7) Süre tahmini
Yazılım GL ile kare başına yaklaşık 3–12 sn (CPU'ya göre). 14.706 kare için tek çekirdek günler sürer; **paralel parçalı render veya GPU (`GL=angle`) kullan**. 16 makinede ~2–4 saat mertebesinde.

## 8) Kısa testler
```bash
npm run render:pov-test       # ilk 15 sn (PovTest)
npx remotion render src/index.ts CreatureTest out/creature.mp4 --gl=swangle   # SCP kar canavarı testi
npm start                      # Remotion Studio: Main (3D), Main2D (eski), PovTest, CreatureTest
```

## 9) Dosya haritası
- `src/VideoPov.tsx` – 3D ana kompozisyon (sahne sırası/zamanlama orijinaliyle aynı)
- `src/pov/scenesA.tsx`, `scenesB.tsx` – 54 sahnenin kamera yolları ve 3D dünyaları
- `src/pov/Creature3D.tsx` – SCP tarzı kar canavarı; `chars.tsx` köpek/insan/kurt; `worlds*.tsx` ortamlar
- `src/pov/hands.tsx` – birinci şahıs eller; `rig.tsx`/`kit3.tsx` – kamera, bob, grain/vinyet
- Dokunulmayanlar: `timeline.json`, `audioPlan.ts`, `public/` (ses+font), `src/scenes/*` (2D)

## 10) Bilinen sınırlar
Sahneler düşük poligon stil; hazır GitHub/Sketchfab modelleri henüz eklenmedi (ağ erişimi kısıtlıydı). Tüm 54 sahne derleniyor ve örnek karelerle doğrulandı, ancak 14.706 karenin hepsi bu ortamda render edilmedi: küçük ayrıntılar (el/kamera açıları) tam render sonrası ince ayar isteyebilir.
