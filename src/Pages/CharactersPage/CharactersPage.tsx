import '../../App.css';
import { MenuItem, Select, SelectChangeEvent, Typography, useTheme } from '@mui/material';
import React from 'react';
import { charactersUrl, navigate } from '../../Util/Navigation.tsx';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { useApi } from '../../Util/useApi.ts';
import { CharacterName, getCharacter } from '../ProfilePage/MatchupTable.tsx';
import { formatWinRate as formatShare } from '../ProfilePage/Record.tsx';
import { SortableTable } from '../ProfilePage/SortableTable.tsx';

const ALL_TIME = 'all';

// highest is the longest bar in the column
const Share = ({count, players, highest}) => {
    const {palette} = useTheme();

    return (
        <div className='share'>
            <div className='share-bar'>
                <div style={{width: `${highest ? count / highest * 100 : 0}%`, backgroundColor: palette.primary.main}} />
            </div>
            <span className='share-percentage'>{formatShare(count, players)}</span>
            <span className='share-players'>{count.toLocaleString()}</span>
        </div>
    );
}

const UsageTable = ({period}) => {
    const {characters, players, mainPlayers} = period;

    const shareColumn = (id, label, total) => {
        const highest = Math.max(...characters.map(row => row[id]));
        return {
            id,
            label,
            isNumber: true,
            value: row => row[id],
            render: row => <Share count={row[id]} players={total} highest={highest} />
        };
    }

    const columns = [
        {
            id: 'character',
            label: 'Character',
            value: row => getCharacter(row.character).label,
            render: row => <CharacterName character={getCharacter(row.character)} />
        },
        shareColumn('played', 'Played by', players),
        shareColumn('mained', 'Mained by', mainPlayers)
    ];

    return (
        <SortableTable
            columns={columns}
            rows={characters}
            getKey={row => row.character}
            defaultSort='played'
        />
    );
}

// year is '' for all time
export const CharactersPage = ({year}) => {
    // Every year comes in one response
    const request = useApi({routeKey: 'CharacterUsage'});

    const renderUsage = () => {
        const {periods, updated} = request.data;
        const years = periods.filter(e => e.year).map(e => String(e.year));
        if (year && !years.includes(year)) {
            years.unshift(year);
        }
        const period = periods.find(e => String(e.year || '') === year);

        return (
            <>
                <Select
                    value={year || ALL_TIME}
                    onChange={(event: SelectChangeEvent) => {
                        const value = event.target.value;
                        navigate(charactersUrl(value === ALL_TIME ? '' : value));
                    }}
                    inputProps={{'aria-label': 'Year'}}
                >
                    <MenuItem value={ALL_TIME}>All time</MenuItem>
                    {years.map(e => (
                        <MenuItem key={e} value={e}>{e}</MenuItem>
                    ))}
                </Select>
                {period
                    ? <>
                        <div className='note'>
                            <b>Played by:</b> used the character at least once, out of {period.players.toLocaleString()} players.
                            <br />
                            <b>Mained by:</b> played the character the most, out of {period.mainPlayers.toLocaleString()} players with at least 10 matches.
                        </div>
                        <UsageTable period={period} />
                    </>
                    : <div className='note'>No matches in this period.</div>
                }
                <div className='note'>
                    Everyone counts once, however much they play. These are the players in this database, not everyone who plays the game.
                    Local matches are left out. Last updated {updated.split('T')[0]}.
                </div>
            </>
        );
    }

    return (
        <div className='profile-page characters-page'>
            <Typography variant='h5' component='h1' gutterBottom>
                Character usage
            </Typography>
            <RequestStatus request={request} />
            {request.data && renderUsage()}
        </div>
    );
}
