# How to draw for the lab

This guide is for you, the artist. It says how to set up your drawings so that a character you draw can walk about in a game.

You draw each step of a movement as its own picture. One picture like that is called a **frame**. A tool called `pnpm art` puts all the frames side by side in one big picture, called an **atlas**, and the game shows them one after another.

## 1. Before you draw

First pick the **frame size**: how big your character will be in the game, in pixels. Agree on it together before you start. 128 × 128 is a good size to begin with. The game window is 800 pixels wide, so a character that size is easy to see.

The **canvas** is the page you draw on. Make it much bigger than the frame size, because shrinking a drawing looks good and stretching one does not.

- **Use a square canvas, the same size for every frame.** 1024 × 1024 is a good size. If one frame has a different size, the tool stops and tells you which.
- **Use a transparent background.** Transparent means see-through. If the background is white, your character walks around inside a white box.
- **Draw facing right.** The game flips the picture when your character goes left.
- **Walk on the spot, in the middle of the canvas.** The game does the moving. If you draw your character walking across the page, it comes out small, and in the game it slides about.
- **Keep the feet on one line.** Pick a line near the bottom of the canvas. In every frame, the foot that is on the ground touches that line.
- **Four frames make a walk. Eight make a smoother one.** The walk goes round and round, so the last frame should lead back into the first. Start with the feet together, and you can use that frame for standing still too.

Keep everything except the arms and legs in nearly the same place from one frame to the next. Your drawing app can show the frame before as a faint shadow while you draw. That is called **onion skin**, and it helps a lot.

## 2. Pixel art or painterly?

You choose this once for each character.

**Painterly** means smooth lines and brush strokes. The tool finds the space your character uses in all its frames, cuts away the rest, and shrinks every frame by the same amount. It stands the feet on the bottom edge for you.

**Pixel art** means you can see the little squares. The tool keeps every square sharp, so it has two extra rules:

- The canvas is exactly the frame size, or a whole number of times bigger. For a frame of 32 × 32, a canvas of 32 × 32, 64 × 64 or 128 × 128 works, and 100 × 100 does not. On a bigger canvas, draw each pixel as a bigger square.
- The tool does not cut anything away. Your character comes out exactly where you drew it, so put the feet on the bottom edge of the canvas yourself.

The game has to keep the squares sharp too, or they can look blurry. In your game's `src/main.ts`, find the line that starts with `backgroundColor`. Add this on a new line under it:

```ts
  pixelArt: true,
```

This changes every picture in the game, not just this character.

## 3. Getting the frames out of your app

You want **one PNG picture for each frame**, with a transparent background and a number in each name. The names can be anything, because the tool goes by the last number in each one: `frame2.png` comes before `frame10.png`.

Do you want just one **still picture**, with no animation? Then you need one PNG, and its name needs no number. Look for "One still picture" under your app.

### FlipaClip

These steps come from [FlipaClip's help page](https://support.flipaclip.com/article/62-saving-animations-as-a-movie), checked in December 2026.

1. Open your animation. Tap the share button, or tap the three dots and choose **Make Movie**.
2. Choose **PNG Sequence** as the format. This is a paid feature.
3. Turn on **Transparent Background**, and turn the watermark off (that is a paid feature too).
4. Tap **Make a Movie**. It is saved under **Movies** on the home screen, and you can share it from there.

A canvas size of your own, up to 1920 × 1920, is a [paid feature](https://support.flipaclip.com/article/37-flipaclip-plus-explained) too.

*Not checked yet:* the help page does not say how the files are named, or whether they come in one zip file. If you get a zip file, unpack it on the laptop first.

**One still picture:** tap the frame you are on, and choose **PNG** in its menu. This comes from [FlipaClip's page about the new version](https://support.flipaclip.com/article/114-whatsnew), checked in December 2026. The page says it does not work on an iPad or iPhone yet.

*Not checked yet:* the page does not say if the background comes out see-through. If it does not, try the steps above with an animation that has only one frame.

### Krita on a laptop

These steps come from Krita's help pages about [rendering an animation](https://docs.krita.org/en/reference_manual/render_animation.html) and [saving with transparency](https://docs.krita.org/en/tutorials/saving-for-the-web.html), checked in December 2026.

1. Hide the background layer. You should see a grey and white checked pattern behind your character. That pattern means "see-through".
2. Choose **File → Render Animation…**
3. Tick **Export as Image Sequence**. Pick a folder in **Image Location** and a name in **Base Name**. Krita adds the numbers.
4. Tick **Only Unique Frames**, so you get each drawing once and no repeats.
5. Click the edit button next to **File Format**, and check that **Store alpha channel (transparency)** is ticked.

*Not checked yet:* the help pages show that last setting for saving one picture. We expect the same one here, but have not tried it.

**One still picture:** hide the background layer in the same way. Then choose **File → Export…**, save it as a PNG, and tick **Store alpha channel (transparency)**. Your Krita file stays as it was. This comes from the page about saving with transparency, above, and the one about [saving and exporting](https://docs.krita.org/en/user_manual/autosave.html), checked in December 2026.

### Krita on a tablet

**This may not work.** Krita's help page says a tablet can save the frames into a folder you pick. But some people got an error, or found frames missing, and we have not tried it yet. If it goes wrong, open your Krita file on the laptop and use the steps above.

**One still picture:** try the same steps as on a laptop.

*Not checked yet:* the help pages we read do not say if saving one picture is different on a tablet.

## 4. Getting the frames to the laptop

1. On the tablet, save or share the frames into our shared cloud folder.
2. On the laptop, open the cloud folder and wait until the pictures are there.
3. **Copy** them, don't move them, into your game. Then the cloud folder still has yours if something goes wrong.

They go in a folder for the character, with a folder inside it for each animation:

```
games/<game>/art/<character>/<animation>/
```

A cat that walks and sleeps, in a game called `space-cats`, looks like this:

```
games/space-cats/art/cat/
  character.json
  walk/
    frame_0001.png
    frame_0002.png
    ...
  sleep/
    frame_0001.png
    ...
```

Folder names use small letters, numbers and dashes.

Now make the file `character.json`. In VS Code, make a new file in the character's folder, next to the animation folders, and put this in it:

```json
{
  "frameWidth": 128,
  "frameHeight": 128,
  "pixelArt": false
}
```

- `frameWidth` is how wide each frame is in the game, in pixels. It can be 8 to 512.
- `frameHeight` is how tall each frame is. It can be 8 to 512 too.
- `pixelArt` is `true` for pixel art and `false` for painterly.

## 5. Running the tool

In a terminal, in the top `pixel-lab` folder, type this with your game's name:

```sh
pnpm art space-cats
```

For each character it makes two files in the game's `public/assets/atlas/` folder: `cat.png`, the atlas, and `cat.json`, which says where each frame is. It also tells you what the frames are called now, like `walk_000 to walk_007`. You need those names in your code.

If something is wrong, the tool says which file and what to do, and it changes nothing. Fix it and run it again. It never changes your drawings in `art/`.

When you commit, commit both: your drawings in `art/` and the two files the tool made.

When you change a drawing, copy the new frames in and run the tool again. `public/assets/atlas/` is the tool's own folder: don't draw on the pictures in there or put your own in it, because the tool writes over them. If you rename a character, delete its two old files from there.

To see how a game uses an atlas, read `examples/deck-the-roofs/src/objects/Elf.ts`. The elf's frames are in `examples/deck-the-roofs/art/elf/`.

## 6. What stays out of a picture

Everything we push to GitHub is **public**: anyone in the world can see it. Once a picture is pushed it is public for good, even if we delete it later.

So these never go in a drawing, not even small in the background:

- the name of your school, or its badge
- our address, our street or our house number
- a phone number, an email address or a user name
- photos of people

Your own characters, animals, monsters and made-up places are all fine. If you are not sure about something, ask before you push.
