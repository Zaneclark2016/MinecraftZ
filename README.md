# MinecraftZ

A Minecraft-style voxel game that runs in one HTML file (WebGL2). Open `index.html` in a browser to play or visit the Github Pages website in the about section.

Features: terrain, caves, beds, water and lava, redstone (dust, pressure plates, buttons, power blocks), minecarts and rails, nether portals, multiplayer and cloud worlds with accounts, a mod system (paste JSON mods on the Mods page), and a built-in Tic-Tac-Toe table.

## Changelog

### v5.49.0
- One active world per account: joining a world while signed in sends your other device (if it is in a world) back to the main menu.
- Rain and thunderstorms are now rare: 1% chance each per weather period.
- Server: new `/api/account/play` endpoint (worker redeploys from main).

### v5.48.0
- **Death drops**: when you die in Survival (and respawn), everything you carry, wear and hold on the cursor drops where you died. Walk back and pick it up. The pile is saved with the world and lasts 10 minutes (items lost to lava or the void are gone). Hard-mode and Brawl deaths behave as before. Creative is unaffected.

### v5.47.0
- **Skeletons stand their ground**: they walk up to about 6 blocks and then hold position and side-step; they no longer back away from you.
- **Skeletons carry a bow** (wooden stave with a string) in their hands.
- **Arrows work outside Brawl**: they were only simulated in Brawl mode, so in other worlds they froze in mid-air. Now they fly in an arc with the point following the path, and when they hit the ground or a block they stick in it for 12 seconds (up to 40 at a time). Feathers added to the tail.

### v5.46.2
- Cloud worlds show up on your other devices faster: a new world is sent to your account within a second (was 2.5s), and the home screen re-checks your account whenever you come back to the tab and every 30 seconds. (You still need to be signed in to the same account on both devices; Solo worlds stay on the device they were made on.)

### v5.46.1
- **Skeletons look like skeletons**: thin bony arms and legs, a ribcage with a spine and pelvis, and a skull with dark eye sockets, a nose and teeth. They used to be a pale chunky body that read as a ghost.

### v5.46.0
- **Furnace** block: 8 Cobblestone in a ring (needs a Crafting Table). Right-click it in Survival to open Cook / Fuel / Done slots; it smelts with the same recipes and fuel as the Furnace Minecart (wood to charcoal, sand to glass, cobblestone to stone, and so on) and keeps cooking while the screen is open.
  - Contents save with the world, sync like chests in multiplayer and cloud worlds (the host smelts for everyone in a hosted world), and drop when you break it.
  - Furnace uses block id 254, so the mod block pool is now ids 191-253.
  - The furnace does not glow when lit.

### v5.45.1
- Fixed a dead end: Diamond Ore needed a Diamond Pickaxe, but a Diamond Pickaxe needs diamonds (the removed store used to get you past this). Diamond Ore now needs an **Iron Pickaxe or better**, like Minecraft. Obsidian still needs a Diamond Pickaxe.

### v5.45.0
- **Crafting Table**: by hand you now only get a **2x2** crafting grid; right-click a Crafting Table (Survival) for the full **3x3** grid.
  - Craft it from 4 Planks (2x2). Mined with a hardness of 1.5 like planks, and it drops itself.
  - Anything left in the grid goes back to your inventory when you close it.
  - It uses block id 255, so the mod block pool is now ids 191-254 (one fewer). In Creative there is no crafting grid, so the table does nothing there.

### v5.44.1
- Elytra now shows up in the Creative inventory (it, and Flint, were being wiped from the Creative list when a world loaded). In Creative, right-click the elytra to put it on or take it off; it is not used up.

### v5.44.0
- **Elytra**: new wearable wings that go in the chestplate slot (no armor points).
  - Craft: 6 Leather + 1 Diamond + 1 Stick (`LDL/LSL/L.L`).
  - Wear them, jump, then press **Space again in the air** to start gliding. Look down to speed up, look up to slow down (and climb a little as you bleed speed). **Shift**, landing, water or a ladder stops it. No fall damage from a glide, and bumping into things slows you down.
  - In third person you glide in a flat, lying-down pose. Other players do not see your wings or glide pose yet.

### v5.43.1
- Fixed my own mistake in v5.43.0: it added duplicate crafting recipes for iron/gold/diamond/obsidian/netherite gear and the Netherite Ingot, which already existed. Duplicates removed; the original recipes are unchanged.

### v5.43.0
- **Resource Store removed** (the B key, the Store button, the Resources panel and its goal bar, and the "UNLOCKED" banner). The only thing kept is the message that tells you what you need in your hand when you can't mine a block.

### v5.42.1
- **World Settings** is now also on the home page: every world you created has a "World Settings" button in the world list (not shown for shared worlds or cloud worlds you only joined). Same page as in the pause menu.

### v5.42.0
- **World Settings** page: a new "World Settings" button in the pause menu, shown only to the person who created the world (never to guests, joined players or visitors).
  - Rename the world, switch a cloud world between Public and Private, and change Difficulty, Mobs and PvP (PvP in Survival worlds).
  - Changes reach everyone: hosted players get them instantly, cloud visitors pick them up within a few seconds.
  - Cloud worlds: new owner-only worker endpoint `POST /api/worlds/<id>/meta`; going Private removes the world from the public list.

### v5.41.0
- Recipes made more realistic (closer to real Minecraft):
  - New item: **Flint** - mining Gravel drops it 30% of the time. **Flint and Steel** = Iron Ingot + Flint.
  - **Obsidian** = Water Bucket + Lava Bucket (both buckets come back empty). Used to be Diamond + 2 Stone.
  - **Ice** = a Water Bucket on its own (bucket comes back). **Snow** = 1 Ice -> 2 Snow. **Clay** = 2 Dirt + Sand + Water Bucket -> 4 Clay. **Bricks** = 4 Clay (2x2).
  - **Wool** now drops from sheep (1-2, random colour). Dye wool another colour: + Redstone Dust = red, + Ice = blue, + Leaves = green, + Sand = yellow. The Store also sells 3 Red Wool for 2 iron (for worlds with mobs off).
  - **Track** = 6 Iron Ingots + Stick -> 16. **Minecart** = 5 Iron Ingots. **Torch** = Charcoal on a Stick -> 4 (Planks on a Stick still works but only gives 2).
  - **Redstone Lamp** = 4 Redstone Dust around Glass. **Cobblestone** 1 Stone -> 1, **Sandstone** 4 Sand -> 1 (no more making blocks out of nothing).
  - Any filled bucket used in a recipe leaves the empty bucket in the grid.

### v5.40.1
- No more ores on the surface: the ore boulders sitting on the grass (added with the remix merge) are gone, and the top 3 blocks of any column, including cave mouths open to the sky, never contain ore. Ores only generate underground now; underground amounts are unchanged.
- Already-explored land regenerates without the boulders. If you had mined one, the spot where it was may be a small hole.

### v5.40.0
- Beds! Craft one from 3 wool of the same colour on top of 3 planks (crafting grid, like Minecraft). A bed is 2 blocks long: place it on solid ground and it stretches away from you, pillow at the far end. Breaking either half drops one bed.
- Right-click / E a bed to set your respawn point there ("Respawn point set"). After dying you wake up on your bed instead of the world spawn; if the bed was broken you go back to the world spawn. Your bed is saved with the world.
- At night (Survival), using a bed lies you down and the screen fades. After a few seconds the night is skipped to the next morning ("Good morning!"). You can't sleep in the daytime, in the Nether, or with hostile mobs within 8 blocks. Taking damage wakes you up; move, press Shift or tap Leave Bed to get up.
- Multiplayer and cloud worlds: everyone online in the overworld has to be in bed to skip the night; the sleep screen shows how many are in bed. Other players see you lying in the bed. Works in cloud worlds without redeploying the worker.

### v5.39.0
- Multiplayer: minecarts are now shared. Everyone sees every minecart (including furnace carts, their fuel and the couplings between them), whether or not someone is riding it, and sees them move. Each cart is driven by one player; whoever rides, pushes, couples or opens a cart takes it over, and anyone can break any cart. If the player driving a cart leaves, the host takes it over. Carts a client places are kept in the host's world.
- Players connected only through the cloud (not directly to each other) still can't see each other's carts, only the rider pose.

### v5.38.2
- Multiplayer: you can now see other players' minecarts while they ride them. They sit in the cart (a furnace cart shows as a furnace cart) and it moves with them. This also works in cloud worlds; to see it there, the cloud worker in the `cloudflare` folder needs to be redeployed with the updated `worker.js`. Note that carts nobody is riding are still only in each player's own copy of the world.

### v5.38.1
- Pressure plates now trigger when you simply walk onto or stand on them. Before, they only fired if you jumped over them, because a standing player's feet sit a hair below the plate's block. They release when you step off.

### v5.38.0
- Survival: press Q to drop one of the item you're holding, or Ctrl+Q to drop the whole stack. Dropped items fly out in front of you and can't be picked up again for about a second and a half. In Survival, Q no longer mines (hold Left-Click instead). In Creative, Q still breaks blocks.

### v5.37.1
- Riding a minecart: E and right-click no longer get you out. They now use levers, buttons, doors and so on while you stay in the cart. Only F (or the touch Exit button) gets you out. While riding you can still right-click another furnace minecart to feed it, but E and right-click don't move you into a different cart.

### v5.37.0
- Added from the v5.22.0 remix: a Resources panel in Survival (Iron, Gold and Diamond counts with +/- pop-ups, a locked label until your pickaxe can mine them, and a progress bar toward your next pickaxe goal) and a Resource Store (press B or the Store button) where you spend iron, gold and diamonds on tools, armor and supplies.
- Mining now needs the right pickaxe in Survival: iron by hand, copper and redstone with any pickaxe, gold with an iron pickaxe, diamonds and obsidian with a diamond pickaxe. Blocks you can't mine yet don't break and tell you what you need.
- Buying or crafting a better pickaxe shows an UNLOCKED banner.
- Ore boulders (iron, copper, redstone, gold, diamond) now sit on the surface, most of them iron, so resources are visible from the start. Underground gold and diamonds are more common and found higher up.
- Not taken from the remix: its older Tic-Tac-Toe, old day-length setting and other older code. Your current versions of those stay.

### v5.36.1
- Cloud worlds: saving many block changes at once (for example after a few TNT blasts) is now sent in batches instead of one huge request, which could be rejected by the server or fail with "Failed to fetch".

### v5.36.0
- New TNT block (in the Creative inventory). Light it with Flint and Steel, with redstone power, or with another TNT blast; a 4 second fuse (it swells and flashes white) and then it blows a hole about 3.5 blocks wide. Other TNT in the blast chains.
- Survival: the blast hurts you by distance and only where it can reach you in a straight line (walls protect you), knocks you back, and hurts mobs. Obsidian and fluids survive the blast. "You were blown up by TNT" shows on the death screen.
- Craft TNT from 5 gunpowder and 4 sand. Creepers now drop Gunpowder.
- Multiplayer: lighting TNT is shared, and everyone sees the fuse and the explosion. TNT does not blow up in Hide & Seek or Brawl.

### v5.35.1
- Hide & Seek no longer shows the hotbar.

### v5.35.0
- New "plop" sound when you pick up a dropped block or item. It follows the Sound setting.

### v5.34.2
- Block-breaking cracks now spread evenly toward all four sides of the block face instead of bunching up on one side.

### v5.34.1
- Fixed the block-breaking cracks showing up blue. They were slightly see-through to the sky-blue page behind the game; they are now solid dark gray.

### v5.34.0
- Block breaking animation. The yellow mining bar is gone: while you hold a click on a block, cracks appear on the block and spread over 10 stages until it breaks (it still depends on the block's hardness and your tool).

### v5.33.2
- Mobs can no longer spawn in spaces closed off from the surface. Hostile mobs and animals only appear where the column above is open air all the way up, so caves, houses, rooms with any roof (even glass, doors or water) and tree tops are never spawn spots. (Nether spawning is unchanged.)

### v5.33.1
- Creeper explosions now only hurt you inside the real blast sphere. Distance counts up and down as well as sideways (before, only sideways distance counted, so a creeper on the grass above a cave could hurt you through the ground), and the creeper no longer lights its fuse from far above or below you.
- Solid blocks shield you: damage and knockback scale with how much of your body the blast can reach in a straight line (full damage in the open, none behind solid blocks, partly through a gap).

### v5.33.0
- The death screen now tells you how you died, every time: slain by a zombie, shot by a skeleton, blown up by a creeper, bitten by a spider or wolf, slain by another player (with their name), tried to swim in lava, burned to death, drowned, hit the ground too hard, pricked by a cactus, struck by lightning, or killed by magic (mod effects). Also shown on the Brawl game over screen.

### v5.32.4
- The player you hit now jerks away from you the instant you land the hit (on your screen and everyone else's), then their real knockback carries them back a little further. The knockback they feel is slightly stronger too.

### v5.32.3
- The red hit flash on a player you hit now shows instantly instead of after a short delay (it no longer waits for the host to confirm the hit).

### v5.32.2
- PvP hits now behave like hitting a mob: the player you hit is knocked back and up, and everyone sees them flash red.
- A hit with a bare hand does 1.5 hearts (3 health). Weapons still use their own damage, and other non-weapon items do 1 heart.

### v5.32.1
- "Who can join" now defaults to Public (listed on the Join page) when you create a world, instead of Private. You can still pick Private or Solo.
- A cloud world now remembers its PvP setting for people joining it.

### v5.32.0
- PvP setting. New worlds have a "PvP (players can hurt each other)" checkbox on Create World (off by default). When it is on in a Survival world, players in multiplayer can hit each other: left-click or hold a click on a player to attack, with damage based on the item in your hand (same as mobs; armor reduces it). The host decides every hit, so hits are range-checked and limited to about 3 per second.
- The world's owner can also switch PvP on or off at any time in Settings (everyone in the world is told). Other players see the setting but can't change it.
- If someone is killed by a player, the death screen says who slain them. PvP never applies in Creative or Hide & Seek.

### v5.31.1
- The footstep for all non-stone blocks is replaced with the newly supplied recording (one step cut out of it, about 0.4 seconds, no other changes). Stone and cobblestone keep their own footstep.

### v5.31.0
- Footsteps now play on every block. Stone and cobblestone keep the stone footstep; all other blocks use a new footstep sound from the supplied recording (trimmed to the step, about 0.5 seconds, no other changes).

### v5.30.11
- Footstep sound made less like a drum: cut the boomy low end (below about 350 Hz) and shortened the ringing tail so it ends as a quick, dull thud.

### v5.30.10
- Footsteps are 5 dB louder.

### v5.30.9
- Footsteps now only play when you walk on stone or cobblestone (other blocks are silent for now).
- Footsteps are 10 dB quieter.

### v5.30.8
- Footstep sound is quieter (about 6 dB lower).

### v5.30.7
- Footstep sound replaced with the newest recording supplied (lightly noise-reduced, trimmed to start right at the step, about 0.35 seconds long, no EQ changes).

### v5.30.6
- Footstep sound replaced with the new recording supplied (lightly noise-reduced, trimmed to start right at the step, about 0.4 seconds long, no EQ changes).

### v5.30.5
- Footstep sound: cut the low end instead (below about 400 Hz) (the deep boom was what made it sound less like a footstep), and put back the normal high range up to 8 kHz with no boost. Still noise-reduced, 48 kHz lossless, with silence around the step.

### v5.30.4
- Footstep sound: removed the extra high-frequency boost (it made the step sound less like a footstep). The clip now keeps the low, dull thump of the original, with everything above about 3.5 kHz cut, and stays noise-reduced with silence around the step.

### v5.30.3
- Footstep sound made as clear as possible: rebuilt from the original at full 48 kHz quality (it was 22 kHz before), stored lossless instead of as a compressed mp3, finer noise reduction, crisper high end, and silence before and after the step so no background hiss is left.

### v5.30.2
- Footstep sound is clearer (gentler noise reduction so it sounds less muffled and watery, plus a small lift in the mid and high frequencies) and about 40% quieter.

### v5.30.1
- The footstep sound now starts at 0.2 seconds into the original clip (the cleaned-up version), instead of right at the step, and keeps the rest of the clip.

### v5.30.0
- First sound: footsteps. A cleaned-up version of the supplied clip (background noise reduced, trimmed to just the step) plays as you walk, once per step, with a little random pitch variation. No sound while flying, swimming, riding a minecart or in a menu.
- New "Sound (footsteps)" checkbox in Settings to turn it off.

### v5.29.1
- Every hostile mob (zombies, skeletons, creepers and spiders) now dies at dawn, even when standing in the shade, a cave or under a roof. Before, only zombies burned, and only when they could see the sky.

### v5.29.0
- Friends now use your account username instead of the ABCD-1234 player ID. When you are signed in, your username is your friend ID: share it, and add friends by typing theirs. (Signed-out players still have the old ID.)
- Your friends list is saved to your account and synced between devices, including requests and removals, so you don't have to re-friend on each device.
- Note: changing your username changes your friend ID, so friends will need to add your new name.

### v5.28.1
- The first-person arm now runs off the bottom of the screen, so you never see where it ends (the sleeve was cut off in mid-air before, which made the hand look like a floating block).

### v5.28.0
- Day length is now fixed for every world and can no longer be set (the Day Length sliders are gone). One full day is 18 minutes: 8 minutes of day, 1 minute of dusk, 8 minutes of night, 1 minute of dawn.

### v5.27.0
- Lighting overhaul. Areas under a roof, overhang or cave mouth now fade smoothly from daylight at the opening to dark deeper in, instead of an abrupt pitch-black edge.
- Lava, flowing lava and nether portals now give off light, so lava pools and portals light up the area around them.

### v5.26.5
- The first-person arm (shown when your hand is empty) is shorter: a shorter hand and a short sleeve instead of a long forearm.

### v5.26.4
- Fixed other players' name tags drifting away from their heads. When the render scale was below 100% the tags were placed using the smaller render size instead of the real screen size, so they slid toward the top-left corner the further the player was from the middle of your screen.

### v5.26.3
- The bare hand and blocks (also torches, food and other non-tool items) swing right to left again, exactly like v5.26.0. Axes, swords and pickaxes keep their own swings.

### v5.26.2
- Fixed joining a friend's cloud world showing a black screen (only water visible) and a NaN clock. Joined cloud worlds were missing the world's start time, so the time of day could not be worked out. The clock now takes the start time from the world and falls back safely.

### v5.26.1
- Each item has its own swing again: axes swing right to left with the blade end tipping outward, swords are half slash and half thrust, and pickaxes, blocks and everything else chop forward. The axe swing no longer overrides the others.

### v5.26.0
- Stone tools: Stone Sword (2 stone + stick), Stone Pickaxe (3 stone + 2 sticks) and Stone Axe (3 stone + 2 sticks). Stone tools sit between wooden and copper/iron: the pickaxe mines iron ore a bit faster than wood. They show up in the Recipe Book once you have stone and sticks.

### v5.25.0
- Recipe Book (press R, or the Recipe Book button in the inventory). In survival a recipe appears in the book once you have collected every material type it needs, with a toast when new recipes unlock. Found recipes are saved with the world. Creative mode shows every recipe.

### v5.24.17
- Axes swing with the blade end tipping outward (away from you) as they sweep right to left, and they stay at mid-screen height.

### v5.24.16
- Axe blade is back on the left of the handle and held axes face you head-on, so the blade is in front pointing left.

### v5.24.15
- Swing goes right to left: a short wind-up to the right, a slash across the screen to the left, then back to rest. Swords add a little forward thrust.

### v5.24.14
- Axe blade moved to the other side of the handle (right/down side), and held axes are turned less so the blade stays visible.

### v5.24.13
- Redrew all axes (wooden, iron, gold, diamond, copper, obsidian, netherite) with a real blade on the handle, so they no longer look like a spoon or a stick.

### v5.24.12
- Swords swing half slash, half thrust: a short diagonal sweep plus a push forward.

### v5.24.11
- Swing is a 100 degree forward chop away from you, pivoting at the grip.

### v5.24.10 / v5.24.9
- Swing pivots around the grip and stays on screen; no more forward push for tools.

### v5.24.8 - v5.24.4
- Held tools are turned 100 degrees left/right and face forward; the hand uses a narrower lens so items are not stretched; items sit at the lower-right where the arm starts.

### v5.24.0 - v5.24.3
- You can see what you are holding (first person, third person, and on other players in hosted multiplayer). The arm only shows when your hand is empty.

### v5.23.0
- Mods page: paste JSON mods; saved to your account when signed in, otherwise to the device.

### v5.22.x
- Tic-Tac-Toe board is a table. Deleted worlds no longer reappear after logging back in.

### v5.21.x - v5.20.0
- Tic-Tac-Toe mini-game (random X/O, turns, winner, play a friend or the computer).

### v5.19.0 - v5.17.0
- Mod system with commands (events and actions); Redstone+ built into the base game.

### v5.16.0 - v5.14.3
- Nether portals of any size (2x3 and up), minecart fixes, walking and seated animations, redstone range fix, buckets scoop flowing fluid.
