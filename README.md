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

Press **Start** at the end of the briefing to land on Halden-4 (`game.html`): a small pixel-art strategy game about keeping a server network alive. Colonist requests stream in through an uplink dish, and your engineering mech, the Rigger, builds the infrastructure that answers them:

- **Router:** takes requests from the dish and hands each one to the least busy VM inside its ring.
- **VM:** a virtual server with up to 4 pods. Each pod answers one request at a time.
- **Control plane:** lets VMs run more pods, restarts crashed pods and can autoscale.
- **Database** and **Cache:** blue data requests need a database in range; a cache answers many of them faster.
- **Firewall:** checks everything going into nearby routers and stops most hackers (purple packets). A hacker that gets through takes a VM down until the Rigger patches it.
- **Monitor:** reveals a wide area and warns you before trouble hits.

Keep uptime at 95% or more through a ten-minute shift with traffic spikes, a bad software update, a hacker swarm and rush hour.

Controls: left-click or drag a box to select; right-click the ground to move, an unfinished building to build it, or a broken VM to repair it. Hotkeys follow the command card (M, S, B, then R/V/C/D/A/F/M to build; P adds a pod to a selected VM; Esc cancels). Arrow keys, the screen edges or the minimap move the view; Space centres on the Rigger. On touch screens, tap to select, tap again to give the order, and drag to pan.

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
