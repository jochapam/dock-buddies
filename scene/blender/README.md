# Dock Buddies rig review

Download [Dock Buddies.html](Dock%20Buddies.html) using GitHub's **Download raw file** button. Open it in a desktop WebGL 2 browser. Everything needed for playback is embedded. The standalone viewer loops individual motions. The [app builds](Integration.md) run the regular activity schedule and interactions.

| Idle | Hello | Coffee break |
| --- | --- | --- |
| ![Nom looks up with a small round mouth](stills/curious.png) | ![Nom forms the second vowel as he waves](stills/hello.png) | ![Nom smiles as he lowers his coffee](stills/coffee.png) |

## What to inspect

Choose **Nom** in the cast menu. Drag the timeline to pause and scrub. Drag the model to orbit. The Skeleton checkbox shows the bones.

- **Idle** — Watch the eyes lead the head, the long curious “O” and the ear flick. This 12-second loop repeats the expression more often than the app would.
- **Hello** — Watch the two syllables and check that the waving paw moves with the forearm.
- **Coffee break** — Rotate to the side to check the lips, cup rim and paws through the sip.
- **Dozing off** — Check the yawn, closed smile and return of the teeth on waking.
- **Stand up** and **Pick up Greg** — Check the silhouette, planted feet and toy contact. Select **Barry & Nom** to see Barry react.
- **Guests** — Check Puedco's bubble tea and Oompha's glance. Select **Greg** to inspect both sides.

## Rebuild and test

From the repository root, with Node and npm installed, run

```sh
cd scene
npm ci
node blender/page.cjs
node blender/study.cjs
node blender/test-cast.cjs
node blender/test-wave.cjs
```

The first build regenerates the standalone viewer. The second creates two additional local pages. Open **Shoulders.html** for synchronized comparisons or **RigPreview.html** to see the pair with the app's camera and lights. Those pages are generated locally and ignored by Git.

## Source

The latest editable cast is in **Nom-ears.blend**. Select Nom's mouth or eyes to inspect the shape keys. **Stretch** is baked. The other actions are driven by **motion.js**. The app and comparison pages share the shoulder treatment in **shoulders.js**. See [Integration.md](Integration.md) for the shared app integration and release checks.

The optional Blender pipeline starts at Cast-smooth.blend. Run teddy.py and then ears.py with Blender 4.3.2 to rebuild the later stages. These scripts overwrite the derived models, so preserve manual edits first.
