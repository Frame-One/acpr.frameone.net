import { CharacterList } from '../src/Pages/ReplayPage/Util/CharacterList.ts';
import { getOtherNames } from '../src/Util/getOtherNames.ts';

// Cloudflare Pages runs this for the site's only page, "/". Discord and other apps don't run
// JavaScript when they preview a link, so a player's details are put in the page's meta tags here.

const API_URL = 'https://api.frameone.net/query-acpr';
const TIMEOUT = 2500;
const MAX_NAMES = 5;

// iMessage identifies itself as facebookexternalhit, and Bluesky as Cardyb
const PREVIEW_BOTS = /bot|facebookexternalhit|whatsapp|mastodon|cardyb/i;

const formatNumber = (number) => number.toLocaleString('en-US');

const formatRecord = ({wins, total}) => {
    if (total === 0) {
        return 'No matches';
    }
    return `${formatNumber(wins)} wins in ${formatNumber(total)} matches (${(wins / total * 100).toFixed(1)}%)`;
}

const formatNames = (names) => {
    const hidden = names.length - MAX_NAMES;
    return names.slice(0, MAX_NAMES).join(', ') + (hidden > 0 ? ` and ${hidden} more` : '');
}

const getMostPlayed = (matchups) => {
    const totals = {};
    matchups.forEach(({p1Character, total}) => {
        totals[p1Character] = (totals[p1Character] || 0) + total;
    });
    const [number] = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);
    return CharacterList[number - 1];
}

// Reads the same parameters as src/App.js. Returns null when there is no such player.
const getPreview = async (searchParams) => {
    const steamID = searchParams.get('player');
    const year = /^2\d{3}$/.test(searchParams.get('year')) ? searchParams.get('year') : '';
    const query = new URLSearchParams({routeKey: 'Profile', p1SteamID: steamID});
    if (year) {
        query.set('From', `${year}-01-01`);
        query.set('Date', `${year}-12-31`);
    }

    const response = await fetch(`${API_URL}?${query}`, {signal: AbortSignal.timeout(TIMEOUT)});
    if (!response.ok) {
        return null;
    }

    const profile = await response.json();
    if (!profile.name) {
        return null;
    }

    const name = profile.name.trim() || steamID;
    const period = year ? ` (${year})` : '';

    const p1 = CharacterList.findIndex(character => character.value === searchParams.get('character')) + 1;
    const p2 = CharacterList.findIndex(character => character.value === searchParams.get('opponent')) + 1;
    if (p1 && p2) {
        const matchup = profile.matchups.find(e => e.p1Character === p1 && e.p2Character === p2);
        return {
            title: `${name} - ${CharacterList[p1 - 1].label} vs ${CharacterList[p2 - 1].label}${period}`,
            description: formatRecord(matchup || {wins: 0, total: 0}),
            character: CharacterList[p1 - 1]
        };
    }

    const character = getMostPlayed(profile.matchups);
    const otherNames = getOtherNames(steamID, profile);
    return {
        title: name + period,
        description: [
            formatRecord(profile),
            character && `Most played: ${character.label}`,
            otherNames.length > 0 && `Also known as: ${formatNames(otherNames)}`
        ].filter(Boolean).join('\n'),
        character
    };
}

export const onRequestGet = async ({request, next}) => {
    const page = await next();
    const url = new URL(request.url);
    // Visitors get the page as it is, without waiting for the API
    if (!url.searchParams.get('player') || !PREVIEW_BOTS.test(request.headers.get('User-Agent'))) {
        return page;
    }

    let preview;
    try {
        preview = await getPreview(url.searchParams);
    } catch (error) {
        console.error(error);
    }
    if (!preview) {
        return page;
    }

    const {title, description, character} = preview;
    const setContent = (content) => ({element: (element) => { element.setAttribute('content', content); }});

    const rewritten = new HTMLRewriter()
        .on('title', {element: (element) => { element.setInnerContent(title); }})
        .on('meta[property="og:title"]', setContent(title))
        .on('meta[property="og:description"]', setContent(description))
        .on('meta[name="description"]', setContent(description))
        .on('head', {
            element: (element) => {
                if (character) {
                    element.append(`<meta property="og:image" content="${url.origin}/${character.imgUrl}" />`, {html: true});
                }
            }
        })
        .transform(page);

    // The ETag is that of the page without the preview
    const response = new Response(rewritten.body, rewritten);
    response.headers.delete('ETag');
    return response;
}

export { formatRecord, getMostPlayed };
