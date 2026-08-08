# Bot Testing — Setup Guide

No Minecraft account is required to run this. Only a Discord bot token is mandatory; a Hypixel API key is optional and only needed for stats/requirements commands.

## Requirements

**Node.js**

- Git
- Node.js >= 20.18.3

**Docker**

- Git
- Docker >= 20 <br> _Older versions may also work, but have not been tested._

## Installation

### Node.js

    git clone https://github.com/CJWM-Dev/Bot-Testing.git
    cd Bot-Testing
    npm install

Copy `config.example.json` to a new file named `config.json` and fill it in — see [Configuration](#configuration) below. Both files must exist.

    node index.js

### Docker

    git clone https://github.com/CJWM-Dev/Bot-Testing.git
    cd Bot-Testing

Configure the volume directory in `/opt/` as `root`:

    mkdir -p /opt/docker/hypixel-discord-chat-bridge/data/

Move the following files into the directory:

    mv config.example.json /opt/docker/hypixel-discord-chat-bridge/config.json
    mv messages.json /opt/docker/hypixel-discord-chat-bridge/messages.json
    mv data/* /opt/docker/hypixel-discord-chat-bridge/data

Change ownership of the directory to the user you want to run the container as:

    chown -R 1000:1000 /opt/docker/hypixel-discord-chat-bridge/

Edit `config.json` in `/opt/docker/hypixel-discord-chat-bridge/` — see [Configuration](#configuration) below.

Build the image:

    docker build . -t hypixel-discord-chat-bridge:latest

Run the container:

    docker run -d \
        -v /opt/docker/hypixel-discord-chat-bridge/data:/usr/src/app/data \
        -v /opt/docker/hypixel-discord-chat-bridge/config.json:/usr/src/app/config.json \
        -v /opt/docker/hypixel-discord-chat-bridge/messages.json:/usr/src/app/messages.json \
        -v /etc/localtime:/etc/localtime:ro \
        --restart unless-stopped \
        --name hypixel-discord-chat-bridge \
        hypixel-discord-chat-bridge:latest

## Configuration

All settings live in `config.json`, based on the `config.example.json` template.

### minecraft.bot

| Field | Description |
|---|---|
| `prefix` | Command prefix for Minecraft-style commands. Default `!`. |
| `messageFormat` | Chat message format, e.g. `{username} » {message}`. Variables: `{username}`, `{message}`. |
| `messageRepeatBypassLength` | Length of the random string appended when Hypixel blocks a repeated message. |

### minecraft.fragBot

> Deprecated — Hypixel's August patch added native solo dungeon support.

| Field | Description |
|---|---|
| `enabled` | Enables the fragBot feature. Default `false`. |
| `whitelist` / `whitelisted` | Toggle and user list (username/UUID) for the whitelist. Guild members are included automatically. |
| `blacklist` / `blacklisted` | Toggle and user list (username/UUID) barred from using fragBot. |

### minecraft.API

| Field | Description |
|---|---|
| `hypixelAPIkey` | From the [Hypixel Developer Dashboard](https://developer.hypixel.net/dashboard/). Used for most stats commands. |
| `imgurAPIkey` | Create an app [here](https://api.imgur.com/oauth2/addclient) (Authorization type: "Anonymous usage without user authorization"), use the `Client ID`. Used for render commands like `!armor`, `!pet`, `!equipment`. |

### minecraft.guildRequirements

| Field | Description |
|---|---|
| `enabled` | Enables guild join requirements. Default `false`. |
| `autoAccept` | Auto-accept invites for users who meet requirements. Default `false`. |
| `requirements` | Object of thresholds: `bedwarsStars`, `bedwarsStarsWithFKDR`, `bedwarsFKDR`, `skywarsStars`, `skywarsStarsWithKDR`, `skywarsKDR`, `duelsWins`, `duelsWinsWithWLR`, `duelsWLR`, `skyblockLevel`. Default `0` (disabled) for each. |

### minecraft.skyblockEventsNotifications

Sends a guild chat message 5 minutes before, and at the start of, SkyBlock events.

| Field | Description |
|---|---|
| `enabled` | Enables the notifier. |
| `notifiers` | Per-event on/off toggle. Events: `BANK_INTEREST`, `DARK_AUCTION`, `ELECTION_BOOTH_OPENS`, `ELECTION_OVER`, `FALLEN_STAR_CULT`, `FEAR_MONGERER`, `JACOBS_CONTEST`, `JERRYS_WORKSHOP`, `NEW_YEAR_CELEBRATION`, `SEASON_OF_JERRY`, `SPOOKY_FESTIVAL`, `TRAVELING_ZOO`. All enabled by default. |
| `customTime` | Object mapping minutes-before to a list of events, e.g. `"10": ["JACOBS_CONTEST"]`. |

### minecraft.hypixelUpdates

| Field | Description |
|---|---|
| `enabled` | Master toggle for Hypixel news/status/version update messages. |
| `hypixelNews` | Announce new Hypixel news articles. |
| `statusUpdates` | Announce new/updated Hypixel status incidents. |
| `skyblockVersion` | Announce SkyBlock version changes. |

### minecraft.commands

| Field | Description |
|---|---|
| `normal` | Enables the bot's built-in `!` commands in guild chat. |
| `soopy` | Enables Soopy V2 command support (same prefix as the mod). |

### discord.bot

| Field | Description |
|---|---|
| `token` | Your Discord bot token — [create an app](https://discordapp.com/developers), add a bot user, and copy the token from the "Bot" page. |
| `serverID` | Your server's ID (enable Developer Mode under `Settings > App > Advanced`, then right-click the server and Copy ID). |

### discord.channels

| Field | Description |
|---|---|
| `guildChatChannel` | Channel ID for Guild Chat messages. |
| `officerChannel` | Channel ID for Officer Chat messages. |
| `loggingChannel` | Channel ID for guild logs (kicks, invites, mutes, etc). |
| `debugMode` / `debugChannel` | Toggle and channel ID for a debug channel — every Minecraft message is mirrored here, and anyone can send/execute commands from it. |
| `allowedBots` | Discord bot IDs allowed to send messages into guild chat without being filtered. |

### discord.commands

| Field | Description |
|---|---|
| `checkPerms` | If `true`, restricts moderator commands to users with `commandRole` or listed in `users`. |
| `commandRole` | Role ID allowed to run all built-in Discord commands (e.g. `/kick`, `/promote`). |
| `users` | User IDs allowed to run all built-in Discord commands, as an alternative to `commandRole`. |

### discord.other

| Field | Description |
|---|---|
| `messageMode` | `bot`, `webhook`, or `minecraft` — how Minecraft→Discord messages are displayed. Webhook mode needs the `Manage Webhooks` permission; all modes need `Send Messages` and `View Channel`. Webhooks are rate-limited to 30 requests/60s vs 5 messages/5s for bot/minecraft modes. |
| `messageFormat` | Discord-side format, default `{chatType} > {skin} {rank} {username} {guildRank}§f: {message}`. Variables: `{chatType}` (`Guild`/`Officer`), `{skin}`, `{rank}`, `{username}`, `{guildRank}`, `{message}`. |
| `filterMessages` | Filters profanity/links. Recommended `true` to avoid Hypixel bans. |
| `joinMessage` | Toggles join/leave notifications in Discord. |
| `autoLimbo` | Toggles whether the bot goes to Limbo or stays in public lobbies. |

### web

Optional WebSocket bridge for third-party apps.

| Field | Description |
|---|---|
| `enabled` | Enables the web server. Default `false`. |
| `port` | Listen port. Default `1439`. |
| `token` | Token required to authenticate with the server. |

Connect to the `/chat` endpoint for real-time messages, or `/uptime` to check server status. Example client:

```javascript
const WebSocket = require("ws");
const ws = new WebSocket("ws://localhost:1439/message");

ws.on("open", () => console.log("Connected"));
ws.on("close", () => console.log("Disconnected"));
ws.on("message", (data) => console.log(`Received: ${data}`));

new Promise((resolve) => {
  if (ws.readyState === ws.OPEN) resolve();
}).then(() => {
  ws.send(JSON.stringify({ type: "message", data: "/gc Example message", token: "WEBSOCKET_TOKEN" }));
});
```

### verification

| Field | Description |
|---|---|
| `enabled` | Master toggle for the verification system. |
| `verifiedRole` | Role granted on successful verification. |
| `guildMemberRole` | Role granted while the user is a guild member. |
| `autoUpdater` / `autoUpdaterInterval` | Toggle and interval (hours, default `24`) for auto re-syncing verified users. |
| `levelRoles` | Array of `{ "type": "...", "requirement": N, "roleId": "..." }` objects granting a role once a stat threshold is met. `type` accepts any variable listed below. |
| `name` | Nickname template applied on verification, default `{username}`. Supports the variables below. |
| `ranks` | Array of `{ "name": "HypixelRankName", "role": "roleId" }` syncing in-game rank to a Discord role. |

<details>
<summary><code>name</code> / <code>levelRoles</code> variables</summary>

| Category | Variables |
|---|---|
| General | `{level}`, `{karma}`, `{achievementPoints}`, `{rank}`, `{username}`, `{guildRank}` |
| BedWars | `{bedwarsStar}`, `{bedwarsTokens}`, `{bedwarsKills}`, `{bedwarsDeaths}`, `{bedwarsKDRatio}`, `{bedwarsFinalKills}`, `{bedwarsFinalDeathss}`, `{bedwarsFinalKDRatio}`, `{bedwarsWins}`, `{bedwarsLosses}`, `{bedwarsWLRatio}`, `{bedwarsBedsBroken}`, `{bedwarsBedsLost}`, `{bedwarsBedsBLRatio}`, `{bedwarsPlayedGames}` |
| SkyWars | `{skywarsLevel}`, `{skywarsCoins}`, `{skywarsTokens}`, `{skywarsSouls}`, `{skywarsOpals}`, `{skywarsKills}`, `{skywarsDeaths}`, `{skywarsKDRatio}`, `{skywarsWins}`, `{skywarsLosses}`, `{skywarsWLRatio}`, `{skywarsPlayedGames}` |
| Duels | `{duelsTitle}`, `{duelsKills}`, `{duelsDeaths}`, `{duelsKDRatio}`, `{duelsWins}`, `{duelsLosses}`, `{duelsWLRatio}`, `{duelsPlayedGames}` |
| SkyBlock General | `{skyblockBank}`, `{skyblockPurse}`, `{skyblockLevel}`, `{skyblockPurseFormatted}`, `{skyblockBankFormatted}` |
| SkyBlock Skills | `{skyblockSkillsAverageLevel}`, and per-skill `{skyblockSkills<Skill>Level}` / `{skyblockSkills<Skill>Xp}` / `{skyblockSkills<Skill>XpFormated}` for Farming, Mining, Combat, Foraging, Fishing, Enchanting, Alchemy, Carpentry, Runecrafting, Social, Taming |
| SkyBlock Slayer | Per-slayer (Zombie, Spider, Wolf, Enderman, Blaze, Vampire) `{skyblockSlayer<Type>Level}`, `{skyblockSlayer<Type>Xp}`, `{skyblockSlayer<Type>XpFormatted}` |
| SkyBlock Dungeons | `{skyblockDungeonsSecrets}`, `{skyblockDungeonsXp}`, `{skyblockDungeonsLevel}`, `{skyblockDungeonsClassAverageLevel}`, per-class (Healer, Mage, Berserk, Archer, Tank) `{skyblockDungeonsClass<Class>Level}` / `Xp` / `XpFormatted`, per-essence (Diamond, Dragon, Spider, Wither, Undead, Gold, Ice, Crimson) `{skyblockDungeonsEssence<Type>}` |
| Crimson Isle | `{skyblockCrimsonIsleReputationBarbarian}`, `{skyblockCrimsonIsleReputationMage}`, `{skyblockCrimsonIsleKuudra<Basic\|Hot\|Burning\|Fiery\|Infernal>}` |
| NetWorth | `{skyblockNetworth}`, `{skyblockNetworthFormatted}`, and per-category (Armor, Equipment, Wardrobe, Inventory, Enderchest, Accessories, PersonalVault, FishingBag, Storage, Museum, Sacks, Essence, Pets) `{skyblockNetwroth<Category>}` — each also has an `Unsoulbound` variant, e.g. `{skyblockNetworthUnsoulbound}`, `{skyblockNetwrothArmorUnsoulbound}` |
| Chocolate Factory | `{skyblockChocolateFactoryLevel}`, `{skyblockChocolateFactoryChocolateCurrent}`, `{skyblockChocolateFactoryChocolateSincePrestige}`, `{skyblockChocolateFactoryChocolateTotal}`, per-employee (Bro, Cousin, Sis, Father, Grandma) `{skyblockChocolateFactoryEmployee<Name>}` |
| Jacob | `{skyblockJacobMedals<Gold\|Silver\|Bronze>}`, `{skyblockJacobPerksLevelCap}`, `{skyblockJacobPerksDoubleDrops}`, per-crop (NetherWart, CocoBeans, Mushroom, Wheat, Potato, Pumpkin, Carrot, Cactus, Melon, SugarCane) `{skyblockJacobPersonalBest<Crop>}` and `...Formatted` |

</details>

### statsChannels

Voice/text channels that display live guild stats in their name.

| Field | Description |
|---|---|
| `enabled` | Enables the feature. Default `false`. |
| `autoUpdaterInterval` | Update interval in minutes. Default `5`. |
| `channels` | Array of `{ "id": "CHANNEL_ID", "name": "Guild Level: {guildLevel}" }` objects. |

<details>
<summary>Channel name variables</summary>

`{guildName}`, `{guildLeve}`, `{guildXP}`, `{guildWeeklyXP}`, `{guildMembers}`, `{discordMembers}`, `{discordChannels}`, `{discordRoles}`

</details>
