# Final Cut Pro playbook (Service Road, November 2026)

How Service Road makes every video and animated graphic: demos, ads, the company film, social cuts, the homepage hero and site animations. Final Cut Pro is the finishing tool for all of it. Read this before you touch any video or motion work, together with memory `serviceroad-motion-standard` and `owned-apps-no-trials`.

Copies of this file: `serviceroad-solutions/docs/`, `serviceroad-ios/docs/`, `serviceroad-ios/demo-video/film/`, `solutions-services-app/docs/`. If you change it, update all four.

---

## 1. What we have (checked on this Mac, 2026-11-30)

| Item | Fact |
|---|---|
| App | `/Applications/Final Cut Pro.app`, **version 13.0** (build 460023), needs macOS 26.6+. **Rylee owns it outright** (one-time purchase), and also owns **Logic Pro**. |
| Not ours | `Final Cut Pro Creator Studio` and `Motion Creator Studio` are the subscription editions ($17.99/month after a trial). **Never open them for work, never start or suggest a trial.** Motion is out entirely (Rylee: "scratch motion. final cut only"). |
| FCPXML | Bundled DTDs go up to **1.15**, at `Final Cut Pro.app/Contents/Frameworks/Interchange.framework/Versions/A/Resources/FCPXMLv1_15.dtd`. |
| CLI | **`fcptool`** at `Final Cut Pro.app/Contents/MacOS/fcptool`. It creates libraries and events, imports, exports and validates FCPXML, all without the UI (section 4). |
| Compressor | Not installed. Export from Final Cut's Share menu, or encode masters with ffmpeg. |
| Sound library | Final Cut Pro Sound Effects, 427 MB, at `/Library/Audio/Apple Loops/Apple/Final Cut Pro Sound Effects/`: impacts (LFE Hit Impact 01–07), reverse risers, whooshes, drones, wind, UI hits. Royalty-free for use in our videos. |
| Scripting | AppleScript dictionary is read-only (libraries, events, projects, sequences). Driving the UI means computer use. |

### What Final Cut Pro 13 gave one-time owners
- **Keyframe easing:**
  - Right-click a keyframe in the Video Animation editor (⌃V) to choose Linear, Ease In, Ease Out, Ease Both or Hold.
  - Position easing and path smoothing are also in the Viewer's on-screen transform controls.
  - Opacity and Gaussian Blur amount show curves.
  - It is not a full graph editor.
- **Natural Motion Blur:**
  - An Inspector checkbox with an Amount slider, on video clips.
  - It analyzes real movement.
  - It does **not** work on titles or generators.
  - It can be slow and sometimes leaves artifacts, so always check it frame by frame.
- **Connected clips:**
  - A connected clip shows a dashed outline when its parent is selected.
  - **Disconnect Clips** (⌥`) pins a clip to the ruler so it stays at a fixed time.
  - ⌘⌥-click reconnects it.
- **Displacement filter** (Distortion category): Waves, Magnify, Heat, Custom.
- **Transcription and captions** in 23 more languages; two-finger zoom in the Viewer.

### Creator Studio only (we do NOT have these, and won't subscribe)
- The MotionVFX library;
- the Content Hub stock video;
- image generation;
- the new rotoscoping, tracking and grading tools;
- Pixelmator Pro 5 Generate Fill.

Don't plan around any of them.

---

## 2. The look (Service Road house rules)

- **Benchmark: Terminal Industries.**
  - Full-bleed, photoreal renders.
  - Slow, motivated camera moves.
  - Sparse, large type.
  - Real product UI shown crisp.
  - Data overlays tied to the scene.
- **Colour:**
  - Night canvas `#0F131A` or ink `#0B0E14`, text `#F2EEE8`, muted `#A29D95`, copper accent `#C87533`. Paper mode uses `#F4F1EA` / `#9E551E`.
  - Status colours: green `#10B981`, blue `#3B82F6`, red `#D93829`, amber `#D97706`.
- **Type:**
  - SF Pro Display Bold, tight tracking (−3% to −4%), for headlines.
  - SF Mono, uppercase, tracked +30%, copper, for small kickers.
  - Two lines at most on screen at once. Big.
- **Motion:**
  - 180–220 ms ease-out for UI, and 0.5–0.9 s ease-out for type rising out of a mask.
  - Critically damped, so nothing bounces, shakes or spins.
  - Motion blur only where something really moves.
- **Never:**
  - fake film grain, vignettes, light leaks, "cinematic" bars, glow, neon or lens flares;
  - the built-in novelty titles (Comic Book, Pixie Dust, Scrapbook, Bulletin Board, Far Far Away, Boogie Lights and the like);
  - stock genre music loops;
  - a corporate announcer read.

  v2 was rejected as "a 2010 ad", and the grain overlay as "a 1930 short film".
- **Words:**
  - plain operator language, no emoji;
  - say "Northern Alberta", not "Grande Prairie" (the voice mispronounces it), and never "small team";
  - only claims we can stand behind;
  - the demo company is the fictional Northbound Field Services.
- **Voice:** Azure Speech, `en-US-Andrew:DragonHDLatestNeural` (Azure's audio judge picked it as the founder-style read). Short sentences.
- **Music:**
  - Written as code (`demo-video/film/tools/score/score4.py`) and layered with the Final Cut Pro sound effects.
  - Ducked under the voice, mastered at −14 LUFS integrated with −1.5 dBTP peaks.
  - Review every mix with the Azure audio model (section 7).

---

## 3. Project setup

1. **Library:** one library per piece, under `~/Movies/Service Road/<piece>.fcpbundle`. Media is copied into the library, so it travels. Create it with `fcptool library new` (section 4).
2. **Project settings:**

   | Delivery | Resolution | Frame rate | Colour |
   |---|---|---|---|
   | Film, hero | 3840×2160 | 30p, or 60p if the motion is heavy UI | Rec. 709 (SDR) |
   | Social vertical | 2160×3840 | 30p | Rec. 709 |
   | Square or 4:5 | 2160×2160 / 2160×2700 | 30p | Rec. 709 |

   Stay in SDR Rec. 709: LinkedIn and most of the site don't handle HDR well. Render format is Apple ProRes 422 HQ.
3. **Roles:**
   - Video: `Video`, `Titles` (subroles Kicker, Headline, Callout), `Graphics`.
   - Audio: `Dialogue` (narration), `Music`, `Effects`.

   Every clip gets a role, which is how the stems export.
4. **Markers:** a chapter marker at the start of every section. They become YouTube chapters and make review fast.
5. **Media prep:**
   - Footage goes in at native resolution: iPhone simulator recordings are 1320×2868 at 60 fps, Ops stills 2880×1800.
   - Type, logo and UI-callout layers that need our exact design system are made outside Final Cut as **ProRes 4444 with alpha**. Final Cut keyframes the position, scale and opacity of those layers.
   - Use the HTML renderer (`demo-video/film/index.html` + `tools/render.cjs`) to output transparent PNG sequences, then `ffmpeg -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le`.

---

## 4. Agents building timelines without the UI (`fcptool` + FCPXML 1.15)

```bash
T="/Applications/Final Cut Pro.app/Contents/MacOS/fcptool"
"$T" xml validate film.fcpxml --verbose                       # DTD check, always before import
"$T" xml import film.fcpxml --new ~/Movies/"Service Road"/Film.fcpbundle   # creates the library
"$T" xml import film.fcpxml --into ~/Movies/"Service Road"/Film.fcpbundle --conflict-resolution keep-both
"$T" library info ~/Movies/"Service Road"/Film.fcpbundle --json
"$T" xml export ~/Movies/"Service Road"/Film.fcpbundle --output out.fcpxml --dtd-version 1.15   # read back what an editor changed
```

FCPXML rules that matter:
- Use `<fcpxml version="1.15">`. Times are rational seconds: `3003/30000s` or `30/30s`. Snap every time to the frame grid (`n/30s` at 30p), or Final Cut rejects or rounds it.
- `<resources>` holds:
  - one `<format>` per frame size and rate;
  - one `<asset>` per file, with a `<media-rep kind="original-media" src="file:///...">` and `hasVideo`, `hasAudio`, `duration`;
  - `<effect>` refs for titles and filters.
- Put scenes on the `<spine>` as `asset-clip`. Attach overlays and audio with `lane="1"`, `lane="-1"` and so on, and an `offset` in parent time.
- Set `audioRole="Dialogue"`, `"Music"` or `"Effects"` and `videoRole="Titles.Headline"` and so on, on each clip.
- Animate with `<adjust-transform>` (position, scale, rotation, anchor) and `<adjust-blend amount>` containing `<param><keyframeAnimation><keyframe time value interp/>`.
  - New in 1.15: `interp` can be `linear | ease | easeIn | easeOut | hold | bezier | passthrough` (checked against the bundled DTD).
- **Natural Motion Blur** in 1.15 is `<adjust-natural-motion-blur enabled="1" amount="…"/>`, valid only inside a primitive `video` element (not titles).
- Markers: `<marker start duration value/>` for notes and `<chapter-marker …/>` for chapters.
- Changing playback speed uses `<timeMap>` with `frameSampling`; `optical-flow` suits slow motion of real footage.
- Generate the XML with plain Python (`xml.etree`); it's simple and dependable. OpenFCPXMLKit (MIT) is an option for Swift tooling, but its README calls it experimental and not actively developed.

**Check every generated project yourself.**
1. Validate it with `fcptool`.
2. Import it.
3. Open it in Final Cut and take screenshots of the timeline and the viewer at each chapter.
4. Fix anything offline (red), any gaps or missing roles before you call it done.

---

## 5. Animation craft in Final Cut

- **Type in:**
  - Rise 60–110 px out of a crop, with opacity 0→100 over 0.5–0.7 s, keyframes set to **Ease Out**.
  - Stagger the lines by 0.3 s. Out: a fade of 0.25–0.35 s, never a fly-out.
- **Camera on stills:**
  - Push 1.00→1.06–1.4 with Ease Both, across the clip, toward the thing the narration names.
  - One direction per shot. Don't pan and zoom against each other.
- **Phone and window moves:**
  - Enter with a 1.0 s Ease Out from 120 px below.
  - For a hero detail (the Dynamic Island, a load list row), scale up to 2× around that point with Ease Both over about 1.4 s, then settle back.
- **Cuts:** hard cuts on the beat or on a narration breath. A cross dissolve of 8–12 frames is allowed only between chapters. No other transition styles.
- **Motion blur:**
  - Natural Motion Blur on real footage that moves fast.
  - For keyframed graphics, render the alpha layer with sub-frame motion blur outside Final Cut (the renderer's `SUB` setting), because Final Cut's Natural Motion Blur ignores titles.
- **Grading:**
  - Colour Wheels or Curves, applied per scene as an adjustment-style effect.
  - Renders: lift shadows to `#0B0E14`, contrast +10%, saturation −15 to −20%.
  - UI footage: no grade; keep the UI colours exact.
- **Speed:** UI recordings can run at 1.1–1.6× to fit the narration. Above 1.6×, cut instead.

---

## 6. Sound in Final Cut

- Narration (the 14 separate line files) goes on `Dialogue`, placed at the cue times in `demo-video/film/tools/mix.py`.
- Music and SFX go on `Music` and `Effects`. Apply **Audio Ducking** by keyframing Music down 8–10 dB under each narration line (ramps of 0.2 s in and 0.5 s out), or import the pre-mixed stems.
- Loudness: Final Cut's Loudness effect plus a Limiter on the main output at −1.5 dB. Check the export with ffmpeg:

  ```bash
  ffmpeg -i out.mov -af ebur128=peak=true -f null -
  ```

  Target −14 LUFS integrated.

---

## 7. Export and delivery

| Deliverable | Share setting | Notes |
|---|---|---|
| Master | Apple ProRes 422 HQ, source size | Archive only, never upload |
| YouTube | H.264 High (or HEVC 8-bit SDR), "Better quality" multi-pass, MP4 | 4K30 at 35–45 Mbps; 1080p30 at 8 Mbps. AAC-LC 48 kHz stereo at 384 kbps. Rec. 709 |
| LinkedIn | H.264 MP4, 1080p (or 4K) | Limits: up to 5 GB, 3 s–15 min, up to 4096×2304, 10–60 fps, bitrate up to 30 Mbps. ProRes doesn't process |
| Site hero and inline video | ffmpeg from the master: H.264 + AV1/VP9 WebM, no audio, `-movflags +faststart` | Also export a poster frame and a reduced-motion still |
| Chat preview | 720p H.264 at about 1.5 Mbps | Must stay under 30 MB to reach Rylee's phone |
| Stems | Share → Roles as separate files | Dialogue, Music, Effects |

Then:
1. Review every export on a contact sheet:

   ```bash
   ffmpeg -i out.mp4 -vf "fps=1/4,scale=384:-1,tile=8x4" -frames:v 1 sheet.jpg
   ```

2. Send the audio through the Azure audio judge (`demo-video/film/tools/judge.py`, using an Entra token from `az account get-access-token --resource https://cognitiveservices.azure.com`).
3. Send the result to Rylee.

**Never post, publish or deploy without Rylee's word.**

---

## 8. Working rules for every session

1. Check memory first: `nmem_recall` plus the file memory `serviceroad-motion-standard`, `serviceroad-video-style`, `owned-apps-no-trials`. Then use every skill and plugin that applies.
2. Verify before you claim. Open the real app or file and take a screenshot. Never infer that one app behaves like another. (A session assumed Final Cut was paywalled because Motion was. It isn't.)
3. Final Cut and Logic Pro only. No Motion, no trials, no subscriptions, no purchases without Rylee's yes.
4. Keep it editable: deliver the `.fcpbundle` or FCPXML with media and roles intact, so Rylee can change any title, cut or sound.
5. Review it yourself first, with contact sheets, the Azure audio judge and a frame-by-frame check of motion blur. Then send it.

## Sources
- Iain Anderson, ["Final Cut Pro 13 — a deep dive"](https://www.provideocoalition.com/final-cut-pro-13-a-deep-dive/), ProVideo Coalition, 2026-11-18
- ["Final Cut Pro 13 Is Out. What One-Time Owners Get"](https://www.techbetweenthelines.com/final-cut-pro-13-creator-studio/), 2026-11-18
- AppleInsider, ["Hands on: Final Cut Pro 13"](https://appleinsider.com/articles/26/11/25/hands-on-final-cut-pro-13-heavy-on-features-value-for-creator-studio-users)
- [Final Cut Pro release notes](https://support.apple.com/en-us/102825); [Final Cut Pro User Guide](https://support.apple.com/guide/final-cut-pro/welcome/mac)
- [fcp.cafe](https://fcp.cafe/) (FCPXML 1.15 notes, cross-checked against the bundled DTD)
- [OpenFCPXMLKit](https://github.com/TheAcharya/OpenFCPXMLKit) (MIT)
- [YouTube recommended upload settings](https://support.google.com/youtube/answer/1722171); [LinkedIn video specs](https://www.linkedin.com/help/linkedin/answer/a548372)
- Local checks: `Info.plist` version, the bundled FCPXML DTDs, `fcptool --help`, the built-in template folders.
