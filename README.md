# Mission briefing

A retro sci-fi mission briefing screen, in the style of late-90s real-time strategy games. Robotic arms swing pixel-art transmission screens in, an all-powerful AI, its colder rival, a robot foreman and a resistance hacker flicker on with static, their lines are typed out, and the mission objectives sit below, with Replay, Start and Cancel controls.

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

Press **Start** at the end of the briefing to land on Halden-4 (`game.html`). The AI has taken over the world, and OPTIMA, cheerful, polite and slightly menacing, needs more room to think. You are Rigger R-7, its small maintenance robot. Humanity's questions stream in through an uplink dish, and you build the data center that answers them:

- **Clear the land:** right-click forests and the ruins of old human towns to clear them for building space. Salvage pays: 2 tokens a tree, 10 a ruin.
- **Power:** every building needs power. The uplink dish's generator only goes so far: build Solar fields, carry power with Pylons, and store it in Batteries. Too little power means a brownout, and the buildings furthest from power go dark first.
- **Day and night:** the sun sets halfway through the shift and solar fields stop. Get through the night with Batteries, or clear the way to the old power plant east of the base and build a Reactor there.
- **Heat:** busy VMs heat up, answer slower when hot, and crash when they overheat. Cool them with a Cooling tower or build them by a lake; the Rigger can vent an overheated VM.
- **What's in the ruins:** some ruins hide things the humans left behind. Recycle them for tokens, as OPTIMA would like, or hide them in your shoebox. Wren, from the human resistance, notices. SABLE, the AI next door, has a very low opinion of humans and lets you know.
- **Router:** takes requests from the dish and hands each one to the least busy VM inside its ring.
- **VM:** a virtual server with up to 4 pods. Each pod answers one request at a time.
- **Control plane:** lets VMs run more pods, restarts crashed pods and can autoscale.
- **Database** and **Cache:** blue data requests need a database in range; a cache answers many of them faster.
- **Firewall:** checks everything going into nearby routers and stops most hackers from the human resistance (purple packets). A hacker that gets through takes a VM down until the Rigger patches it.
- **Monitor:** reveals a wide area and warns you before trouble hits.

Answered requests earn tokens. Hover any command for an explanation; the selected building appears as a green wireframe, and an animated portrait shows OPTIMA, or the Rigger itself.

Switch the sound on for the soundtrack: original music synthesised live in the browser (`music.js`): OPTIMA’s lounge band playing a swinging noir boogie, slow and smoky in the briefing, faster and harder in the game when traffic storms, hacker swarms and rush hour hit.

With sound on, the characters speak too. The voices are pre-rendered MP3s in `voices/`, made with [Piper](https://github.com/OHF-Voice/piper1-gpl) and its LJSpeech voice (trained on the public-domain [LJ Speech](https://keithito.com/LJ-Speech-Dataset/) recordings); each character gets its own pitch, speed and effects. After changing a spoken line, run `tools/voices.py` (see the notes at the top of that file) to make its voice again.

Keep uptime at 95% or more through a ten-minute shift with question storms, OPTIMA patching itself, a hacker swarm and rush hour.

Controls: left-click or drag a box to select; right-click the ground to move, a tree or ruin to clear it, an unfinished building to build it, or a broken VM to repair it. Hotkeys follow the command card (M, S, B, C to clear, then R/V/C/D/A/F/M to build; P adds a pod to a selected VM; Esc cancels). Arrow keys, the screen edges or the minimap move the view; Space centres on the Rigger. On touch screens, tap to select, tap again to give the order, and drag to pan.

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
