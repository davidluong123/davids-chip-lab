# David's Chip Lab

**Open a computer chip with your hand.**

By Luong Quang Viet Anh, Electronic and Computer Engineering, Nanyang Polytechnic

### [Try it live](https://davidluong123.github.io/davids-chip-lab/)

## Why I made this

I work in wafer sort as an intern. Most people never see what happens inside a chip, so I wanted a way to show them. Here you can pull a chip apart with your hand and see what every part does.

## The journey

1. **Wafer Sort:** a wafer on the tester, with the probe card, needles, good dies and failed dies
2. **Chip Package:** the plastic, bond wires, die and metal legs
3. **Inside the Die:** layers of metal wires above the transistors
4. **Transistor:** one switch, with its gate, source, drain and channel

The models are simplified and not to scale, so every part is big enough to see.

## What makes it different

- Four interactive chip models with 37 named parts, each explained in plain words
- Follows a chip from wafer sort down to a single transistor
- Runs in the browser with only a webcam, and the video never leaves your device

## Controls

| Hand | Keyboard | What it does |
|---|---|---|
| Snap your fingers | Space | Bring in the particles |
| Fist | F | Build the model |
| Open your hand slowly | E, or up and down arrows | Pull it apart |
| Point at a part | Click it | Learn what it does |
| Twist your hand | Drag | Turn the model |
| Peace sign | Right arrow | Go to the next model |

There is also a quiz (Q), a cut-away view (X), voice control (M), video recording (K) and a demo (D).

## Run it yourself

Use Chrome or Edge. Install Node.js, run `node server.mjs`, then open http://localhost:5173.

## Credits

- Hand tracking, particle engine and base interface: [WonderSnap](https://github.com/AkbarSheikh-debug/wondersnap) by Akbar Sheikh, MIT licence (see `LICENSE`)
- Hand landmark model: MediaPipe by Google, Apache 2.0 licence
