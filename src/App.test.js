import { render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

// Nothing in these tests reaches the real service
jest.mock('axios', () => ({ __esModule: true, default: jest.fn() }));

const STEAM_ID = '76561198000000001';

const replay = {
    gameID: 'game',
    date: '2024-01-15T12:00:00',
    p1Name: 'Latest Player',
    p1SteamID: STEAM_ID,
    p1Character: 1,
    p2Name: 'Other Player',
    p2SteamID: '76561198000000002',
    p2Character: 2,
    winner: 1
};

const responses = {
    Latest: {Items: [replay]},
    Profile: {years: []},
    // The matches on the profile
    Search: {Items: [], nextCursor: null}
};

const openApp = (url) => {
    window.history.replaceState(null, '', url);
    render(<App />);
}

beforeEach(() => {
    axios.mockImplementation(async (url, {params}) => ({data: responses[params.routeKey]}));
});

test('opens the player search by default', () => {
    openApp('/');
    expect(screen.getByRole('textbox', {name: 'Player Name'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Find player'})).toBeInTheDocument();
});

test('opens the replay search', async () => {
    openApp('/?page=replays');
    expect(screen.getByRole('group', {name: 'Player 1'})).toBeInTheDocument();
    expect(screen.getByRole('group', {name: 'Player 2'})).toBeInTheDocument();
    expect(await screen.findByText('Latest Player')).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Find player'})).not.toBeInTheDocument();
});

test('opens the upload page', () => {
    openApp('/?page=upload');
    expect(screen.getByRole('button', {name: 'Upload file'})).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Find player'})).not.toBeInTheDocument();
});

test("opens a player's profile", async () => {
    openApp(`/?player=${STEAM_ID}`);
    expect(await screen.findByText(`No online matches found for Steam ID ${STEAM_ID}.`)).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Find player'})).not.toBeInTheDocument();
});
