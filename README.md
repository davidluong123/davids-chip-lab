# David's Chip Lab

By Luong Quang Viet Anh, Electronic and Computer Engineering, Nanyang Polytechnic

Open a computer chip with your hand. David's Chip Lab uses your webcam to follow your fingers, so you can pull a chip apart and see what every part does. It runs in the browser, and the video never leaves your device.

## The journey

1. **Wafer Sort:** a wafer on the tester, with the probe card, needles, good dies and failed dies
2. **Chip Package:** the plastic, bond wires, die and metal legs
3. **Inside the Die:** layers of metal wires above the transistors
4. **Transistor:** one switch, with its gate, source, drain and channel

The models are simplified and not to scale, so every part is big enough to see.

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

## Run it

Open the GitHub Pages link in Chrome or Edge and allow the camera. To run it on your own computer, install Node.js, then run `node server.mjs` and open http://localhost:5173.

## What is new here

David's Chip Lab is built on [WonderSnap](https://github.com/AkbarSheikh-debug/wondersnap) by Akbar Sheikh. WonderSnap provides the hand tracking, gestures, particle engine and most of the interface.

Added in David's Chip Lab:

- Four new chip models with 37 named parts (`src/models/chips.js`)
- One label column that suits models that open as a stack
- Voice names, text, colours and start screen for chips
- Hand tracking loaded from public links, so it runs on GitHub Pages without a build step

Removed: WonderSnap's original models and its tests.

## Credits and licences

- WonderSnap, copyright (c) 2026 Akbar Sheikh, MIT licence (see `LICENSE`)
- MediaPipe Tasks Vision and the hand landmark model, by Google, Apache 2.0 licence
- Chip models and changes made with help from Claude (AI)
