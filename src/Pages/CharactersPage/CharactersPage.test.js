import { fireEvent, render, screen, within } from '@testing-library/react';
import axios from 'axios';
import App from '../../App';

// Nothing in these tests reaches the real service
jest.mock('axios', () => ({ __esModule: true, default: jest.fn() }));

// Every character has 0 players, except for the ones in counts as {character: [played, mained]}
const makePeriod = (year, players, mainPlayers, counts) => ({
    year,
    players,
    mainPlayers,
    characters: Array.from({length: 25}, (_, i) => {
        const [played, mained] = counts[i + 1] || [0, 0];
        return {character: i + 1, played, mained};
    })
});

const usage = {
    updated: '2026-01-31T12:00:00',
    periods: [
        makePeriod(null, 2000, 400, {1: [1000, 40], 2: [500, 100]}),
        makePeriod(2025, 8, 2, {3: [6, 2]})
    ]
};

const openPage = (url) => {
    window.history.replaceState(null, '', url);
    render(<App />);
}

const getRows = () => screen.getAllByRole('row').slice(1).map(row => (
    within(row).getAllByRole('cell').map(cell => cell.textContent)
));

beforeEach(() => {
    axios.mockReset();
    axios.isCancel = () => false;
    axios.mockResolvedValue({data: usage});
});

test('shows all time, most played first', async () => {
    openPage('/?page=characters');
    await screen.findByRole('table');
    const rows = getRows();
    expect(rows).toHaveLength(25);
    expect(rows[0]).toEqual(['Sol', '50.0%1,000', '10.0%40']);
    expect(rows[1]).toEqual(['Ky', '25.0%500', '25.0%100']);
    expect(screen.getByText(/out of 2,000 players/)).toBeInTheDocument();
    expect(screen.getByText(/out of 400 players with at least 10 matches/)).toBeInTheDocument();
});

test('sorts by either number', async () => {
    openPage('/?page=characters');
    fireEvent.click(await screen.findByRole('button', {name: 'Mained by'}));
    expect(getRows()[0][0]).toBe('Ky');
    fireEvent.click(screen.getByRole('button', {name: 'Played by'}));
    expect(getRows()[0][0]).toBe('Sol');
});

test('keeps the year in the URL and switches without another request', async () => {
    openPage('/?page=characters');
    fireEvent.mouseDown(await screen.findByText('All time'));
    fireEvent.click(screen.getByRole('option', {name: '2025'}));
    expect(window.location.search).toBe('?page=characters&year=2025');
    expect(getRows()[0]).toEqual(['May', '75.0%6', '100.0%2']);
    expect(axios).toHaveBeenCalledTimes(1);
});

test('opens a year from the URL, even one without matches', async () => {
    openPage('/?page=characters&year=2015');
    expect(await screen.findByText('No matches in this period.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
});

test('shows an error and can try again', async () => {
    axios.mockRejectedValueOnce({response: {status: 400, data: 'Unsupported route: "CharacterUsage"'}});
    openPage('/?page=characters');
    expect(await screen.findByRole('alert')).toHaveTextContent('Unsupported route');
    fireEvent.click(screen.getByRole('button', {name: 'Retry'}));
    expect(await screen.findByRole('table')).toBeInTheDocument();
});
