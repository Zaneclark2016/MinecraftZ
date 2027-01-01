# MinecraftZ mods

A mod is a JSON file. Paste it on the **Mods** page (main menu) to save it, then tick it on the **Create World** screen. The world keeps a copy of its mods, and everyone who joins gets them.

Mods are data, never JavaScript. A world's mods are sent to every player who joins, so a mod that could run code could take over their account. Instead, a mod lists **events**: a trigger, some conditions and a list of actions. One of those actions runs the game's own commands (`/summon`, `/fill`, `/say` and the rest), so mods can do almost anything a command block can.

This page covers the mod API as of **v7.9.0**. Older mods keep working unchanged.

- [The parts of a mod](#the-parts-of-a-mod)
- [Events](#events): triggers, conditions, actions
- [Commands mods can run](#commands-mods-can-run)
- [Placeholders and variables](#placeholders-and-variables)
- [Custom mobs](#custom-mobs)
- [Structures](#structures)
- [Who runs what in multiplayer](#who-runs-what-in-multiplayer)
- [Limits](#limits)
- [Example mod](#example-mod)

## The parts of a mod

```json
{
  "id": "my_mod",
  "name": "My Mod",
  "version": "1.0.0",
  "author": "You",
  "description": "What it does, in one line.",
  "textures": { },
  "blocks": [ ],
  "items": [ ],
  "recipes": [ ],
  "mobs": [ ],
  "structures": { },
  "events": [ ]
}
```

`id` is 2-24 lowercase letters, numbers or `_`, starting with a letter. A mod needs a `name` and at least one block, item, mob, structure or event. Everything else is optional.

| Part | What it is | Max |
|---|---|---|
| `textures` | 16x16 pictures: a `fill` colour with `noise` and a `border`, or `rows` of characters with a `palette` | 12 |
| `blocks` | `key`, `name`, `shape` (cube, table, plate, button), `texture`, `hardness`, optional `redstone` | 8 |
| `items` | `key`, `name`, `icon` (a texture key), optional `food` (1-20) | 8 |
| `recipes` | `out`, `n`, and `shaped` + `key` or `shapeless` | 16 |
| `mobs` | custom mob types (new in v7.9.0) | 6 |
| `structures` | buildings placed with `/structure` (new in v7.9.0) | 6 |
| `events` | trigger + conditions + actions | 24 |

Blocks, items and recipes work as before. In recipes and events, a game item is written as one of these short names: `dirt glass log planks stone sand torch stick iron_ingot gold_ingot diamond obsidian copper_ingot leather charcoal apple lever lamp redstone piston sticky_piston fishing_rod raw_cod cooked_cod raw_salmon cooked_salmon string boat ender_pearl book`. Your mod's own blocks and items are written by their `key`, and another mod's as `modid:key`. Inside `run` commands any item or block name the game knows works (like `iron sword` or `oak leaves`).

## Events

```json
{ "on": "use_item", "item": "healing_apple", "if": [{ "health_below": 20 }], "do": [{ "heal": 8 }, { "consume": 1 }] }
```

An event has `on` (the trigger), `if` (up to 4 conditions, all must be true) and `do` (1-8 actions).

### Triggers

| `on` | When | Extra fields | Runs in |
|---|---|---|---|
| `use_item` | you right-click holding the item | `item` | your game |
| `use_block` | you right-click the block | `block` | your game |
| `step` | you step onto the block | `block` | your game |
| `break` | the block is broken | `block` | your game |
| `place` | the block is placed | `block` | your game |
| `timer` | every `every` seconds (0.5-3600) | `every`, `host` | each player's game, or only the host's with `"host": true` |
| `tick` | 4 times a second | `host` | same as timer |
| `start` | 1.5 s after you enter the world | `host` | your game, or only the host's with `"host": true` |
| `chat` | you send a chat message, before it goes out | `text`, `match` | your game. `cancel` stops the message |
| `chat_heard` | anyone's chat message reaches the host | `text`, `match` | host only. `cancel` stops the host passing it on |
| `command` | someone types `/yourcommand` | `command`, `description` | the game of whoever typed it |
| `player_join` | a player joins | | host only |
| `player_leave` | a player leaves | | host only |
| `death` | you die | | your game |
| `respawn` | you respawn | | your game |
| `hurt` | you take damage | | your game (a `heal` here can save you) |
| `kill` | you kill a mob (or it dies within 8 s of your hit) | `mob` | your game |
| `mob_hurt` | you hit a mob | `mob` | your game |
| `mob_death` | a mob dies for any reason | `mob` | the game the mob is in |

- `text` (chat, chat_heard): only fire when the message contains this text, any case. Add `"match": "starts"` or `"match": "exact"` for a stricter match.
- `mob` (kill, mob_hurt, mob_death): only fire for this mob: `pig cow sheep chicken wolf zombie skeleton creeper spider golem`, or one of your mod's mobs by its key.
- `command`: 2-16 letters, numbers or `_`, and not a name the game already uses. Mod commands work for everyone, in any mode, with no need for Creative or world ownership. Add conditions like `{ "owner": true }` to limit them. They show up in `/help`, and command blocks and other mods can run them too.

### Conditions

| Condition | True when |
|---|---|
| `{ "health_below": 10 }` / `{ "health_above": 10 }` | your health (in half hearts) |
| `{ "hunger_below": 6 }` / `{ "hunger_above": 6 }` | your hunger (0-20) |
| `{ "level_below": 5 }` / `{ "level_above": 5 }` | your XP level |
| `{ "y_below": 10 }` / `{ "y_above": 40 }` | your height |
| `{ "holding": "diamond" }` | you hold this item |
| `{ "block_below": "stone" }` | the block under the event's spot |
| `{ "day": true }` / `{ "night": true }` | time of day |
| `{ "raining": true }` | it is raining where you are |
| `{ "mode": "survival" }` | the world's mode: survival, creative, hideandseek, parkour, buildbattle |
| `{ "dimension": "nether" }` | overworld, nether or end |
| `{ "biome": "desert" }` | plains, desert or nether |
| `{ "owner": true }` | you own this world (`false` for "not the owner") |
| `{ "host": true }` | this game is the host's (see [multiplayer](#who-runs-what-in-multiplayer)) |
| `{ "sneaking": true }` | you hold Shift |
| `{ "chance": 25 }` | a 25% roll |
| `{ "var": ["coins", ">=", 10] }` | a variable compared with `= != < > <= >=` |
| `{ "text_has": "please" }` | the chat message or command contains this text |

### Actions

| Action | Does |
|---|---|
| `{ "run": "/summon zombie 2" }` | runs game commands. A list of up to 12 lines also works: `{ "run": ["/say Hi", "/give apple"] }` (new in v7.9.0) |
| `{ "cancel": true }` | in `chat` or `chat_heard`, stops the message (new in v7.9.0) |
| `{ "heal": 4 }` / `{ "damage": 4 }` | changes your health |
| `{ "give": "diamond", "n": 2 }` | gives you items (Survival) |
| `{ "consume": 1 }` | uses up the held item |
| `{ "message": "Hello" }` | a small pop-up for you |
| `{ "set_block": "glass", "dx": 0, "dy": 1, "dz": 0 }` / `{ "break_block": true, "dy": -1 }` | changes a block near the event's spot (up to 3 away) |
| `{ "launch": 12 }` | throws you upward |
| `{ "effect": "speed", "seconds": 10 }` | speed, jump, slow or regen |
| `{ "play": "tic_tac_toe" }` | opens the Tic-Tac-Toe board |

## Commands mods can run

Mods run the same commands as chat and command blocks, with the same checks. `~` means "the event's spot": the block for block events, the mob for mob events, and the player for everything else. A command that doesn't work shows a short pop-up with the mod's name, at most every 5 seconds.

New in v7.9.0 (these also work in chat and command blocks):

| Command | Does |
|---|---|
| `/fill x1 y1 z1 x2 y2 z2 block [hollow\|outline\|keep\|replace block]` | fills a box, 4096 blocks at most |
| `/structure name [x y z]` | places one of the world's mod structures, corner at x y z |
| `/entity target [radius] action` | finds and changes entities, see below |
| `/kill target [radius]` | same as `/entity target radius kill` |
| `/summon mob [count] [x y z]` | now also `golem`, `villager`, mod mobs, `item <item> [count]`, `minecart`, `furnace_minecart`, `boat` |
| `/sayas name text` | a chat message from a made-up name, shown as `[name]`. Host or world owner only |
| `/toast text` | a small pop-up for you |
| `/title text \| smaller text` | a big title in the middle of your screen for 3.5 s. `/title clear` hides it |
| `/hud 1-5 text` | a line in the box on the right of your screen. It keeps updating, so `/hud 1 Coins: $coins` shows the current value. `/hud 2 clear` or `/hud clear` removes lines |
| `/xp add n`, `/xp levels n`, `/xp set n` | changes your XP (Survival) |
| `/hunger 0-20`, `/health n` | sets your hunger or health |
| `/maxhp hearts`, `/hp hearts` | sets your max health or your health now, in hearts (half hearts work, max 100) |
| `/effect speed\|jump\|slow\|regen seconds`, `/effect clear` | effects for up to 600 s |
| `/clear [item] [count]` | takes items out of your inventory |

`/entity` targets: a mob name, a mod mob key, `mobs`, `hostile`, `passive`, `neutral`, `villagers`, `items`, `carts`, `boats`, `all`. The radius is 16 unless you give one (128 at most). Actions:

- `count [variable]`: how many, saved into the variable if you name one
- `kill` (drops its loot and fires `mob_death`), `remove` (just gone, no loot)
- `damage n`, `heal n`, `hp n`, `speed n`, `burn seconds`
- `angry`, `calm` (neutral mobs like wolves and golems)
- `tp x y z`, `move dx dy dz`, `push vx vy vz`

Carts and boats take `count`, `kill`, `remove`, `tp` and `push`. Items take `count`, `remove`, `tp` and `move`.

Commands that were already there: `/say`, `/broadcast`, `/give`, `/tp x y z`, `/setblock`, `/time set` (host only), `/weather` (for you), `/heal`, `/if` and `/unless` with `/else` and `/end`, `/set`, `/add`, `/random`, `/show`, `/repeat`, `/after`, `/call`, `/stop`. The full list is in the Command Block manual in the game (Help).

New `/if` conditions: `mode`, `owner`, `host`, `dimension`, `biome`, `y`, `level`, `xp`, `hunger`, `players`, `chance`, and `mobs <target> <radius> <op> <n>`. For example `/if mobs zombie 20 < 5 /summon zombie`.

Mods can't use `/kick`, `/ban`, `/unban`, `/banlist` or `/tp <player>`, even through `/after` or `/call`.

## Placeholders and variables

`$name` is a variable. Variables are numbers or words, saved with the world, shared with command blocks, and kept in the game that runs the command. Unset variables read as 0.

`{name}` is a placeholder, filled in when the command runs:

| Placeholder | Value |
|---|---|
| `{x} {y} {z}` | the event's spot |
| `{px} {py} {pz}` | your position |
| `{me}` | your name |
| `{player}` / `{sender}` | the player the event is about: who joined, left, wrote or typed the command (you for your own events) |
| `{message}` | the chat message or the whole command |
| `{args}`, `{arg1}` … `{arg9}` | what came after a mod command |
| `{mob}` | the mob in a mob event |
| `{damage}` | the damage in hurt and mob_hurt |
| `{hp} {maxhp} {hunger} {level} {xp}` | your stats |
| `{biome} {height}` | biome and ground height at the event's spot |
| `{time}` (0-24000), `{day}`, `{dim}`, `{mode}`, `{online}`, `{rand}` (1-100) | the world |

## Custom mobs

```json
"mobs": [
  { "key": "giant_zombie", "name": "Giant Zombie", "base": "zombie",
    "hp": 40, "speed": 1.8, "damage": 7, "behavior": "hostile", "burns": false, "keep": false,
    "drops": [{ "item": "iron_ingot", "min": 1, "max": 3, "chance": 100 }] }
]
```

A mod mob looks and moves like its `base` (`pig cow sheep chicken wolf zombie skeleton creeper spider golem`) with your numbers. Leave a field out to keep the base's value.

- `hp` 1-200, `speed` 0.5-8, `damage` 1-20 per hit
- `behavior`: `hostile` (chases you), `neutral` (only when hit) or `passive`
- `burns`: `false` to survive daylight
- `keep`: `true` to save it with the world like a spawn-egg mob, so it doesn't vanish when you walk away
- `drops`: up to 4 items with `min`, `max` and `chance` (percent)

Spawn one with `/summon giant_zombie` (or `/summon my_mod:giant_zombie`), and use the key in `/entity` and in `kill`, `mob_hurt` and `mob_death` events. Mod mobs don't spawn by themselves; use a `timer` event with `/summon` for that.

## Structures

```json
"structures": {
  "pillar": {
    "palette": { "S": "stone", "G": "glass" },
    "layers": [ ["S"], ["S"], ["G"] ]
  }
}
```

`layers` go from the bottom up, up to 16 of them. Each layer is up to 16 rows (going +z) of up to 16 characters (going +x). Each character is a block from the `palette`, which can be any game block name, `air`, or one of your mod's blocks. `.` or a space leaves that spot as it is. Place it with `/structure pillar ~ ~ ~`.

## Who runs what in multiplayer

Every event runs in one player's game, and every change it makes goes through the same paths as normal play. That decides what a mod can do:

1. **Events about you run in your game.** Using, stepping, breaking, placing, your chat, your commands, dying, respawning, getting hurt, hitting and killing mobs, `start` and timers all run in the game of the player they happen to. So with two players, a `timer` runs once in each player's game. That's right for things like "heal everyone every minute".
2. **World events run only in the host's game.** `player_join`, `player_leave`, `chat_heard`, and any `timer`, `tick` or `start` with `"host": true`, run only in the game that has the say over the shared world: the host of a hosted world, the owner of a cloud world, or you in a solo world. That's the same rule repeating command blocks already follow, so world-wide things happen once instead of once per player.
3. **The normal rules still apply.** Block changes (`/fill`, `/structure`, `/setblock`, `set_block`) are shared with everyone, just like building by hand, and are refused for cloud visitors and outside your plot in Build Battle. `/summon` of mobs and items and `/time set` only work in the host's game, as before. `/sayas` is host or owner only. Personal commands (`/give`, `/heal`, `/xp`, `/tp`, `/title`, `/hud`) only ever change the player whose game runs them. Mobs live in each player's own game, so `/entity` only touches the mobs in that game; minecarts and boats are shared, and `/entity` moves or removes them the same way pushing or breaking one does.

So a mod on a client can't do anything to other players that the client couldn't already do by hand: a client can't summon mobs, can't change the time, can't pose as another name, and can't change the world in a cloud world where they're a visitor.

Things to know:

- Mod commands typed by a client run in the client's game, so a mod command that summons mobs only works when the host types it. Use `{ "host": true }` in its conditions to show a nicer message: `{ "on": "command", "command": "boss", "if": [{ "host": false }], "do": [{ "run": "/toast Only the host can start the boss fight." }] }`.
- In cloud worlds, `chat_heard` still runs in the owner's game, but the message has already been delivered, so `cancel` can't stop it there. `player_join` and `player_leave` only see players who connect directly to the owner's game.
- Weather is per player (as with `/weather`), so set it from a per-player event to change it for everyone.
- Everyone needs the same game version. An older game skips a mod that uses v7.9.0 features, and that mod's blocks show as black.

## Limits

- 6 mods per world, 30 KB per pasted mod.
- Each event's actions share a budget of 120 actions a second, and events triggered by other events stop 3 deep.
- A run of commands can summon 30 mobs, `/setblock` 300 blocks and fill 16,384 blocks.
- `/repeat` up to 50 times, 500 steps a run. `/after` up to 30 waiting. 50 variables per world.

## Example mod

[`mods/adventure-kit.json`](mods/adventure-kit.json) is the **Adventure Kit**. It also comes with the game: tick it on the Create World screen. It shows a title when you join and a coin counter on screen, adds a Giant Zombie (`/giant`, host only) that drops iron and sometimes a diamond, `/camp` to build a small camp where you stand, coins for kills, a chat helper when you write "help", and a welcome message from `[Guide]` when someone joins your hosted world.

```json
{
  "id": "adventure_kit",
  "name": "Adventure Kit",
  "version": "1.0.0",
  "author": "MinecraftZ",
  "description": "Example of the v7.9.0 mod API: a Giant Zombie, /camp and /giant commands, a coin counter on screen, a welcome title and a chat helper.",
  "mobs": [
    {
      "key": "giant_zombie", "name": "Giant Zombie", "base": "zombie",
      "hp": 40, "speed": 1.8, "damage": 7, "burns": false,
      "drops": [
        { "item": "iron_ingot", "min": 1, "max": 3, "chance": 100 },
        { "item": "diamond", "min": 1, "max": 1, "chance": 25 }
      ]
    }
  ],
  "structures": {
    "camp": {
      "palette": { "P": "planks", "L": "log", "T": "torch", "C": "crafting table" },
      "layers": [
        ["PPPPP", "PPPPP", "PPPPP", "PPPPP", "PPPPP"],
        ["L...L", ".....", ".....", ".....", "LC..L"],
        ["L...L", ".....", ".....", ".....", "L...L"],
        ["PPPPP", "PPPPP", "PPPPP", "PPPPP", "PPPPP"],
        ["T...T", ".....", ".....", ".....", "T...T"]
      ]
    }
  },
  "events": [
    { "on": "start", "do": [{ "run": ["/title Adventure Kit | Type /camp or /giant", "/hud 1 Coins: $coins"] }] },
    { "on": "command", "command": "camp", "description": "Builds a small camp around you", "do": [{ "run": ["/structure camp ~-2 ~-1 ~-2", "/toast Camp built!"] }] },
    { "on": "command", "command": "giant", "description": "Summons a Giant Zombie (host only)", "do": [{ "run": "/summon giant_zombie" }] },
    { "on": "kill", "mob": "giant_zombie", "do": [{ "run": ["/add coins 10", "/say {me} beat a Giant Zombie!"] }] },
    { "on": "kill", "do": [{ "run": "/add coins 1" }] },
    { "on": "chat", "text": "help", "do": [{ "run": "/toast Adventure Kit: /camp builds a camp, /giant summons a boss." }] },
    { "on": "player_join", "do": [{ "run": "/sayas Guide Welcome, {player}! Type /camp to build a camp." }] }
  ]
}
```
