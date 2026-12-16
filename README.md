# Mission briefing

A retro sci-fi mission briefing screen, in the style of late-90s real-time strategy games. Robotic arms swing pixel-art transmission screens in, officers' portraits flicker on with static, their lines are typed out, and the mission objectives sit below, with Replay, Start and Cancel controls.

**Live:** https://freundschaft.github.io/mission-briefing/

## Features

- Curved, grimy comms chamber, rendered to a dithered low-res pixel-art canvas
- Four portrait screens on mechanical arms that swing in when a speaker first talks and swing out at the end of the briefing
- Pixel-art portraits with talking and blinking frames, static bursts, scanlines and flicker
- Typewriter dialogue; click the text box or press Space to skip ahead
- Optional sound (typing blips, static hiss, servo whir), off by default
- Taller layout for phones, and reduced motion is respected

All characters, art and dialogue are original.

## The mission

Press **Start** at the end of the briefing to land on Halden-4 (`game.html`), a small pixel-art real-time strategy prototype. You command a single engineering mech, the Rigger:

- **Mine ore:** click a rust-orange deposit, and the Rigger mines it and hauls the ore to the nearest drop-off on its own.
- **Build:** a **Generator** (75 ore) restores power when it's built close to the refinery; the preview turns blue when it will. A **Sensor mast** (50) reveals a wide area, and an **Ore depot** (100) is a closer drop-off point.
- **Explore:** the fog of war hides the source of the tremors, which shake the ground every 19 seconds.

Controls: left-click or drag a box to select; right-click the ground to move, ore to mine or an unfinished building to keep building it. Hotkeys follow the command card (M, S, G, B, then G/S/D to build; Esc cancels). Arrow keys, the screen edges or the minimap move the view; Space centres on the Rigger. On touch screens, tap to select, tap again to give the order, and drag to pan.

## Run it

Each page is one self-contained file. Open `index.html` in a browser, or serve the folder with any static host.

## Make your own briefing

Near the top of the script in `index.html`:

- `cast` sets each character's name and screen slot (`l`, `t1`, `t2`, `r`)
- `lines` holds the dialogue, in order
- `faces` holds the portrait drawings (SVG, pixelated at runtime)

The objectives are plain HTML in the `.obj` panel.

## License

[MIT](LICENSE)
