import { render, screen } from '@testing-library/react';
import axios from 'axios';
import { HIDDEN_OTHER_NAMES } from '../../Util/getOtherNames.ts';
import { ProfilePage } from './ProfilePage.tsx';

// Nothing in these tests reaches the real service
jest.mock('axios', () => ({ __esModule: true, default: jest.fn() }));

const openProfile = async (steamID) => {
    const responses = {
        Profile: {
            name: 'Current Name',
            names: ['Current Name', 'Old Name'],
            lastPlayed: '2024-01-15T12:00:00',
            wins: 1,
            total: 1,
            years: [{year: 2024, wins: 1, total: 1}],
            matchups: []
        },
        ProfileOpponents: {opponents: []},
        PlayerSID: {Items: [], nextCursor: null},
        Search: {
            Items: [{
                gameID: 'game',
                date: '2024-01-15T12:00:00',
                p1Name: 'Old Name',
                p1SteamID: steamID,
                p1Character: 1,
                p2Name: 'Other Player',
                p2SteamID: '76561198000000002',
                p2Character: 2,
                winner: 1
            }],
            nextCursor: null
        }
    };
    axios.mockImplementation(async (url, {params}) => ({data: responses[params.routeKey]}));

    render(<ProfilePage steamID={steamID} year='' character={null} opponent={null} versus={null} />);
    expect(await screen.findByRole('heading', {name: 'Current Name'})).toBeInTheDocument();
    // The matches always show the name used at the time
    expect(await screen.findByRole('cell', {name: 'Old Name'})).toBeInTheDocument();
}

test("lists a player's other names", async () => {
    await openProfile('76561198000000001');
    expect(screen.getByText('Other names: Old Name')).toBeInTheDocument();
});

test('hides the other names of players who asked for it, but not their matches', async () => {
    await openProfile(HIDDEN_OTHER_NAMES[0]);
    expect(screen.queryByText(/Other names/)).not.toBeInTheDocument();
});
