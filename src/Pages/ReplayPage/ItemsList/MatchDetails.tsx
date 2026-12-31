import { IconButton, TableCell, TableRow } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import React, { useState } from 'react';

// Including the one for the arrow
const COLUMN_COUNT = 8;

// Matches run at 60 frames per second
const formatDuration = (frames) => {
    const seconds = Math.round(frames / 60);
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

const getPing = (match) => {
    if (match.localMatch) {
        return 'None (local match)';
    }
    // Twitch copies don't have the ping, and return 0 instead
    if (!match.uploadID && !match.ping) {
        return 'Unknown (Twitch replay)';
    }
    return match.ping;
}

const MatchDetails = ({match, playerSteamID}) => {
    // In the same order as the row above, also on a profile
    const players = [
        {label: 'Player 1', name: match.p1Name, steamID: match.p1SteamID, rounds: match.p1RoundsWon, score: match.p1Score, rank: match.p1Rank},
        {label: 'Player 2', name: match.p2Name, steamID: match.p2SteamID, rounds: match.p2RoundsWon, score: match.p2Score, rank: match.p2Rank}
    ];

    return (
        <div className='match-details'>
            <table>
                <thead>
                    <tr>
                        <td />
                        <th scope='col'>Rounds won</th>
                        <th scope='col'>Score</th>
                        <th scope='col'>Rank</th>
                    </tr>
                </thead>
                <tbody>
                    {players.map(({label, name, steamID, rounds, score, rank}) => (
                        <tr key={label} className={steamID === playerSteamID ? 'is-profile-player' : undefined}>
                            <th scope='row'>
                                <div className='match-details-label'>
                                    {label}{steamID === playerSteamID && ' (this profile)'}
                                </div>
                                {name.trim() || steamID}
                            </th>
                            <td>{rounds}</td>
                            <td>{score}</td>
                            <td>{rank}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className='match-details-facts'>
                <div><span className='match-details-label'>Duration</span> {formatDuration(match.duration)}</div>
                <div><span className='match-details-label'>Ping</span> {getPing(match)}</div>
                <div><span className='match-details-label'>Game</span> {match.isAC ? 'Accent Core' : '+R'}</div>
            </div>
        </div>
    );
}

// A row of the match table, with an arrow that shows the rest of the match's details below it.
// children are the other cells of the row.
export const MatchRow = ({match, playerSteamID, children}: any) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <TableRow className={isOpen ? 'is-open' : undefined}>
                <TableCell align='center' className='match-details-toggle'>
                    <IconButton
                        size='small'
                        aria-label='Match details'
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                </TableCell>
                {children}
            </TableRow>
            {isOpen &&
                <TableRow>
                    <TableCell colSpan={COLUMN_COUNT}>
                        <MatchDetails match={match} playerSteamID={playerSteamID} />
                    </TableCell>
                </TableRow>
            }
        </>
    );
}
