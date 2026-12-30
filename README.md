# FAQs
#### What is this site?
This is a website that can access a large repository of Guilty Gear XX Accent Core +R replay files.

#### What replays?
Anyone is free to upload their own replays. To do this, use the Upload tab and submit a zip file of your .ggr replay files. In addition to this, any matches viewed on [twitch.tv/ggxxacpr](https://twitch.tv/ggxxacpr) are added to this database as well.

#### Why can't I find [this] replay?
The match is either viewed as invalid by the process that extracts the metadata from the file and discarded, or the search did not match. Replays from before December 2021 will need to be rewatched in full to generate valid metadata.

Matches that are incomplete, team matches, or spectated matches will not be processed.

In addtion, some names that use characters that are not able to be properly encoded/decoded in UTF-8 are replaced with "�". You can still search via steamID or by inserting that character where a non UTF-8 character is present. If you believe there is a mistake in the name encoding let me know [on Twitter](https://twitter.com/prspekt).

#### Why does it only show a fixed amount of matches?
To keep things fast and orderly, results are split into pages of up to 400 matches. Use the arrows above or below the results to see the rest.

#### That was very nice of you to make this.
Thank you, I thought it would be cool.

#### Why is it broken?
Something went wrong, I will fix it when I can, sorry. Feel free to let me know [on Twitter](https://twitter.com/prspekt).

#### Can I support you for doing this?
This actually is a very cost efficient website. If you're still inclinded to offer support a follow is fine.

#### Who are you?
[twitch.tv/prospekt](https://twitch.tv/prospekt)

[@prspekt on Twitter](https://twitter.com/prspekt)

[prospekt on YouTube](https://www.youtube.com/channel/UCCO_DP32pnyS5ZTJZISJGgA)

# Query Types
### All query types can use the date parameter. Results include both uploaded replays and matches seen on twitch.tv/ggxxacpr.

#### Player
returns all matches by a particular player using their steam name at the time of the match.

#### Player Character
returns all matches by a particular player playing a particular character using their steam name at the time of the match.

#### Matchup
returns all matches played by one character vs another character.

#### PlayerSteamID Character
returns all matches player by a particular player playing a particular character using their [steamID64 in decimal format](https://www.steamidfinder.com/) at the time of the match. This is useful for players that change their name frequently.

#### Player Character vs Character
returns all matches by a particular player playing a particular character against a particular character using their steam name at the time of the match.

#### PlayerSteamID Character vs Character
returns all matches by a particular player playing a particular character against a particular character using their [steamID64 in decimal format](https://www.steamidfinder.com/) at the time of the match. This is useful for players that change their name frequently.

#### Player vs Character
returns all matches by a particular player playing against a particular character using their steam name at the time of the match.

#### PlayerSteamID vs Character
returns all matches by a particular player playing against a particular character using their [steamID64 in decimal format](https://www.steamidfinder.com/) at the time of the match. This is useful for players that change their name frequently.

#### Player vs Player
returns all matches by a particular player playing against a particular player using their steam names at the time of the match.

#### Player Character vs Player Character
returns all matches by a particular player playing against a particular player using particular characters using their steam names at the time of the match.

#### PlayerSteamID Character vs PlayerSteamID Character
returns all matches by a particular player playing against a particular player using particular characters using their [steamID64 in decimal format](https://www.steamidfinder.com/) at the time of the match. This is useful for players that change their name frequently.

# Working with api.frameone.net directly
There are three endpoints available to interact with this service.

### api.frameone.net/upload-zip
A GET request generates an [S3 Presigned POST](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/modules/_aws_sdk_s3_presigned_post.html) that can be used to upload .zip files for bulk replay processing.

### api.frameone.net/upload-ggr
A GET request generates an [S3 Presigned POST](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/modules/_aws_sdk_s3_presigned_post.html) that can be used to upload an individual .ggr file for processing. Please do not use this unless you have a workflow that requires it.

## api.frameone.net/query-acpr
A GET request to this endpoint returns matches or player records as JSON, depending on the `routeKey`. All parameters are passed as strings in the query string.

### Parameters

routeKey: the query type, always required. See the tables below.

Table: which matches to search. `prod-replays` is replays uploaded by users, and `spectator-replays` is matches played on [twitch.tv/ggxxacpr](https://twitch.tv/ggxxacpr). Leave it out to search both.

Date: only return matches from this date and earlier. ISO8601 format, UTC. A date without a time includes that whole day.

From: only return matches from this date and later. Same format as Date.

limit: how many matches to return per page, from 1 to 400. The default is 400.

cursor: the `nextCursor` from the previous response, to get the next page. Keep the other parameters the same.

gameID: the name of a replay file, without the .ggr

p1Name, p2Name: the steam name of each player at the time of the match. Upper and lower case are treated the same.

p1SteamID, p2SteamID: the [steamID64 in decimal format](https://www.steamidfinder.com/) of each player

p1Character, p2Character: the character abbreviation of each player, in upper case. In order: SO, KY, MA, MI, AX, PO, CH, ED, BA, FA, TE, JA, AN, JO, VE, DI, SL, IN, ZA, BR, RO, AB, OS, KL, JU

p1 and p2 don't refer to the side a player was on. Every query also returns matches where the two were the other way around.

### Match queries
These return a list of matches, newest first. Except for Game and Latest, they all accept Table, Date, From, limit and cursor.

| routeKey | Parameters |
|---|---|
| Search | Any mix of the p1 and p2 parameters. Needs at least p1Name, p1SteamID, or both characters |
| Matchup | p1Character, p2Character |
| Player | p1Name |
| PlayerSID | p1SteamID |
| PlayerCharacter | p1Name, p1Character |
| PlayerSIDCharacter | p1SteamID, p1Character |
| PlayerCharacterVsCharacter | p1Name, p1Character, p2Character |
| PlayerSIDCharacterVsCharacter | p1SteamID, p1Character, p2Character |
| PlayerVsCharacter | p1Name, p2Character |
| PlayerSIDVsCharacter | p1SteamID, p2Character |
| PlayerVsPlayer | p1Name, p2Name |
| PlayerSIDVsPlayerSID | p1SteamID, p2SteamID |
| PlayerCharacterVsPlayerCharacter | p1Name, p1Character, p2Name, p2Character |
| PlayerSIDCharacterVsPlayerSIDCharacter | p1SteamID, p1Character, p2SteamID, p2Character |
| Latest | None. The newest matches by anyone. Accepts Table, limit and cursor |
| Game | gameID. Returns that one match by itself instead of a list, or a 404 if there isn't one |

The response has the matches in `Items`, how many are on this page in `Count`, and a `nextCursor`, which is `null` on the last page. Each match has:

| Field | Meaning |
|---|---|
| matchID | Identifies the match. Every copy of a match shares one, so a match is only listed once |
| gameID | The replay file to download |
| uploadID, twitchID | The uploaded and Twitch copies of the replay file, or `null` if there isn't one |
| spectated | `true` if gameID is the Twitch copy |
| date | When the match was played, in UTC |
| TZBias | Timezone offset of the recording, in seconds |
| duration | Length in frames |
| ping | Ping during the match. This is 0 if there is only a Twitch copy |
| winner | 1 or 2 for the winning player, 3 for a draw |
| extraOptions | `true` if extra options were changed or EX/SP/GG characters were used |
| localMatch | `true` for local matches, where player 2 has a steamID of 0 |
| isAC | `true` for Accent Core, `false` for +R |
| p1Name, p1SteamID, p1Character, p1Score, p1Rank, p1RoundsWon | Player 1. The same fields exist for p2 |

Characters in responses are numbers, counting from 1 in the order listed above. SO is 1 and JU is 25.

To download a replay, use `https://ggxxacpr-replays.frameone.net/<gameID>.ggr`, or `https://ggxxacpr-replays-twitch.frameone.net/<gameID>.ggr` if `spectated` is `true`.

### Player queries
These return players and their records instead of matches. They all accept Table, and leave out local matches. A draw counts towards `total` but not `wins`.

| routeKey | Parameters | Returns |
|---|---|---|
| FindPlayer | p1Name | Up to 25 `players` who have used a name starting with p1Name, most matches first. Each has a steamID, their current name, the matchedName, total matches and lastPlayed. A single letter only finds that exact name |
| Profile | p1SteamID. Optional: p2SteamID, Date, From | A player's `wins` and `total`, split by character in `matchups` and by year in `years`, along with every name they have used and lastPlayed. The optional parameters only affect wins, total and matchups |
| ProfileOpponents | p1SteamID. Optional: p1Character, p2Character, Date, From | A player's `wins` and `total`, split by opponent in `opponents`, most played first |

### Errors
A request with a missing or invalid parameter returns a 400, with the reason as a JSON string.

### Examples
https://api.frameone.net/query-acpr?routeKey=Matchup&p1Character=SO&p2Character=KY&Date=2022-05-10 returns matches between Sol and Ky from May 10th 2022 and back.

https://api.frameone.net/query-acpr?routeKey=Latest&Table=spectator-replays&limit=10 returns the 10 newest matches seen on twitch.tv/ggxxacpr.

https://api.frameone.net/query-acpr?routeKey=FindPlayer&p1Name=prospekt finds players by name. Use a steamID from the result with `routeKey=Profile` to get their record.
