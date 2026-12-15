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

## Run it

It's one self-contained file. Open `index.html` in a browser, or serve the folder with any static host.

## Make your own briefing

Near the top of the script in `index.html`:

- `cast` sets each character's name and screen slot (`l`, `t1`, `t2`, `r`)
- `lines` holds the dialogue, in order
- `faces` holds the portrait drawings (SVG, pixelated at runtime)

The objectives are plain HTML in the `.obj` panel.

## License

[MIT](LICENSE)
