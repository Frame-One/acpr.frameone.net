import { act, render, screen } from '@testing-library/react';
import axios from 'axios';
import { PlayerRank } from './PlayerRank.tsx';

// Nothing in these tests reaches the real service
jest.mock('axios', () => {
    const axios = jest.fn();
    axios.isCancel = () => false;
    return { __esModule: true, default: axios };
});

const online = {localMatch: false, p1SteamID: '1', p1Rank: 5, p2SteamID: '2', p2Rank: 0};
const local = {localMatch: true, p1SteamID: '1', p1Rank: 9, p2SteamID: '0', p2Rank: 9};
const page = (Items, nextCursor = null) => ({data: {Items, Count: Items.length, nextCursor}});

beforeEach(() => axios.mockReset());

test.each([
    ['player 1', '1', 'Rank 5'],
    ['player 2, with rank 0', '2', 'Rank 0']
])('shows the rank of %s', async (_, steamID, text) => {
    axios.mockResolvedValue(page([online, {...online, p1Rank: 3, p2Rank: 3}]));
    render(<PlayerRank steamID={steamID} />);
    expect(await screen.findByText(text, {exact: false})).toBeInTheDocument();
});

test('skips local matches, also when they fill the first page', async () => {
    axios.mockResolvedValueOnce(page([local, local], 'next'));
    axios.mockResolvedValueOnce(page([local, online]));
    render(<PlayerRank steamID='1' />);
    expect(await screen.findByText(/Rank 5/)).toBeInTheDocument();
    expect(axios.mock.calls.map(call => call[1].params.cursor)).toEqual([undefined, 'next']);
});

test.each([
    ['the request fails', () => axios.mockRejectedValue(new Error('Network Error'))],
    ['there are only local matches', () => axios.mockResolvedValue(page([local]))]
])('shows nothing when %s', async (_, mock) => {
    mock();
    const {container} = render(<PlayerRank steamID='1' />);
    // Let the request finish
    await act(async () => {});
    expect(axios).toHaveBeenCalledTimes(1);
    expect(container).toBeEmptyDOMElement();
});
