# Staged regional atmospheric identity
All eight established and twelve exact expansion region IDs have original
regional lighting palettes and layered ambient synthesis parameter sets.
These are artistic game profiles, not acoustic measurements or recordings
of identified species. Audio textures are original procedural filtering and
broad anonymous chirps, whistles, trills and marsh tones using the game's existing WebAudio
context and noise buffer; no third-party assets or licensing obligations.
Anonymous background events have no wildlife identity, no proof receipt and
never satisfy scouting or contract objectives.

## Reuse and integration seam
- Call with the authoritative current sky from existing regional weather or
  Ohio conditions; never generate another climate, season, time or wind.
- `regionalLighting(id, sky)` derives color only; `applyRegionalLighting`
  uses the actual existing hemisphere/directional lights and scene fog.
  Apply after the actual world animation refresh, especially Ohio, which owns its sky refresh. Do not replace the current weather intensity, visible fog density, sky time,
  scent, animal awareness or actual weather labels.
- `regionalSoundEnvironment(world, listener)` uses the existing water and
  physical obstacle queries in a bounded sample around the actual observer. For Ohio use its real active plot water query and ragdollObstacles(site) as the obstacle adapter.
  It never creates a fake creek. `regionalAmbientFrame` uses the actual
  camera position/yaw, sky, simulation seconds and existing field seed;
  its RNG stream is isolated from population RNG and save identity.
- `regionalAmbientPlayer(context, noiseBuffer, {isMuted})` expects the
  already-enabled current game context and existing noise buffer. Do not
  create a second context. Update only while a real authorized hunt advances
  its simulation clock. It deduplicates ticks and has no independent timer.
  Every source stops in at most 1.5s; on pause, exit, scene change or mute call
  stop. Existing tracked animal cues use the current `fieldAudioCue` and
  `fieldPan`, also reused here for positional ambience. Existing weapon,
  reload, UI and animal audio are never changed or suppressed.
- No live route is integrated in this draft; no save fields or launch access.
  The existing audio.js private context seam and actual hunt lifecycle are
  coordinated separately to avoid concurrent Phase 6 modifications.

## QA
Node tests cover all 20 exact IDs, deterministic sound plans, actual physical
water/cover query, phase/season/precipitation effects, spatial pan, immutable
weather/light intensity, mute/deduplication and bounded node lifecycle.
Chromium renders actual stereo PCM with WebAudio for every region and
explicit water, weather and phase variants, then separately renders PCM from
the actual existing terrain water/cover and canonical weather/time for each
actual field, including Ohio. It also renders eight actual existing fields and 20 controlled identical-geometry color probes. The
controlled probes isolate regional lighting colors; they are not expansion
field screenshots. On a combined branch containing actual expansion terrain,
set EXPANSION_ATMOSPHERE_QA=1 to render the twelve real additional field scenes
using their shared world implementation. These are software browser checks,
not verified physical-device sound or playtesting.
