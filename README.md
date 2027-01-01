# MinecraftZ

A Minecraft-style voxel game that runs in one HTML file (WebGL2). Open `index.html` in a browser to play or visit the Github Pages website in the about section.

Features: terrain, caves, beds, water and lava, redstone (dust, pressure plates, buttons, power blocks), pistons, minecarts and rails, boats and fishing, ender pearls, XP and enchanting, an inventory sorted into categories, nether portals, multiplayer and cloud worlds with accounts, a mod system (paste JSON mods on the Mods page; see [MODS.md](MODS.md) for the full mod API), and a built-in Tic-Tac-Toe table.

## Changelog

### v7.17.0
- **Write in books.** Hold a Book and right-click anywhere that isn't a bookshelf spot (or press E) to open it. Give it a title and write up to 20 pages of 250 characters, turning pages with the arrows (the right arrow adds a page at the end). Press Done and it becomes a **Written Book**, with a purple cover and its title shown when you hover over it. Right-click a Written Book to read it or keep writing. Cancel closes it without saving.
- The writing stays with the book wherever it goes: in your inventory, in chests, when you drop it, on a bookshelf, and when the world is saved. Written books sit on shelves with purple spines. Taking one off, or breaking the shelf, gives it back with its writing (in Creative too).
- Multiplayer and cloud worlds: everyone sees what's written, and edits are shared.
- Written Books stack one to a slot. A blank Book you write in while holding a stack splits one off.

### v7.16.0
- **Bookshelves hold books now.** Each Bookshelf has 6 spots, 3 on the top shelf and 3 on the bottom one. Hold a Book and right-click a spot to put the book there. Right-click a book with an empty hand (or while holding a Book) to take it back. The books show on every side of the shelf, in a few colors and heights.
- **New item: Book.** Craft it from 3 Wheat and 1 Leather (any grid). It's under Materials in the inventory, and mods can use it as `book`.
- Breaking a Bookshelf in Survival drops its books along with the shelf. In Creative, putting a book on doesn't use it up and taking one off doesn't give you one.
- Bookshelves now look empty until you fill them, including the ones already in your worlds. Every shelf still counts for an Enchanting Table, with books or without.
- Books on shelves are saved with the world and shared in multiplayer and cloud worlds. A piston won't push a shelf that has books on it.

### v7.15.1
- **Fix: /time set works in Creative and in cloud worlds.** In Creative it used to say the time is always noon, and in a cloud world the clock jumped straight back. Now Creative keeps the time you set (the clock still doesn't run there), and a cloud world's clock moves forward to it.
- Also new: `/time add <ticks>`, `/time query`, and short forms like `/time night`.

### v7.15.0
- **Leaves soak up water.** Place a leaf block in or next to water, or pour water next to leaves, and the leaves drink it: all the water joined to them up to 4 blocks away, 40 blocks at most each time, like a sponge that never fills up.
- Water also never flows into a spot right next to leaves, so leaves stay dry. Break the leaves and the water flows back in.
- Lava isn't affected. Leaves that were already touching water in older worlds keep it until something nearby changes.

### v7.14.1
- **Fix: ender pearls no longer fall through ground that hasn't loaded yet.** A pearl thrown toward an area that wasn't loaded or drawn yet used to fly through it and get lost. Now the game loads that ground as the pearl reaches it, so the pearl lands on it and you teleport there, and that area gets drawn too.

### v7.14.0
- **Ender pearls.** Throw one (right-click or E, or tap on a phone) and it flies in an arc; wherever it lands, you teleport there. It hits blocks and mobs, flies through water and lava, and if it lands somewhere you don't fit, you stay put.
- Stacks of 16, and one second between throws (the hotbar slot darkens while you wait). Doors, chests, beds and other blocks you click still open first.
- **Survival:** each throw uses a pearl and landing costs 2.5 hearts (Feather Falling lowers it). Craft 4 pearls from a diamond with obsidian above, below, left and right of it. In Creative they're in the Transport tab and are never used up.
- On phones a tap throws toward the spot you tapped, in PLACE or DELETE mode.
- In multiplayer other players see your pearl fly (players joined to your game; cloud worlds don't send it).
- They don't work in Waves, Arena, Build Battle, Hide & Seek or Parkour. Mods can use them as `ender_pearl`.

### v7.13.0
- **Burning things now show flames.** Anything on fire gets animated flames around it: monsters burning in the sun, mobs in lava, and mobs set on fire by Fire Aspect, Flame or `/entity ... burn`. The flames glow at night and go out when the fire stops (water puts them out too).
- **You burn too:** standing in lava, or still on fire after leaving it, shows flames on you in third person, and in first person flames flicker in the bottom corners of your screen.
- In multiplayer you see other players burning as well (players joined to your game; cloud-only players don't send it yet).

### v7.12.0
- **`/mode survival` is now real Survival, without the big things.** In a Creative world, after `/mode survival`: night comes again, monsters spawn in the dark and chase, hit and shoot you (zombies, skeletons, creepers, spiders, and angry wolves), wind can push you, beds work, and you can't fly. Lava, fire and drowning hurt you now that you can't fly through them.
- **Still off, like before:** the Ender Dragon fight (End monsters leave you alone too), losing hearts or your world when you die, XP, mob and block drops, trades and PvP. You keep all your Creative items and instant breaking, and dying never costs you anything.
- `/mode creative` turns it all off again: hearts and hunger go, it's always noon, monsters ignore you and you can fly.
- In multiplayer, if the host is in plain Creative, your own day and night still run for you.

### v7.11.0
- **`/maxhp <hearts>`** sets your max health, from half a heart up to 100 hearts (half hearts work, like `/maxhp 12.5`). Raising it adds the new hearts full; lowering it takes hearts off the top. Over 10 hearts they stack in rows of 10, like Minecraft. `/maxhp` on its own shows it, `/maxhp reset` goes back to 10. It's saved with the world.
- **`/hp <hearts>`** sets your health right now, up to your max (`/hp 3`, `/hp 7.5`, `/hp max`). `/hp` on its own shows it.
- Both work in chat (Creative, or as the world owner), in command blocks and in mods. In a Creative world the hearts show after `/mode survival`.
- On Normal, dying still costs max health in the same steps (10 → 4 → 2 → 1 hearts), now scaled from whatever your max is.
- **Iron golems are tougher:** 30 hearts (was 15), and hitting them or blowing them up with TNT no longer knocks them back. This includes the 10 golems in the End fight.

### v7.10.0
- **Survival health in Creative worlds.** In a Creative world, type `/mode survival` in chat (or `/mod survival` or `/gamemode survival`) to get hearts and the hunger bar. That is the only change: you keep all your Creative items, and flying, instant breaking, the full Creative inventory, no monsters and no Ender Dragon fight all stay as they were. You can now get hurt by falls, lava, fire, drowning, cactus, TNT, lightning and the void, you get hungry and can eat to fill the bar, and if you die you respawn with everything you had (no lost hearts, nothing erased, whatever the difficulty). Noclip still lets you pass through lava and water unhurt. `/mode creative` turns hearts and hunger off again. It's saved with the world, and it's only for you, not other players.
- **Survival worlds stay Survival.** In a world that was started in Survival, `/mode creative` is refused. Hide and Seek, Parkour, Build Battle, Waves and Arena can't switch either.

### v7.9.1
- **Fixed: on phones and tablets, tapping a minecart, furnace minecart or boat in DELETE mode now breaks it** (and drops it in Survival) instead of making you ride it. Tap in PLACE mode to ride or get in; press and hold a furnace minecart in PLACE mode to open its fuel menu. The on-screen hint now says this on touch screens.

### v7.9.0
- **Mods can do much more.** Mods are still plain JSON (never code), but their events can now run the game's own commands with `{ "run": "/summon zombie 2" }`, so a mod can do almost anything a command block can. The full guide is in [MODS.md](MODS.md).
- **New mod triggers:** chat (and cancel a message before it's sent), chat_heard (the host sees everyone's messages and can stop one being passed on), your own slash commands (`/camp`), player join and leave, death, respawn, getting hurt, killing a mob, hitting a mob, any mob dying, entering the world, and a 4-times-a-second tick.
- **New mod conditions:** game mode, world owner, host, dimension, biome, height, XP level, hunger, rain and variables.
- **Custom mobs:** a mod can add its own mob built on a game mob (like a 40-health Giant Zombie that doesn't burn), with its own health, speed, damage, behaviour and drops, and can keep it saved with the world.
- **Structures:** a mod can add buildings, placed with `/structure`.
- **New commands** (in chat, command blocks and mods): `/fill` (boxes up to 4096 blocks, hollow, outline, keep or replace), `/entity` and `/kill` (count, kill, remove, damage, heal, move, push, speed up or calm mobs, villagers, items, minecarts and boats nearby), `/sayas` (a message from a name like [Guide], host only), `/title`, `/hud` (live lines on the right of the screen, like "Coins: 12"), `/toast`, `/xp`, `/hunger`, `/health`, `/effect`, `/clear`. `/summon` now also does golems, villagers, mod mobs, items, minecarts and boats, at a position you choose. `/if` has new conditions too (mode, owner, host, biome, mobs nearby and more), and every command understands placeholders like `{player}`, `{x}` and `{biome}`.
- **Multiplayer stays fair:** an event runs in one player's game and goes through the normal rules, so a client's mod can't summon mobs, change the time, post under a fake name or build where they're a visitor. Join, leave and chat_heard events, and timers marked `"host": true`, run only in the host's (or cloud owner's) game so they happen once. Mods can't kick or ban anyone.
- **Example mod:** the new **Adventure Kit** on the Create World screen (also in `mods/adventure-kit.json`) shows a welcome title and a coin counter, adds `/camp` and a Giant Zombie boss (`/giant`), and greets players who join.
- Older mods work exactly as before.

### v7.8.3
- **Hearts work on iPhone and iPad.** Apple devices draw the heart symbol as a red emoji, which can't be recoloured, so the health bar always looked full even after you got hurt. The game now checks for this and draws the hearts as small pictures there, so empty and half hearts show properly. Hunger, armor and the XP bar were already pictures and were fine. Hearts on computers look the same as before.

### v7.8.2
- **Mouse and keyboard on iPad (and anywhere the mouse can't be captured).** Safari on iPad can't capture the mouse, so with touch controls off the game used to stop with "Mouse capture is blocked". Now it switches to free mouse look instead: the pointer is hidden and moving the mouse turns the camera, so it plays like normal mouse look. Hold the pointer at a screen edge to keep turning that way. Left-click breaks, right-click places, the scroll wheel and number keys pick hotbar slots, and the keyboard works as usual.
- Press **Esc** or **`** (the key left of 1, for iPad keyboards without Esc) to pause. The pointer comes back in the pause menu, the inventory, chat and every other screen, and closing the inventory or chat goes straight back to free mouse look.
- The same free mouse look is used when the game runs inside a preview frame that blocks mouse capture. Normal mouse capture on computers and touch controls are unchanged.

### v7.8.1
- **Enchanting in Creative.** Right-click an Enchanting Table in Creative (or Build Battle) to open it. It enchants the item in your selected hotbar slot: pick a tool, weapon, bow, fishing rod or piece of armor from the item list below the table, and all three offers are free, with no level needed and no XP used. A **New offers** button rolls three different offers, also free. Bookshelves still make the offers stronger.
- Enchanted items in the Creative hotbar keep their purple shimmer and blue name, work the same as in Survival, and stay enchanted when you save, load or play in a cloud world.
- Hide & Seek and Parkour still can't use tables (you can't use blocks there), and the Enchanting Table still doesn't work in Waves or the Arena. Survival enchanting is unchanged.

### v7.8.0
- **Inventory categories in every mode.** Items are now grouped into Building, Natural, Functional, Redstone, Transport, Tools, Combat (weapons and armor), Food, Materials and Spawn Eggs. Items from mods get their own Mods group.
- **Creative, Hide & Seek, Parkour and Build Battle:** the item list has a row of category tabs. "All" shows every item under a heading for each group, and a tab shows just that group. The search box now searches every item whatever tab you are on; picking a tab clears the search.
- **Survival, Waves and the Arena:** a row of tabs above your inventory (only for groups you are carrying) fades out everything not in that group, so it's easy to spot. Tap the tab again or "All" to go back. A **Sort** button sorts the top three rows by group and merges part-full stacks; your hotbar stays as you set it. Chests get a **Sort chest** button too. Crafting, the Crafting Table, armor slots, furnaces, minecarts and the Enchanting Table work as before.
- Phones: on narrow screens the tabs show only their icon (the open tab also shows its name), and the inventory grid shrinks to fit the screen.

### v7.7.0
- **XP and levels.** In Survival you now collect XP: killing mobs (5 for monsters, 1 to 3 for animals, 10 for an iron golem, 500 for the Ender Dragon), mining ores (copper and iron 1, gold and redstone 2, diamonds 5) and catching fish (1 to 6). Your level shows in green above your hearts. You lose your XP when you die and drop your items. There is no XP in Creative or the minigames.
- **Enchanting Table.** Craft one on a Crafting Table from a Bookshelf in the top middle, a Diamond on each side of the middle row with Obsidian between them, and 3 Obsidian along the bottom. Right-click it, put a tool, weapon, bow, fishing rod or piece of armor in the square and pick one of three offers. Each offer needs a level (shown in green) and takes 1, 2 or 3 levels. You only see the first enchantment of an offer; there may be more.
- Bookshelves placed 2 blocks away from the table (on its level or one block up) make the offers stronger, up to 15 bookshelves, when the bottom offer needs level 30.
- **Enchantments:**
  - Swords: Sharpness (more damage, also against players), Knockback, Fire Aspect (sets mobs on fire), Looting (more mob drops), Unbreaking.
  - Pickaxes: Efficiency (mine faster), Fortune (more ore drops, more flint and apples), Silk Touch (ores, grass, glass and gravel drop themselves; ore blocks now smelt into ingots), Unbreaking.
  - Axes: Efficiency, Sharpness, Unbreaking. Hoes: Unbreaking.
  - Bows: Power (more arrow damage), Punch (more knockback), Flame (fire arrows), Infinity (shooting doesn't use up your arrows, but you need one), Unbreaking.
  - Fishing rods: Lure (fish bite sooner), Luck of the Sea (more odds and ends and ingots), Unbreaking.
  - Armor: Protection (less damage from mobs, players, TNT, fire and falls), Fire Protection, Thorns (hurts mobs that hit you); Respiration on helmets (hold your breath longer) and Feather Falling on boots (much less fall damage).
- Enchanted items shimmer purple in your hotbar and inventory, and their names turn light blue. Hover over one to see its enchantments.
- Enchantments stay on the item in chests, when you drop or pick it up, in your saved world, in cloud world progress and in multiplayer.
- Not yet: there's no anvil, no enchanted books and no glint on the item in your hand in 3D. Fire Aspect and Knockback only work on mobs, not on other players. An older v7.6.0 game in the same multiplayer world sees an Enchanting Table as a Crafting Table.

### v7.6.0
- **Pistons now push players, mobs, villagers, minecarts and boats.** Anything standing where a piston's head or a pushed block moves gets shoved along with it, sideways, up or down.
- **Piston crushing.** If there is no room to shove someone (a wall, the ceiling or another block is in the way), they are pinned inside the block and squashed: 3 hearts right away, then half a heart every half second until the piston pulls back or they die. A full-health player dies in about 3.5 seconds, armor doesn't help, and the death screen says "You were squashed by a piston". Mobs and villagers drop their usual loot. Creative players get pushed but never hurt.
- In multiplayer each player's own game pushes and squashes them, so traps work on other players too.
- Multiplayer: when a player dies (from a piston or anything else), everyone now sees the items they dropped, and whoever picks an item up takes it for everyone. Before, dropped death items only showed up for the player who died.
- Not in cloud (Public/Private) worlds yet: there a piston only pushes and squashes the player and mobs in the game of whoever powered it, and death items still only show for the player who died.

### v7.5.0
- **Fishing.** Craft a **Fishing Rod** on a Crafting Table from 3 sticks in a slant (bottom left, middle, top right) and 2 string hanging down the right side from the top stick. Right-click (or tap, in either mode on a phone) to cast the bobber. When it dips and splashes, a fish is biting: right-click again within about a second to reel it in. Reel in too early and you get nothing.
- Catches are mostly **Raw Cod** and **Raw Salmon**, sometimes a stick, leather, string, seeds or an apple, and now and then a copper, iron or gold ingot. Fish bite a little faster in the rain. Cook cod and salmon in a furnace or a furnace minecart.
- **String** drops from spiders, and you can pull any wool apart into 4 string.
- The rod wears out after 64 uses: 1 for each catch, 2 if you reel it in from the ground.
- **Boats.** Craft a **Boat** from 5 planks in a U (planks on both sides of the top row, a full row underneath). Right-click water to put it down, then right-click it (or press E) to get in. W/S row where you look, A/D turn (on a phone, the joystick does both), C changes the camera and F gets you out, onto dry land if there is any next to you.
- Boats are faster than swimming, float on top of the water and bob back up if they sink. On land they only scrape along. A boat that drifts into lava burns up. Break a boat to pick it up again.
- You can fish from a boat.
- Boats save with your world and are shared in multiplayer the same way as minecarts. New achievements: Set Sail and Gone Fishing.

### v7.4.0
- **Pistons and Sticky Pistons.** Power one with redstone (a lever, redstone dust, a button, a pressure plate or a power block) and it pushes up to 12 blocks in a line. When the power stops it pulls back. A Sticky Piston also pulls the block in front of it back with it.
- A piston faces the way you look when you place it (up, down or any side), so it pushes away from you.
- Obsidian, chests, furnaces, crafting tables, command blocks, beds, portals and extended pistons can't be pushed. Torches, redstone dust, levers, doors, signs, crops and other thin blocks pop off when pushed (in Survival they drop as items). Water and lava in the way get replaced.
- Craft a **Piston** on a Crafting Table from 3 planks on top, cobblestone with an iron ingot in the middle row, and cobblestone with redstone dust in the bottom middle. Put clay on top of a piston to make a **Sticky Piston**. Both are in the Creative inventory too.
- Pistons save with your world and work in multiplayer and cloud worlds. Breaking either part of a piston drops the piston.

### v7.3.2
- Hide & Seek: seekers can no longer tag hiders through walls. The host checks this too.
- Hide & Seek: on a fixed map, everyone now starts a round at the map's spawn, not just the host.
- Saves are smaller: the dimension you are in is no longer saved twice, so big builds fit before "SAVE FAILED".
- PvP: hitting a player who stands in front of a villager now hits the player, not the villager.
- Phones: a tap with a spawn egg uses it in DELETE mode too, not only in PLACE mode.
- Spawn eggs don't work in Hide & Seek or Parkour anymore.

### v7.3.1
- Bow: your arrows no longer stop dead and drop after 20 blocks. Only skeleton arrows have that limit now.
- Spawn eggs no longer say "Too many mobs around" after you visit a few villages. Only mobs near the spot count.
- Mobs from spawn eggs now stay: they don't disappear when you walk away, they are saved with the world (in the Overworld and the Nether), and they stay after you die or visit the End.
- Iron golems from spawn eggs are friendly. They only fight back if you hit them, and they can be spawned on Peaceful.
- If a browser has WebGL2 turned off, the game now explains how to fix it instead of showing a pause screen that does nothing.

### v7.3.0
- **Spawn eggs** for pigs, cows, sheep, chickens, wolves, villagers, zombies, skeletons, creepers, spiders and iron golems. Take them from the Creative inventory (search "egg"), aim at the ground and right-click (or E, or tap on a phone).
- Monsters from eggs don't burn up in daylight. They can't be spawned on Peaceful.

### v7.2.0
- Villages now have four farms with water channels and wheat, carrots and potatoes. Ripe crops can be harvested, and you can replant them.

### v7.1.1
- Iron golems now always take 3 hearts per hit, even through armor.

### v7.1.0
- **Bow and arrows.** Hold right-click (or E) to draw and let go to shoot. On a phone, press and hold, drag to aim, lift to shoot. A full draw hits hardest.
- Craft a **Bow** from 3 sticks and 3 wool, and 4 **Arrows** from a flint over a stick. Both are in the Creative inventory, and skeletons now drop arrows.
- You can pick your arrows back up. The bow wears out in Survival.

### v7.0.0
- **The End.** Craft an **Eye of Ender** (4 obsidian, 4 gold ingots, 1 diamond on a Crafting Table, or take it from the Creative inventory) and use it to travel to a floating End Stone island. Use it again to go back where you were.
- A three-stage fight (Survival, not Peaceful): 50 mobs (10 zombies, 10 skeletons, 10 creepers, 20 spiders), then 10 iron golems, then the Ender Dragon.
- Hit the dragon when it swoops at you or lands in the middle. Beating it gives 16 diamonds, 4 netherite ingots and the "The End" achievement.
- Dying in the End sends you home with your items; your stage is saved.

### v6.4.2
- Fixed a crash on page load (since v6.4.0) when your last mode was Survival.

### v6.4.1
- The recipe book is on R again. H only starts and stops rounds in Hide & Seek, Parkour and Build Battle.
- Phones: the round panels and Start buttons in Build Battle and Parkour, and the Waves and Arena score panel, no longer cover the top buttons, info box, joystick or Jump.

### v6.4.0
- Survival has a hunger bar (10 drumsticks). It drains slowly, faster while walking and mining.
- Food now fills hunger. Hearts only grow back when you have at least 7 drumsticks.
- With no hunger left you lose health, but never below half a heart.
- Not used in Creative, Arena, Waves, Hide & Seek, Parkour or Build Battle.

### v6.3.1
- Phones: the joystick and Jump button no longer cover the hearts and hotbar, and the hotbar fits narrow screens.
- Eating now finishes in third-person and front view (it never did before).
- Phones: tapping while holding food eats it, even in DELETE mode.

### v6.3.0
- Character tab: new face options. Pick an expression (Neutral, Happy, Big grin, Sad, Angry, Surprised, Wink, Silly, Sleepy), eye shape, facial hair and extras (freckles, blush, glasses, sunglasses), with a face close-up preview.
- Your face shows in the game, and other players see it too.

### v6.2.2
- Helmets are now open at the front, so your character's face (and other players' faces) shows while wearing one.

### v6.2.1
- Eating and tilling with a hoe no longer sound like gunshots: eating is now a quiet munch and the hoe a low, soft dirt scrape.

### v6.2.0
- **Tools wear out.** Every sword, pickaxe, axe, hoe and Flint and Steel has a bar that goes from green (good) through yellow to red (nearly broken), and breaks when it runs out. Uses before breaking: wood 60, stone 132, gold 33, copper 190, iron 250, obsidian 900, diamond 1561, netherite 2031, Flint and Steel 64.
- Mining and hitting cost 1 use; the wrong kind of tool for the job (a sword on blocks, a pickaxe or axe as a weapon) costs 2. Wear stays with the tool in chests, drops and saves. Creative, Arena and Waves don't wear tools.
- Flint and Steel is no longer used up by lighting a Nether portal; it loses one use instead.

### v6.1.7
- Crops take three times as long to grow: about 8 minutes on wet farmland and 15 minutes on dry farmland.

### v6.1.6
- **H opens the recipe book**, both while playing and from the inventory, and closes it again. R does the same. In Hide & Seek, Parkour and Build Battle, H still starts and stops the round while playing.

### v6.1.5
- **Poison arrows.** 1 skeleton in 200 (0.5%) is a poison skeleton: it and its arrows have a green tint. A hit poisons you for 7 seconds, costing 1 health a second (poison never takes your last heart). Eating any food cures it right away, even at full health.

### v6.1.4
- Skeleton arrows now lose their speed after flying 20 blocks and drop straight down to the ground, so they can't hit anything farther away than that.

### v6.1.3
- The sun and moon are never in the sky at the same time: only the one above the horizon is drawn, and each fades in as it rises and out as it sets.

### v6.1.2
- `/tp <username>` teleports you to another player in the world. It is for supervisors and higher only (everyone else can still use `/tp <x> <y> <z>`). It is in the /help list.

### v6.1.1
- Fix: crops grew far too slowly (about an hour). They now ripen in roughly 3 minutes on wet farmland and 5-6 minutes on dry farmland. Crops only grow while you are within about 16 blocks (and 6 blocks up or down) of them.

### v6.1.0
- **Villagers can be killed.** Villagers have 10 hearts' worth of health (traders 20), flash red and get knocked back. In Survival they drop food (bread, carrots, potatoes) and sometimes iron; traders drop gold and sometimes a diamond. Killed villagers stay dead in that world on your device (village life is still local to each player). New achievement: Cold Hearted.
- **Chests in village houses.** Every village house now has a chest in its back corner with loot: food, seeds, sticks, torches, and sometimes iron, gold, a hoe or a rare diamond. The loot is the same for everyone and is rolled the first time the chest is opened or broken.

### v6.0.0 - Farming update
- **Farming.** Craft a hoe (wooden, stone, iron or diamond: two ingots/planks/cobblestone over two sticks) and right-click grass or dirt to till farmland. Farmland turns dark and wet when water is within 4 blocks, and crops grow about twice as fast on it.
- Plant **seeds**, **carrots** and **potatoes** on farmland. Each crop has 4 growth stages and ripens on its own over a few minutes (the world host/owner runs growth, so it works in multiplayer and cloud worlds).
- Harvest ripe wheat for wheat + seeds, and ripe carrots/potatoes for 1-3 each. Seeds, carrots and potatoes sometimes drop from breaking grass in Survival.
- New foods: **Bread** (3 wheat), **Carrot**, **Potato** and **Baked Potato** (smelt a potato in a furnace).
- 4 new Farming achievements: Green Thumb, Harvest Time, Baker, Tilling Time.
- Note: the mod block id pool is now 191-235 (ids 236-251 are used by farming).

### v5.84.2
- Fix: opening a cloud world on a site or device that has no copy of your inventory could save an empty inventory to your account and overwrite your real one. Empty inventories are no longer synced, an empty snapshot can never replace one with items (unless you died), and your own device's save is kept over an empty account snapshot.

### v5.84.1
- Fix: your inventory, health, armor and bed in a cloud (Public/Private) world now follow your account. Before, they were saved only in the browser for that one site, so opening the game on Railway, GitHub Pages or another device showed an empty inventory. Play a world once on this version, and it will carry over (newest save wins).
- Solo worlds still live only on the device and site where they were created.

### v5.84.0
- **Eating animation:** right-clicking food now raises it to your mouth and takes quick bites with crunch sounds for 1.3 seconds. You get the hearts and the food is used up when you finish; switching items or opening a menu cancels the meal.
- **Burning furnaces:** a furnace that is smelting now glows, with its fire face lit and flickering. Other players in a hosted world see it too.

### v5.83.0
- New **Achievements** tab on the home page: 43 achievements in 6 groups (getting started, survival, building, exploring, game modes, social), with a progress bar and unlock dates. A gold pop-up appears when you unlock one.
- Counts blocks broken/placed, mobs defeated, distance walked and play time. Unlocks are saved on the device and with your account (merged across devices).
- Account sync now keeps up to 50 cloud worlds in the list (was 60) to leave room for the extra entry under the server's 100-entry limit.
- Build Battle: the status panel is now tidy, one fact per line. While voting it shows the theme, whose build it is with a countdown, and a star rating (for example ★★★☆☆). Results list the top five with their average and vote counts. The Start/Finish button moved above the hotbar.

### v5.82.1
- Fix: a public world could vanish from the Join list when its host tab was in the background or the mouse was unlocked (for example while testing with a second account). The world now keeps pinging every 30 seconds regardless.

### v5.82.0
- New **Build Battle** game mode. Every player gets a 16x16 plot. The host starts a round (button or H): everyone gets a random theme and 3 minutes to build it in Creative, then each build is shown for 12 seconds and everyone rates it 1-5 with the number keys (you can't rate your own). The best average rating wins; the top five are listed.
- You can only build inside your own plot (the host also enforces this); plots are cleared at the start of each round. Solo play is free building.

### v5.81.1
- Fix: Parkour worlds (and their map choice) were turned into Creative when saved to or loaded from the cloud, which is where Public and Private worlds live.

### v5.81.0
- New **Parkour** game mode. Jump across floating platforms from the start pad to the yellow finish pad. The host picks one of 5 maps (Green Hills, Stone Pillars, Sky Ladder, Wool Rainbow, Nether Run) or "Random each race" when creating the world.
- The host starts a race with the Start race button or H: 5 second countdown, then the first player onto the finish pad wins. Solo play works as a time trial.
- Checkpoints every few platforms; falling sends you back to the last one. Flying and block editing are off.

### v5.80.0
- **World chat for staff.** New "World chat" tab in the Admin tab: pick an online world, read its chat, and (admins and the top admin) write in it. Admin lines appear in the world as a red **@admin: message** within about 8 seconds. Supervisors can only read; mods do not get the tab.
  - To make this possible, chat lines you send in online worlds (not solo worlds, not /commands) are sent to the server and kept for 24 hours (the latest 150 lines per world). Staff can read them.
- **@ is reserved for staff.** Player names and usernames can no longer contain @ (you get "@ is reserved for ranked users only."), and any @ in someone else's name is dropped in chat, so nobody can pretend to be @admin. Account usernames stay letters, numbers and underscores. Needs a worker redeploy.

### v5.79.1
- Ranks tab: each person now has a single "Change rank" dropdown (listing the ranks you can give, plus Remove rank) instead of one button per rank, and the dropdowns match the ones in the Create World menu.

### v5.79.0
- Ranks: the top admin can now give Admin, Supervisor or Mod directly, and admins can give Supervisor or Mod. Both can change or remove the rank of anyone below them. Supervisors can still only give Mod to someone with no rank. The Ranks tab has a rank picker and a button for each rank. (Needs a worker redeploy.)

### v5.78.1
- Ranks: only the top admin and admins can change or remove an existing rank. Supervisors can still give the Mod rank, but only to someone who has no rank yet. (Needs a worker redeploy.)

### v5.78.0
- **Staff ranks.** The Admin tab now has four ranks: **Top admin** (only player666thegoat), **Admin**, **Supervisor** and **Mod**.
  - Top admin can do everything, including banning accounts and banning or kicking people from any world.
  - Admin can do everything except ban accounts.
  - Supervisor can do the same as an admin, but can only kick or ban people from worlds they own.
  - Mod can only send private messages.
  - Ranks: you can only give the rank directly below yours (top admin gives Admin, admin gives Supervisor, supervisor gives Mod) and take ranks away from people below you. The account must already exist. Staff cannot kick or ban someone of their own rank or higher, and staff accounts cannot be banned until their rank is removed.
  - Anyone who was an admin in v5.77 becomes an Admin. Needs a worker redeploy.

### v5.77.1
- Admin tab: closing a tab now removes you from the Online list straight away, and a player who stops sending updates drops off after 1 minute instead of 2. Before, every tab you had just closed or reloaded was still counted as a player for up to 2 minutes, so one person could show up several times. (The server part needs a worker redeploy.)

### v5.77.0
- **The admin page is now an Admin tab inside the game.** It only appears on the home page tab bar when you are signed in to an admin account. The first admin is **player666thegoat**; only that account can add or remove other admins (Admins tab). The server checks your account on every admin call, so the tab cannot be unlocked from the browser. Everything the old page did (online players, accounts, world bans, messages, kick and ban) is in the tab. The separate admin page, the `#admin` address trick and the `/admin` route on Railway are gone.
- Server (needs a worker redeploy): admin calls now accept an admin account's login instead of the ADMIN_KEY. The ADMIN_KEY secret still works as an emergency fallback if you set one. Admins cannot be banned.

### v5.76.1
- The home page tabs were a light purple tint; they are now plain light gray (the selected tab stays gold).

### v5.76.0
- **Top tab bar on the home page** (replaces the sidebar): Worlds, Realms, Friends, Character, Mods, Account and Settings. Create World and Join a World are buttons at the top of the Worlds tab.
- **Favorite worlds.** Press the star next to a world's name to pin it to a Favorites group at the top of the list. Favorites are remembered on this device.

### v5.75.0
- **Home page sidebar.** The main menu now has a sidebar with the buttons grouped under Play (Create World, Join a World, Realms), Social (Friends, Account), Customize (Character, Mods) and Game (Settings). Your worlds list sits on the right. On narrow screens the sidebar becomes a row across the top.

### v5.74.0
- **Only the Arena and Hide & Seek realms are open to everyone.** Arena is no longer in the Create World mode list (it lives in Realms), so every world you create is Private, Public or Solo. Old Arena worlds saved on this device are hidden from the world list.

### v5.73.0
- **Sun, moon and stars in survival.** A square sun and moon cross the sky with the day (sunrise, noon, sunset), the moon goes through 8 phases, and stars appear at night. They fade in rain and storms, and are hidden in creative worlds, Brawl arenas and the Nether.

### v5.72.0
- Your Character look now shows in the game: on your own character (third person, lying in bed, in carts) and on your first-person arm, and other players see it too (room, hosted and cloud worlds). Hair styles are real hair on the model. Up to 12 different looks are shown at once.
- Fix: the pointer-lock error ("root document ... not valid for pointer lock") no longer goes uncaught; when mouse capture is blocked (for example inside a preview frame) the game says to open it in its own browser tab.
- Cloud worlds need the worker redeployed for other players' looks to show there.

### v5.71.0
- The game on Railway (https://minecraftz.up.railway.app) now passes cloud requests (accounts, cloud worlds, Realms, invite codes, admin) through its own address (/cloud/...), so a school filter that blocks workers.dev still lets them work. Added host.js (tiny Node server, no dependencies) with per-player rate limits. GitHub Pages is unchanged.

### v5.70.1
- The multiplayer relay now runs on Railway (wss://minecraftz-relay.up.railway.app) and is the default. The game is also hosted at https://minecraftz.up.railway.app.

### v5.70.0
- Your Character look is saved to your account and follows you to other devices (newest change wins). No worker redeploy needed.

### v5.69.0
- New Character page on the main menu: pick hair style, skin, hair, eye, shirt, pants and shoe colors (presets or any colour) with a live front and back preview. Saved on your device. Showing it on your in-game character is next.

### v5.68.0
- Admin page: new Messages tab (and a Message button on accounts and online players). The player sees the message the next time they are signed in; the admin can see when it was read, or cancel it. Needs the worker redeployed.

### v5.67.2
- Fix: flowing water and lava no longer pile up in layers on top of other water, which made streams grow, vanish and grow back again. Water now only spreads sideways while resting on a solid block.

### v5.67.1
- Fix: the command block editor's Test run could say "No command set" even though code was typed. It now always runs exactly what is in the editor.

### v5.67.0
- New command block commands: `/broadcast` (message from "Server"), `/repeat <n> /cmd` (with `#i` loop counter), `/random <name> <min> <max>` and `/call <x> <y> <z>` (run another command block's script).
- Manual updated.

### v5.66.0
- Command blocks get logic: `/if` and `/unless` (inline or as `/if ... /else ... /end` blocks, nestable), `/stop`.
- Conditions: block, holding, has, time, weather, health, near, var.
- Variables: `/set`, `/add`, `/show` and `$name` in any command, saved with the world.
- Timers: `/every <seconds>` repeats a powered block; `/after <seconds> /cmd` runs a command later.
- Manual updated with all of the above.

### v5.65.0
- `/kick`, `/ban`, `/unban` and `/banlist` now work in **cloud worlds** too. The world's server keeps the ban list: a banned player (by name or device) is refused when they join and removed if they are inside, within a few seconds. Only the world owner can use them. The worker needs to redeploy.

### v5.64.1
- Command blocks now take up to **100 lines** (5,000 characters) instead of 20. To keep a block from freezing the game, one run can summon at most 30 mobs and place at most 300 blocks. (Cloud worlds need the worker redeploy for the longer code.)

### v5.64.0
- Cloud world invites are short join codes again (like `ABCD-1234`) instead of the long `MCZ2.` ones. "Create / copy invite" copies the short code; friends type it under Worlds > Join with a code. Old MCZ2 codes still work. The worker needs to redeploy for this (new `/api/codes`).

### v5.63.0
- New admin commands for the **world owner**: `/kick <player> [reason]`, `/ban <player> [reason]`, `/unban <player>` and `/banlist`. A ban stops that player (by name and by device) from joining the world again. They work in worlds you host; cloud worlds are still handled from the admin page. They are also in the command block manual.

### v5.62.0
- The command block editor is now a small **code editor**: several lines (one command per line, run top to bottom), line numbers, # comments, Tab to indent and Ctrl+Enter to test run. A **Help** button on the top bar opens a manual of every command with examples.

### v5.61.0
- The Creative inventory now has a **search bar**: type part of an item's name (like "iron" or "boots") to filter the item list. Hover an item to see its name.

### v5.60.0
- **Command blocks**: a new block (Creative only, or world owner) that runs a command each time it gets redstone power. Right-click it to type the command; "Test run" tries it right away.
- **Chat commands**: type `/` in chat (works in single player too): `/time set`, `/weather`, `/give`, `/tp`, `/setblock`, `/summon`, `/say`, `/heal`, `/help`. They need creative mode or world ownership.

### v5.59.1
- Other players can now see the armor you wear (helmet, chestplate, leggings, boots and elytra), in direct multiplayer and in cloud worlds. The worker redeploys from main for the cloud part.

### v5.59.0
- New armor pieces: **leggings and boots** in all 8 materials (wooden, leather, copper, iron, gold, diamond, obsidian, netherite). Craft them like in Minecraft (7 and 4 of the material), wear them in two new armor slots, and they add protection. You can see them on your body in third person.

### v5.58.2
- In third person (and front view) you can now see the armor you are wearing: helmets and chestplates in each material, and the elytra on your back.

### v5.58.1
- Fixed: Realms (and the admin page) showed nobody playing when two tabs or accounts shared one browser. Each tab now counts as its own player, and tabs in the background keep checking in.

### v5.58.0
- New **Realms** page on the main menu: public worlds that belong to the game and are always open to everyone. It starts with the Arena and a Hide & Seek realm, and shows how many people are playing in each. Realms are shared rooms: they are not saved on your device and a realm's world only lasts while someone is in it.
- Server: new `/api/realms` for the player counts (worker redeploys from main).

### v5.57.2
- Waves shop prices (10% off) are now rounded to the nearest 5, e.g. 81 is now 80.

### v5.57.1
- Waves shop: every price is now 10% lower (heal, upgrades, swords and armor). The Arena shop is unchanged.

### v5.57.0
- Waves now mixes in the game's other mobs: bombers are creepers, archers are skeletons with bows, and spiders (from wave 2) climb and chase you, alongside the zombies, runners, brutes and bosses.

### v5.56.2
- Background music now only plays in Creative and Survival worlds (not Waves, Arena or Hide & Seek).

### v5.56.1
- The Brawl game mode is now called **Waves** (mode list, shop title, world list).

### v5.56.0
- New **Arena** mode (pick it when creating a world). Everyone who creates an Arena world meets in the same closed arena and can fight each other (PvP always on). Beat a player for 60 coins.
- When nobody else is there, training bots fight you instead (2 at a time, they get tougher as you beat more of them) and pay a few coins each.
- Press **B** (or the Shop button) for the Arena Shop: buy better swords and armor with your coins. You respawn with your gear after every defeat. Coins and gear are saved on the device.
- The admin page shows Arena players.

### v5.55.0
- Keep inventory option for Survival worlds: tick it when creating a world, or change it any time in World Settings (owner only). With it on, you keep your items when you die instead of dropping them. Hard mode and Death 4 of 4 still erase the world, as before.
- Server: the world settings endpoint accepts the new option (worker redeploys from main).

### v5.54.0
- Background music: a gentle piano and strings track plays on loop while you are in a world. New Music volume slider in Settings. More songs can be added later; they will play in order.

### v5.53.1
- Fix: opening the game file with `#admin` showed errors and a half-loaded game. The game now stops before it starts and the admin page loads in its own frame.

### v5.53.0
- The admin page can be opened from the single game file: add `#admin` to the end of its address (works for a downloaded file too). It loads the admin page from GitHub Pages.

### v5.52.1
- Fix: logging out now hides your account's cloud worlds (they are saved to the account first and come back when you log in). Solo worlds stay on the device.

### v5.52.0
- Signed out, you now get a random name (like Player4821) that is locked. Log in to use your account name. Logging out puts the random name back.

### v5.51.1
- Fix: signing in or creating a different account on the same device no longer copies the previous account's cloud worlds into it. Each account only shows its own cloud worlds; solo worlds stay on the device.

### v5.51.0
- Admin page: new Accounts section (ban, temporary ban, unban) and world moderation (see which world each player is in, kick them from it or ban them from that world, permanently or for a set time). Bans and kicks take effect within about 8 seconds.
- Banned accounts can't log in; a banned player is signed out and sent to the main menu with the reason.
- Server: new `/api/admin/lists` and `/api/admin/act` (redeploys from main).

### v5.50.0
- Admin page (`/admin/`): shows everyone online, whether they are in the main menu or in a world, and which world. Protected by an admin key.
- Server: new `/api/presence` and `/api/admin/online`. One-time setup: add a secret named `ADMIN_KEY` to the Cloudflare worker (Settings > Variables and Secrets). The admin page asks for it.

### v5.49.3
- Fix: if you create a cloud world and a friend is already hosting it when you rejoin, you are still treated as the owner (World Settings available, your rules are not overwritten by the host).

### v5.49.2
- First-person arm is now 3/4 as long as in v5.49.1.

### v5.49.1
- First-person arm is shorter.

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

Have Fun!