# Red Play — Game Design Document

> Saved work-in-progress design notes so we can pick right back up next session!

## Art Style
- **Selected Style**: **Style 3B — 2.5D Blocky Craft (Minecraft-Meets-Vector)**
  - Reference mockup saved in `art/style_3b_reference.jpg`
  - Crisp 2D blocky craft shapes with subtle 2.5D cube depth, clean bright modern colors.

## Game Flow & Screens
1. **Splash Screen**: Simple splash screen with the title **"Red Play"** and a **"Play"** button.
2. **Home Base Screen** (matches `art/home_base_sketch.jpg`):
   - 1 screen big (no side-scrolling), two-story layout with a **staircase on the right** connecting the ground floor to the upper floor.
   - **4 Shops**:
     - **Shop 1 — Coins (Map Shop, bottom-left, pitched roof)**: Buy maps for Level 1, Level 2, and Level 3 (1 red coin / \$100 each). Each map previews the level. Players can pay with any coins and receive exact coins back as change!
     - **Shop 2 — Coins (Model Shop, top-left)**: Buy parts (**Chassis**, **Shell**, **Battery**) for 3 models (**Monster Truck**, **Sports Car**, **Formula 1 Car**) at 1 red coin (\$100) per part, with exact change back. Includes a **shelf atop** that displays purchased/built models!
     - **Shop 3 — Coins (Pencil Shop, bottom-middle)**: Buy **Yellow**, **Black**, and **Red** pencils (1 red coin / \$100 each, with exact change back) to draw directly on your collected level maps (drawings auto-save per save slot!).
     - **Shop 4 — Coins (Armor Shop, top-middle)**: Sells **4 Armor Sets** (**Iron**, **Copper**, **Gold**, **Diamond**), each with a **Helmet** and **Leg Armor** worn visibly on the hero!
       - **Iron Armor**: Coin magnet — collects nearby coins around you.
       - **Copper Armor**: Speed boost — makes you run faster.
       - **Gold Armor**: Level bonus — adds **+1 Red Coin (\$100)** when you complete a level.
       - **Diamond Armor**: Super jump — lets you jump higher!
   - **"Levels"** button in the upper right that takes you directly to the **currently unfinished level** (starts at Level 1 → after beating Level 1, launches Level 2 → then Level 3).
3. **Worlds & Levels**:
   - Levels are organized into **Worlds** with **3 levels per world** (3 areas per level).
   - **World 1: "Sunny Park"** (3 levels / 9 areas):
     - Progressive difficulty across areas *and* across levels (e.g., Level 2 Area 1 is harder than Level 1 Area 3).
     - **Park Scenery Progression**:
       - **Level 1**: Classic sunny modern park (trees, grass, lampposts, distant skyline).
       - **Level 2**: Adds a **park bench** and a **picnic table**.
       - **Level 3**: Adds an **additional bench** (2 benches + picnic table).
     - Exiting a level through the **"to ship"** pipe returns you to the **Home Base** screen.
   - **World 2: "Gaming Hard"** (3 levels / 9 areas):
     - **Theme**: Underground **Diamond Mine** (rocky cavern, glowing diamond ore, wooden mine supports, hanging lanterns, stone floor).
     - **Gag Sign**: Features a wooden sign reading **"GOLD ↓"** pointing downward that doesn't lead to anything!
     - **Enemies**: **Worms** (3 HP) and **Ants** (**4 HP**, slightly bigger than worms, walk back and forth like worms).
     - **Platforms**: **Stone** and **Wood** platforms, including platforms moving **side to side** and **up and down**.
     - **Music**: Upbeat underground adventure music distinct from Sunny Park.
   - **World Completion**: Completing World 1 (**Sunny Park**) displays fireworks and **3 big stars** in the middle of the screen before unlocking World 2 (**Gaming Hard**).

## Player & Controls
- **Hero**: Normal person wearing silver chest plate armor over a **red shirt**, carrying a sword. Simple animations.
- **Keyboard Controls**:
  - `Left Arrow` / `Right Arrow`: Move left / right (running speed).
  - `Spacebar`: Jump (jump height = **1.5x player height**; boosted by Diamond Armor).
  - `E`: Swing sword.
  - `A`: Use key / open & enter doors (triggers a key-unlocking-door animation), shops, and the exit pipe.
  - `Esc`: Open World / Level / Area selector.
- **iPad Touch Controls** *(auto-shown on touch devices)*:
  - Left side: **Virtual Joystick** (move left/right, push up/down for Home Base stairs).
  - Right side: **Jump**, **Sword**, and **Open** multi-touch buttons + tappable **🧭** warp button.
- **Bluetooth Game Controller Support** *(Xbox, PlayStation, Switch, MFi)*:
  - Left Stick / D-Pad: Move & Home Base stairs; Face buttons: Jump (`A`/`✕`), Sword (`X`/`□` or `R1`/`R2`), Open/Enter (`B`/`○` or `Y`/`△`), Start: Inventory, Select: World/Level Selector.

## UI / HUD
- **Top Left**: Health bar (5) and Lives counter (5).
- **Top Middle**: Current **Level** and **Area** (e.g., `Level 1 - Area 2`).
- **Top Right**: **"Inventory"** button — when clicked/pressed, **pauses everything** in the game and opens an inventory view showing the player's **coin count** and **items purchased from shops** *(shops TBD)*.

## Health, Lives & Game Over
- Start with **5 lives** and a **health bar of 5**.
- Touching a worm or spikes: **-1 health** + **knock-back**.
- **0 health**: Pop-up window asking to **Continue** or **Quit**:
  - **Continue**: Restarts the level and reduces lives by 1.
  - **Quit**: Returns to Home Base screen.
- **0 lives**: Returns to Home Base screen, resets levels, **keeps all coins**, and restores **5 lives**.

## World Objects, Hazards & Enemies
- **Platforms**: Jumpable elevated platforms; verticality used to hide/place hard-to-reach high-value coins.
- **Coins** (rarer as value increases):
  - Black: \$1 (also dropped by defeated worms)
  - Red: \$100
  - Green: \$500
  - Gold: \$1,000
  - White: \$50,000 (1% chance of appearing per level)
- **Keys & Doors**:
  - 1 key in Area 1 (opens door to Area 2) and 1 key in Area 2 (opens door to Area 3) — 2 keys per level.
  - Keys are **visible and not in a tricky place to reach**.
  - Press `A` at the door to use the key / open the door, with an **animation of the key opening the door**.
- **Level Exit & Victory**:
  - Area 3 has a sign reading **"to ship"** next to a pipe the player enters to finish the level (returns to Home Base).
  - **Beating all 3 levels**: Shows **fireworks**, then **randomly displays 1–3 stars**, then returns to the **Home Base** screen.
- **Spikes**: Ground hazards (-1 health + knock-back).
- **Trapdoors**:
  - Cover uses a **different material** so players can identify it.
  - Hole and spikes underneath are **hidden until stepped on**.
  - Opens when stepped on, revealing a small hole with spikes that players **can jump out of**.
- **Worms**:
  - Crawl along the ground slower than the player.
  - Visible **health bar of 3** over their heads.
  - Each sword swing (`E`) deals **1 damage** with sound, hit animation, and **small knock-back**.
  - At 0 health: flashes, disappears, and drops a **black coin (\$1)**.

## Audio & Music
- **Park music**: Upbeat background music.
- **Coin pickup**: Super Mario-like coin chime.
- **Trapdoor opening**: Thud-like sound effect.
- **Level complete (pipe)**: Kid-like voice saying *"you completed a level"*.
- **Door opening**: Crisp key turn ("ka-clink!") + chunky wooden door "creak-whoosh!" + cheerful chime (and a playful "clunk-clunk" locked rattle if you don't have the key yet).

## Status
- Design complete! Playable **Red Play** built in this repository.
