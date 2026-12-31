import { render, screen } from '@testing-library/react';
import axios from 'axios';
import { HIDDEN_OTHER_NAMES } from '../../Util/getOtherNames.ts';
import { PlayersPage } from './PlayersPage.tsx';

// Nothing in these tests reaches the real service
jest.mock('axios', () => ({ __esModule: true, default: jest.fn() }));

const findPlayer = async (steamID) => {
    axios.mockResolvedValue({
        data: {
            players: [{
                steamID,
                name: 'Current Name',
                matchedName: 'Old Name',
                total: 1,
                lastPlayed: '2024-01-15T12:00:00'
            }]
        }
    });

    render(<PlayersPage name='Old' />);
    expect(await screen.findByRole('link', {name: 'Current Name'})).toBeInTheDocument();
}

test('shows the other name that a search matched', async () => {
    await findPlayer('76561198000000001');
    expect(screen.getByText('Also played as Old Name')).toBeInTheDocument();
});

test('finds players who hide their other names, without showing the name', async () => {
    await findPlayer(HIDDEN_OTHER_NAMES[0]);
    expect(screen.queryByText(/Also played as/)).not.toBeInTheDocument();
});

test("doesn't show Steam IDs", async () => {
    await findPlayer('76561198000000001');
    expect(screen.queryByText(/76561198000000001/)).not.toBeInTheDocument();
});
