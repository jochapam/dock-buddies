# Dock Buddies 3.82 • Ear and shoulder comparison

Open Shoulders.html and choose Nom · Ears to compare NomPrevious.glb and NomSoft.glb with identical shoulder shading. In Nom-ears.blend the crown and both ears share vertices. The bridge follows Head and each ear gradually picks up the three existing ear bones. To regenerate from Teddy.blend run blender -b -t 4 --python-exit-code 1 -P blender/ears.py from scene. This overwrites Nom-ears.blend and NomSoft.glb.

For the full character comparisons, Current is the previous Blender study. The second view uses the same rig, motion and camera with a vertex shader that rounds the torso near each arm and blends the light across both surfaces. The geometry remains separate and the effect lives in shoulders.js.

## Test build

From scene/ run npm ci and node blender/study.cjs. This creates two local HTML files. It leaves the app's buddies.html, VERSION and Swift source untouched.

RigPreview.html is a diagnostic build of the actual scene with both rigs embedded. It opens on Hello. Add ?rig=Idle, ?rig=Hello, ?rig=Stand%20up, ?rig=Coffee%20break, ?rig=Stretch or ?rig=Dozing%20off to view one loop. The test switches to a separate Three.js scene after the two GLBs load. The original activities and mouse interactions don't run in that loop. The demo uses the app camera, lights, renderer and roomAbove framing, and excludes the old assets and activity director to keep startup small.

## Path to a Mac beta

1. In a development build, use the existing WKWebView and transparent renderer. Bundle the models offline in scene/build.mjs alongside the existing baked data. Import load-rig.js from src/scene.js directly for production. Keep the source injection in study.cjs confined to this test.
2. Start with Hello. In pose(t), feed the existing waveN and waveB timing to the two rigs. Map Nom's 3.2 seconds and Barry's delayed 3 seconds onto the 4.6 second study. Retain the existing cursor gaze, blink and mug state. Blend at the start and end and keep one set of characters visible. Align the wrist and prop anchors before shipping.
3. Add the stand and Greg pickup through the current activity director. Keep only one Greg and synchronize his attachment with paw contact. Move hats, cups and other accessories to bone anchors. Test sleep, interruptions, seasonal outfits and guests before retiring old assets.
4. Rebuild using scene/build-scene.sh and build.sh on macOS. Test offline startup, frame times at 30 fps and 15 fps asleep, memory, transparency, Dock positioning and click-through in WKWebView. Keep the release version unchanged during testing.

## Nom's doze

Open the full Dock Buddies.html viewer with #doze to start on Nom. In Nom-ears.blend, Yawn and Sleep smile are shape keys on Nom mouth4, mouth5 and mouth6. Use the same weight on all three parts so the teeth tuck away. The animation timing lives in motion.js. The embedded Stretch clip stays unchanged.

## Idle, greeting and coffee

Use #idle, #nomhello or #sip in the full viewer to open Nom directly. The 12-second Idle study puts the 3.6-second Curious expression early for review. In the app the director schedules this expression occasionally between sips. The study repeats it once per loop. Hello E, Hello O and Sip animate Nom's mouth and teeth. Curious also moves the pupils and opens the eyes wider. These are silent, procedural motions. The editable shape keys live in Nom-ears.blend.
