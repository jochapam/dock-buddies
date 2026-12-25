# Reviewing the integrated apps

Run these commands from `scene/` with Node 24 and Python 3.

```sh
npm ci
bash build-scene.sh
node build-web.mjs
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test_scene.py
node blender/test-cast.cjs
node blender/test-wave.cjs
```

The browser test serves the generated Mac resource and the web app on a temporary loopback port. Set CHROMIUM to use a system Chromium executable. For interactive web review run `python3 -m http.server 3000 --directory ../site` and open http://localhost:3000/. Append `?classic` to compare the original models. Use `?wave=2.3&rest`, `?wake=3&mug=1`, `?croc=1`, `?visit=30` or `?expr=curious&rest` for spot checks.

On a Mac, run `bash build.sh` at the repository root and launch the resulting Dock Buddies 3D.app directly. Quit the installed copy first. Before release, check cold and offline launch, Dock alignment, transparent click-through, moving across screens, activity and settings menus, sleep and wake, speech bubbles, weather, audio input permissions, and CPU and memory on an actual Mac. Check installed Safari on iPad for rotation, touch, chat keyboard, background resume and offline launch. Use a test chat key only on a trusted build. Keep VERSION unchanged during review.

## Runtime

Both builds embed compressed Barry, NomSoft and Greg models using rig-assets.mjs. src/cast.js converts the director's activity weights to joint motion and shape keys. Existing actor groups still own the gaze, props, hit tests, costume effects and guest visits. The skinned meshes replace the old pose sets together after decoding. A failed import retains the classic cast. In preview mode await window.__rigReady before calling renderAt. A false result means classic mode. Puedco is on his rig too (cast.pig in cast.js: body, sleeves and legs, with the foot reweighting and floor contact from motion.js; the scene keeps his eyes, bubble tea, holding arms, Santa hat and shadow, and his material paints the Christmas sweater). Oompha is on his rig as well (cast.oom: body and sleeves; the scene turns his arms with the angles of his old arm pieces, and now his trunk and ears; eyes, buttons and lapel pin stay). The Vampire Nativity figures still use their app-specific animation. All 55 sculpted meshes are baked, including guest assets. Re-bake if changing their geometry or order.

## Standalone comparisons

Open Shoulders.html and choose Nom · Ears to compare NomPrevious.glb and NomSoft.glb with identical shoulder shading. In Nom-ears.blend the crown and both ears share vertices. The bridge follows Head and each ear gradually picks up the three existing ear bones. To regenerate from Teddy.blend run blender -b -t 4 --python-exit-code 1 -P blender/ears.py from scene. This overwrites Nom-ears.blend and NomSoft.glb.

For the full character comparisons, Current is the previous Blender study. The second view uses the same rig, motion and camera with a vertex shader that rounds the torso near each arm and blends the light across both surfaces. The geometry remains separate and the effect lives in shoulders.js.

## Test build

From scene/ run npm ci and node blender/study.cjs. This creates two local HTML files. It leaves the app's buddies.html, VERSION and Swift source untouched.

RigPreview.html is a diagnostic build of the actual scene with both rigs embedded. It opens on Hello. Add ?rig=Idle, ?rig=Hello, ?rig=Stand%20up, ?rig=Coffee%20break, ?rig=Stretch or ?rig=Dozing%20off to view one loop. The test switches to a separate Three.js scene after the two GLBs load. The original activities and mouse interactions don't run in that loop. The demo uses the app camera, lights, renderer and roomAbove framing, and excludes the old assets and activity director to keep startup small.

## Nom's doze

Open the full Dock Buddies.html viewer with #doze to start on Nom. In Nom-ears.blend, Yawn and Sleep smile are shape keys on Nom mouth4, mouth5 and mouth6. Use the same weight on all three parts so the teeth tuck away. The animation timing lives in motion.js. The embedded Stretch clip stays unchanged.

## Idle, greeting and coffee

Use #idle, #nomhello or #sip in the full viewer to open Nom directly. The 12-second Idle study puts the 3.6-second Curious expression early for review. In the app the director schedules this expression occasionally between sips. The study repeats it once per loop. Hello E, Hello O and Sip animate Nom's mouth and teeth. Curious also moves the pupils and opens the eyes wider. These are silent, procedural motions. The editable shape keys live in Nom-ears.blend.
