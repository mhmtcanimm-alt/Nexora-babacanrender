# POV ilerleme (v1 test)
Orijinal dosyalara (timeline, audioPlan, sesler, Subtitles, Video.tsx, 2D sahneler) DOKUNULMADI.
Eklenenler: `src/pov/` (rig, worlds3d, hands, Creature3D, PovTest, audio) + Root.tsx'e 2 yeni composition.

- `PovTest`  -> sahne 1-4'ün ilk 15 sn'si, 3D POV (yatak odası, beliren kapı, el ile kol çevirme, gelecekteki ev)
- `CreatureTest` -> SCP tarzı kar canavarı (kalkış, çığlık, koşu)

Önizleme: `npx remotion render src/index.ts PovTest out/pov.mp4 --gl=swangle`
          `npx remotion render src/index.ts CreatureTest out/creature.mp4 --gl=swangle`
`Main` (2D video) olduğu gibi çalışmaya devam eder.
