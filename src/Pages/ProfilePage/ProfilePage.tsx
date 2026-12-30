import '../../App.css';
import { MenuItem, Select, SelectChangeEvent, Typography } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { PageLink, navigate, playersUrl, profileUrl } from '../../Util/Navigation.tsx';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { scrollToElement } from '../../Util/scrollToElement.ts';
import { useApi } from '../../Util/useApi.ts';
import { MatchList } from '../ReplayPage/ItemsList/MatchList.tsx';
import { CharacterList } from '../ReplayPage/Util/CharacterList.ts';
import { MatchupDetails } from './MatchupDetails.tsx';
import { MatchupTable } from './MatchupTable.tsx';
import { OpponentTable } from './OpponentTable.tsx';
import { Record } from './Record.tsx';

const ALL_TIME = 'all';

const findCharacter = (code) => CharacterList.find(character => character.value === code);

// year is '' for all time. character and opponent are two-letter codes, set when a matchup is open.
export const ProfilePage = ({steamID, year, character, opponent}) => {
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const matchupRef = useRef<HTMLDivElement>(null);

    const dates = year ? {From: `${year}-01-01`, Date: `${year}-12-31`} : {};
    const request = useApi({routeKey: 'Profile', p1SteamID: steamID, ...dates});
    const {data} = request;

    const p1 = findCharacter(character);
    const p2 = findCharacter(opponent);
    const matchup = p1 && p2 ? {character: p1.value, opponent: p2.value} : null;
    const matchupKey = matchup ? matchup.character + matchup.opponent : '';
    const filters = matchup ? {...dates, p1Character: matchup.character, p2Character: matchup.opponent} : dates;
    const matchQuery = {routeKey: 'Search', p1SteamID: steamID, ...filters};

    // The two tables can differ a lot in length, so go to the top of the one that was opened
    const shownMatchup = useRef(matchupKey);
    useEffect(() => {
        if (shownMatchup.current !== matchupKey) {
            shownMatchup.current = matchupKey;
            scrollToElement(matchupRef.current);
        }
    }, [matchupKey]);

    if (!data) {
        return (
            <div className='profile-page'>
                <RequestStatus request={request} />
            </div>
        );
    }

    if (data.years.length === 0) {
        return (
            <div className='profile-page'>
                <p>No online matches found for Steam ID {steamID}.</p>
                <PageLink to={playersUrl()}>Find a player</PageLink>
                <MatchList
                    query={matchQuery}
                    playerSteamID={steamID}
                    rowsPerPage={rowsPerPage}
                    setRowsPerPage={setRowsPerPage}
                    hideWhenEmpty
                />
            </div>
        );
    }

    const otherNames = data.names.filter(name => name !== data.name);
    const years = data.years.map(e => String(e.year));
    if (year && !years.includes(year)) {
        years.unshift(year);
    }

    return (
        <div className='profile-page'>
            <Typography variant='h5' component='h1' className='player-name'>
                {data.name.trim() || steamID}
            </Typography>
            {otherNames.length > 0 &&
                <div className='note player-name'>
                    Other names: {otherNames.join(', ')}
                </div>
            }
            <div className='note'>
                Last played {data.lastPlayed.split('T')[0]}
            </div>
            <Select
                value={year || ALL_TIME}
                onChange={(event: SelectChangeEvent) => {
                    const value = event.target.value;
                    navigate(profileUrl(steamID, value === ALL_TIME ? '' : value, matchup));
                }}
                inputProps={{'aria-label': 'Year'}}
            >
                <MenuItem value={ALL_TIME}>All time</MenuItem>
                {years.map(e => (
                    <MenuItem key={e} value={e}>{e}</MenuItem>
                ))}
            </Select>
            <div className={request.isLoading ? 'is-updating' : undefined}>
                <Record wins={data.wins} total={data.total} />
            </div>

            <div className='profile-section' ref={matchupRef}>
                {matchup ? (
                    <>
                        <Typography variant='h6' className='matchup-title'>
                            <img src={p1.imgUrl} alt='' />
                            {p1.label} vs {p2.label}
                            <img src={p2.imgUrl} alt='' />
                        </Typography>
                        <PageLink to={profileUrl(steamID, year)}>
                            All matchups
                        </PageLink>
                        <MatchupDetails key={matchupKey} steamID={steamID} filters={filters} />
                    </>
                ) : (
                    <>
                        <Typography variant='h6'>
                            Matchups
                        </Typography>
                        <div className={request.isLoading ? 'is-updating' : undefined}>
                            {data.matchups.length === 0
                                ? <div className='note'>No matches in this period.</div>
                                : <MatchupTable steamID={steamID} year={year} matchups={data.matchups} />
                            }
                        </div>
                    </>
                )}
            </div>

            <div className='profile-section'>
                {matchup ? (
                    <>
                        <Typography variant='h6'>
                            Matches
                        </Typography>
                        <MatchList
                            key={year + matchupKey}
                            query={matchQuery}
                            playerSteamID={steamID}
                            rowsPerPage={rowsPerPage}
                            setRowsPerPage={setRowsPerPage}
                        />
                    </>
                ) : (
                    <>
                        <Typography variant='h6'>
                            Players
                        </Typography>
                        <OpponentTable steamID={steamID} filters={dates} />
                    </>
                )}
            </div>
        </div>
    );
}
