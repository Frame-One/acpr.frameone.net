import { formatRecord, getMostPlayed } from './index.js';

// Plain text answers for chat bots, at /chat?name=<name> or /chat?player=<Steam ID>.
// StreamElements posts the response as it is: $(customapi https://acpr.frameone.net/chat?name=$(queryescape ${1:}))
// It cuts messages off at 400 bytes, and shows only a status code for errors, so every answer is a 200.

const API_URL = 'https://api.frameone.net/query-acpr-v4';
const TIMEOUT = 5000;

const query = async (params) => {
    const response = await fetch(`${API_URL}?${new URLSearchParams(params)}`, {signal: AbortSignal.timeout(TIMEOUT)});
    if (!response.ok) {
        throw new Error(`${params.routeKey} returned ${response.status}`);
    }
    return response.json();
}

// Players come sorted by number of matches. A name that fits exactly beats one that only starts the same.
const findPlayer = async (name) => {
    const {players} = await query({routeKey: 'FindPlayer', p1Name: name});
    const isExact = (player) => player.matchedName.trim().toLowerCase() === name.toLowerCase();
    return (players.find(isExact) || players[0])?.steamID;
}

const getMessage = async (url) => {
    // Some chat apps add an invisible character when the same message is sent twice
    const name = (url.searchParams.get('name') || '').replace(/[\u{E0000}-\u{E007F}]/gu, '').trim();
    let steamID = url.searchParams.get('player');

    if (!steamID && !name) {
        return 'Add a player name to look up their ACPR record.';
    }
    if (!steamID) {
        steamID = await findPlayer(name);
    }

    const profile = steamID && await query({routeKey: 'Profile', p1SteamID: steamID});
    if (!profile?.name) {
        return 'No ACPR player found.';
    }

    // A message that starts with / or . could be taken as a chat command
    const playerName = profile.name.trim().replace(/^[/.\s]+/, '') || steamID;
    const mostPlayed = getMostPlayed(profile.matchups);
    return `${playerName}: ${formatRecord(profile)}, most played: ${mostPlayed.label}. ${url.origin}/?player=${steamID}`;
}

export const onRequestGet = async ({request}) => {
    let message;
    try {
        message = await getMessage(new URL(request.url));
    } catch (error) {
        console.error(error);
        message = 'Could not look up that player right now, please try again.';
    }

    return new Response(message, {headers: {'Content-Type': 'text/plain; charset=utf-8'}});
}
