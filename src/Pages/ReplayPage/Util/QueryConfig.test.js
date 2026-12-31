import vm from 'vm';
import { getFields, getQuery } from './QueryConfig.ts';

const STEAM_ID = '76561198000000001';
const originalTimeZone = process.env.TZ;

// Jest gives tests a copy of process.env, and only the real one changes the time zone
const setTimeZone = (timeZone) => {
    vm.runInThisContext(timeZone === undefined
        ? 'delete process.env.TZ'
        : `process.env.TZ = ${JSON.stringify(timeZone)}`);
}

afterEach(() => setTimeZone(originalTimeZone));

// What's sent to the API when a link is opened
const search = (fields) => getQuery(getFields(`?${new URLSearchParams({page: 'replays', ...fields})}`));

test('sends names and Steam IDs as different parameters, without the empty fields', () => {
    expect(search({p1: 'Some Player', p2: ` ${STEAM_ID} `, p2Character: 'KY', source: 'twitch'})).toEqual({
        routeKey: 'Search',
        p1Name: 'Some Player',
        p2SteamID: STEAM_ID,
        p2Character: 'KY',
        Table: 'spectator-replays'
    });
});

test('swaps the players and their characters when only player 2 is identified', () => {
    expect(search({p1Character: 'SO', p2: 'Some Player', p2Character: 'KY'})).toEqual({
        routeKey: 'Search',
        p1Name: 'Some Player',
        p1Character: 'KY',
        p2Character: 'SO'
    });
});

test('a character for both players is enough to search', () => {
    expect(search({p1Character: 'SO', p2Character: 'KY'})).toEqual({
        routeKey: 'Search',
        p1Character: 'SO',
        p2Character: 'KY'
    });
});

test.each([
    ['nothing', {}],
    ['one character', {p1Character: 'SO'}],
    ['only spaces for a name', {p1: '  ', p2Character: 'KY'}],
    ['only dates and a source', {from: '2024-01-01', to: '2024-01-31', source: 'uploads'}]
])('%s is too little to search for', (_, fields) => {
    expect(search(fields)).toBeNull();
});

test('ignores invalid values in a link', () => {
    expect(search({
        p1: 'Some Player',
        p1Character: 'XX',
        p2Character: 'Sol',
        from: '2024-02-30',
        to: 'yesterday',
        source: 'youtube',
        unknown: 'value'
    })).toEqual({routeKey: 'Search', p1Name: 'Some Player'});
});

test.each([
    ['UTC', 'UTC', '2024-01-15', '2024-01-15T00:00:00.000Z', '2024-01-15T23:59:59.999Z'],
    ['ahead of UTC', 'Asia/Tokyo', '2024-01-15', '2024-01-14T15:00:00.000Z', '2024-01-15T14:59:59.999Z'],
    ['behind UTC', 'America/New_York', '2024-01-15', '2024-01-15T05:00:00.000Z', '2024-01-16T04:59:59.999Z'],
    ['a day of 23 hours', 'America/New_York', '2024-03-10', '2024-03-10T05:00:00.000Z', '2024-03-11T03:59:59.999Z'],
    ['a day of 25 hours', 'America/New_York', '2024-11-03', '2024-11-03T04:00:00.000Z', '2024-11-04T04:59:59.999Z'],
    ['a day that starts at 1:00', 'Africa/Cairo', '2024-04-26', '2024-04-25T22:00:00.000Z', '2024-04-26T20:59:59.999Z'],
    ['the day before one that starts at 1:00', 'Africa/Cairo', '2024-04-25', '2024-04-24T22:00:00.000Z', '2024-04-25T21:59:59.999Z']
])('searches a whole local day: %s', (_, timeZone, day, From, Date) => {
    setTimeZone(timeZone);
    expect(search({p1: 'Some Player', from: day, to: day})).toMatchObject({From, Date});
});
