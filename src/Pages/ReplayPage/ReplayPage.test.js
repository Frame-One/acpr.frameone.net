import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import axios from 'axios';
import App from '../../App';

// Nothing in these tests reaches the real service
jest.mock('axios', () => ({ __esModule: true, default: jest.fn() }));

const STEAM_ID = '76561198000000001';

const replay = {
    gameID: 'game',
    date: '2024-01-15T12:00:00',
    p1Name: 'Winning Player',
    p1SteamID: STEAM_ID,
    p1Character: 1,
    p2Name: 'Losing Player',
    p2SteamID: '76561198000000002',
    p2Character: 2,
    winner: 1
};

const responses = {
    Latest: {Items: [{...replay, p1Name: 'Latest Player'}]},
    Profile: {years: []},
    Search: {Items: [replay], nextCursor: null}
};

// The page is opened inside the app, which is what passes it the URL and keeps it while a profile is open
const openPage = (search = '') => {
    window.history.replaceState(null, '', `/?page=replays${search}`);
    render(<App />);
}

// Every search sent to the API, except for the one that a profile does
const getSearches = () => axios.mock.calls
    .map(([, {params}]) => params)
    .filter(params => params.routeKey === 'Search' && !params.p1SteamID);

const player = (number) => within(screen.getByRole('group', {name: `Player ${number}`}));
const nameField = (number) => player(number).getByLabelText('Name or Steam ID');
const characterField = (number) => player(number).getByRole('button');
const click = (name) => fireEvent.click(screen.getByRole('button', {name}));

beforeEach(() => {
    axios.mockImplementation(async (url, {params}) => ({data: responses[params.routeKey]}));
});

test('opening a link fills in the form and runs the search', async () => {
    openPage('&p1=Winning+Player&p1Character=SO&p2Character=KY&from=2024-01-01&to=2024-01-31&source=twitch');

    expect(nameField(1)).toHaveValue('Winning Player');
    expect(characterField(1)).toHaveTextContent('Sol');
    expect(nameField(2)).toHaveValue('');
    expect(characterField(2)).toHaveTextContent('Ky');
    expect(screen.getByLabelText('From')).toHaveValue('2024-01-01');
    expect(screen.getByLabelText('To')).toHaveValue('2024-01-31');
    expect(screen.getByRole('button', {name: /source/i})).toHaveTextContent('Twitch');

    expect(await screen.findByText('Losing Player')).toBeInTheDocument();
    expect(getSearches()).toEqual([expect.objectContaining({
        p1Name: 'Winning Player',
        p1Character: 'SO',
        p2Character: 'KY',
        Table: 'spectator-replays'
    })]);
});

test('submitting runs the search and puts it in the URL', async () => {
    openPage();
    expect(await screen.findByText('Latest Player')).toBeInTheDocument();

    fireEvent.change(nameField(1), {target: {value: 'Winning Player'}});
    fireEvent.mouseDown(characterField(2));
    fireEvent.click(screen.getByRole('option', {name: 'Ky'}));
    expect(getSearches()).toHaveLength(0);
    click('Search');

    expect(await screen.findByText('Losing Player')).toBeInTheDocument();
    expect(screen.queryByText('Latest Player')).not.toBeInTheDocument();
    expect(getSearches()).toEqual([expect.objectContaining({p1Name: 'Winning Player', p2Character: 'KY'})]);
    expect(Object.fromEntries(new URLSearchParams(window.location.search)))
        .toEqual({page: 'replays', p1: 'Winning Player', p2Character: 'KY'});
});

test('asks for more when too few fields are filled in', async () => {
    openPage();
    expect(await screen.findByText('Latest Player')).toBeInTheDocument();

    click('Search');
    expect(screen.getByRole('alert')).toHaveTextContent(/enter a name or steam id/i);
    expect(getSearches()).toHaveLength(0);

    fireEvent.change(nameField(1), {target: {value: 'Winning Player'}});
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('Clear empties the form and returns to the latest replays', async () => {
    openPage('&p1=Winning+Player&p2Character=KY');
    expect(await screen.findByText('Losing Player')).toBeInTheDocument();

    click('Clear');
    expect(await screen.findByText('Latest Player')).toBeInTheDocument();
    expect(nameField(1)).toHaveValue('');
    expect(characterField(2)).toHaveTextContent('Any');
    expect(window.location.search).toBe('?page=replays');
});

test('going back from a profile shows the results without searching again', async () => {
    openPage('&p1=Winning+Player');
    fireEvent.click(await screen.findByRole('link', {name: 'Winning Player'}));
    expect(await screen.findByText(/no online matches found/i)).toBeVisible();
    expect(screen.getByText('Losing Player')).not.toBeVisible();

    window.history.back();
    await waitFor(() => expect(screen.getByText('Losing Player')).toBeVisible());
    expect(screen.queryByText(/no online matches found/i)).not.toBeInTheDocument();
    expect(nameField(1)).toHaveValue('Winning Player');
    expect(getSearches()).toHaveLength(1);
});
