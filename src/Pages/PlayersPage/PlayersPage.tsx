import '../../App.css';
import { Button, Link, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
import React, { useState } from 'react';
import { PageLink, navigate, playersUrl, profileUrl } from '../../Util/Navigation.tsx';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { hidesOtherNames } from '../../Util/getOtherNames.ts';
import { useApi } from '../../Util/useApi.ts';

const MAX_PLAYERS = 25;

export const PlayersPage = ({name}) => {
    const [input, setInput] = useState(name);
    const request = useApi(name ? {routeKey: 'FindPlayer', p1Name: name} : null);

    const onSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (input.trim()) {
            navigate(playersUrl(input.trim()));
        }
    }

    const renderPlayers = () => {
        if (!request.data || request.isLoading) {
            return null;
        }

        const {players} = request.data;

        if (players.length === 0) {
            return (
                <div>
                    No players found.
                </div>
            );
        }

        return (
            <>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Player</TableCell>
                                <TableCell align='right'>Matches</TableCell>
                                <TableCell align='right'>Last played</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {players.map(player => (
                                <TableRow
                                    key={player.steamID}
                                    hover
                                    className='clickable-row'
                                    onClick={() => navigate(profileUrl(player.steamID))}
                                >
                                    <TableCell className='player-name'>
                                        <PageLink to={profileUrl(player.steamID)}>
                                            {player.name.trim() || player.steamID}
                                        </PageLink>
                                        {player.matchedName !== player.name && !hidesOtherNames(player.steamID) &&
                                            <div className='note'>
                                                Also played as {player.matchedName}
                                            </div>
                                        }
                                        <div className='note'>
                                            {/* The row itself opens the profile on this site */}
                                            Steam ID: <Link
                                                href={`https://steamcommunity.com/profiles/${player.steamID}`}
                                                target='_blank'
                                                rel='noopener'
                                                onClick={(event: React.MouseEvent) => event.stopPropagation()}
                                            >
                                                {player.steamID}
                                            </Link>
                                        </div>
                                    </TableCell>
                                    <TableCell align='right'>{player.total.toLocaleString()}</TableCell>
                                    <TableCell align='right' className='date-cell'>{player.lastPlayed.split('T')[0]}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                {players.length === MAX_PLAYERS &&
                    <div className='note'>
                        Only {MAX_PLAYERS} players are shown, type more of the name to narrow it down.
                    </div>
                }
            </>
        );
    }

    return (
        <div className='profile-page'>
            <form onSubmit={onSubmit}>
                <div className='section-label'>
                    Player Name:
                </div>
                <div className='container'>
                    <TextField
                        value={input}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setInput(event.target.value)}
                        className='input-field'
                        inputProps={{'aria-label': 'Player Name'}}
                    />
                </div>
                <div className='search-button-container'>
                    <Button type='submit'>
                        Find player
                    </Button>
                </div>
            </form>
            <RequestStatus request={request} />
            {renderPlayers()}
        </div>
    );
}
