import { CharacterList } from './CharacterList.ts';

// The fields of the search form, by the names they have in the URL. '' is a field that isn't used.
// Don't add one called player, since that opens a profile.
export const EmptyFields = {
    p1: '',
    p1Character: '',
    p2: '',
    p2Character: '',
    from: '',
    to: '',
    source: ''
};

export const Sources = [
    {
        value: 'uploads',
        label: 'Uploads',
        table: 'prod-replays'
    },
    {
        value: 'twitch',
        label: 'Twitch',
        table: 'spectator-replays'
    }
];

export const MISSING_FIELDS = 'Enter a name or Steam ID for at least one player, or choose a character for both.';

const isDate = (value) => {
    const date = new Date(value);
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const isOption = (options) => (value) => options.some(option => option.value === value);

const Validators = {
    p1Character: isOption(CharacterList),
    p2Character: isOption(CharacterList),
    from: isDate,
    to: isDate,
    source: isOption(Sources)
};

// Links can be edited by hand, so values that the form can't show are left out
export const getFields = (search) => {
    const params = new URLSearchParams(search);
    const fields = {...EmptyFields};
    Object.keys(fields).forEach(name => {
        const value = params.get(name) || '';
        const isValid = Validators[name];
        fields[name] = !isValid || isValid(value) ? value : '';
    });
    return fields;
}

// The name isn't trimmed, because names can start or end with a space
const getPlayer = (player, character) => {
    const isSteamID = /^7656119\d{10}$/.test(player.trim());
    return {
        SteamID: isSteamID ? player.trim() : '',
        Name: !isSteamID && player.trim() ? player : '',
        Character: character
    };
}

const isIdentified = (player) => Boolean(player.SteamID || player.Name);

// The API uses UTC, while the form has days in the visitor's time zone, like the match table.
// These return the first and last moment of such a day.
const getDayStart = (day) => day && new Date(`${day}T00:00`).toISOString();

const getDayEnd = (day) => {
    if (!day) {
        return '';
    }
    // Not every day is 24 hours long or starts at midnight, so go by the start of the next one
    const date = new Date(`${day}T00:00`);
    date.setHours(24, 0, 0, 0);
    return new Date(date.getTime() - 1).toISOString();
}

// Returns null when there is too little to search for
export const getQuery = (fields) => {
    let p1 = getPlayer(fields.p1, fields.p1Character);
    let p2 = getPlayer(fields.p2, fields.p2Character);

    // The API needs to know who p1 is. Queries match either way around, so the sides can be swapped.
    if (!isIdentified(p1) && isIdentified(p2)) {
        [p1, p2] = [p2, p1];
    }
    if (!isIdentified(p1) && !(p1.Character && p2.Character)) {
        return null;
    }

    const params = {
        p1SteamID: p1.SteamID,
        p1Name: p1.Name,
        p1Character: p1.Character,
        p2SteamID: p2.SteamID,
        p2Name: p2.Name,
        p2Character: p2.Character,
        From: getDayStart(fields.from),
        Date: getDayEnd(fields.to),
        Table: Sources.find(source => source.value === fields.source)?.table
    };
    return {
        routeKey: 'Search',
        ...Object.fromEntries(Object.entries(params).filter(([, value]) => value))
    };
}
