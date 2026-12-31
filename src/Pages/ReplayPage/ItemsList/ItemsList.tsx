import { Link, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import React from 'react';
import { PageLink, profileUrl } from '../../../Util/Navigation.tsx';
import { CharacterList } from '../Util/CharacterList.ts';
import { MatchRow } from './MatchDetails.tsx';

const PlayerName = ({name, steamID, isLinked}) => {
    // Local matches have no Steam ID for the second player
    if (!isLinked || !steamID || steamID === '0') {
        return name;
    }

    return (
        <PageLink to={profileUrl(steamID)}>
            {name.trim() || steamID}
        </PageLink>
    );
}

// Like 2022-05-10 18:30, in the visitor's time zone
const formatLocalDate = (date) => {
    const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return shifted.toISOString().slice(0, 16).replace('T', ' ');
}

const ItemsListComponent = (props) => {
    // playerSteamID is set on a profile, to show each match from that player's side
    const {data, playerSteamID} = props;

    const getResult = (item) => {
        if (item.winner !== 1 && item.winner !== 2) {
            return 'Draw';
        }
        if (!playerSteamID) {
            return `Player ${item.winner}`;
        }
        const side = item.p1SteamID === playerSteamID ? 1 : 2;
        return item.winner === side ? 'Win' : 'Loss';
    }

    if (data.Items.length === 0) {
        return (
            <div style={{marginTop: '26px'}}>
                No results.
            </div>
        );
    }
    
    return (
        <div className='items-list'>
            <Table>
                {
                    // Adjust column widths here
                }
                <colgroup>
                    <col style={{width:'4%'}}/>
                    <col style={{width:'20%'}}/>
                    <col style={{width:'8%'}}/>
                    <col style={{width:'22%'}}/>
                    <col style={{width:'8%'}}/>
                    <col style={{width:'22%'}}/>
                    <col style={{width:'8%'}}/>
                    <col style={{width:'8%'}}/>
                </colgroup>
                {
                    // This is where columns are defined,
                    // For every column here, in the data section put a matching cell in each row
                }
                <TableHead>
                    <TableRow key="headerRow">
                        <TableCell aria-label='Details' />
                        <TableCell  align='center'>
                            Date
                        </TableCell>
                        <TableCell  align='center'>
                            Character
                        </TableCell>
                        <TableCell  align='center'>
                            Player 1
                        </TableCell>
                        <TableCell  align='center'>
                            Character
                        </TableCell>
                        <TableCell  align='center'>
                            Player 2
                        </TableCell>
                        <TableCell  align='center'>
                            {playerSteamID ? 'Result' : 'Winner'}
                        </TableCell>
                        <TableCell  align='center'>
                            Replay
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data.Items.map(e => {
                        // Uploads and Twitch replays are stored in different buckets
                        const bucket = e.spectated ? 'ggxxacpr-replays-twitch' : 'ggxxacpr-replays';
                        const replayUrl = `https://${bucket}.frameone.net/${e.gameID}.ggr`;
                        const p1Char = CharacterList[e.p1Character - 1];
                        const p2Char = CharacterList[e.p2Character - 1];
                        // The API's dates are in UTC
                        const utcMinute = e.date.slice(0, 16);
                        const localDate = formatLocalDate(new Date(`${utcMinute}Z`));
                        return (
                            <MatchRow key={e.gameID} match={e} playerSteamID={playerSteamID}>
                                <TableCell  align='center'>
                                    <span title={`${utcMinute.replace('T', ' ')} UTC`}>{localDate}</span>
                                </TableCell>
                                <TableCell  align='center'>
                                    <div style={{display: 'flex', flexDirection: 'column'}}>
                                        <div>
                                            <img src={p1Char.imgUrl} />
                                        </div>
                                        <div style={{textAlign: 'center'}}>
                                            {p1Char.label}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell  align='center'>
                                    <PlayerName name={e.p1Name} steamID={e.p1SteamID} isLinked={e.p1SteamID !== playerSteamID} />
                                </TableCell>
                                <TableCell  align='center'>
                                    <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                                        <div>
                                            <img src={p2Char.imgUrl} />
                                        </div>
                                        <div style={{textAlign: 'center'}}>
                                            {p2Char.label}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell  align='center'>
                                    <PlayerName name={e.p2Name} steamID={e.p2SteamID} isLinked={e.p2SteamID !== playerSteamID} />
                                </TableCell>
                                <TableCell  align='center'>
                                    {getResult(e)}
                                </TableCell>
                                <TableCell  align='center'>
                                    <Link href={replayUrl}>
                                        <DownloadIcon  sx={{ width: 40, height: 40, paddingRight: '30px', paddingLeft: '30px', color: '#222' }} />
                                    </Link>
                                </TableCell>

                            </MatchRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    )
}

export const ItemsList = React.memo(ItemsListComponent);