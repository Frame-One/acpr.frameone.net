import React from 'react';
import { PageLink, profileUrl } from '../../Util/Navigation.tsx';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { useApi } from '../../Util/useApi.ts';
import { SortableTable, recordColumns } from './SortableTable.tsx';

export const opponentColumn = {
    id: 'name',
    label: 'Player',
    className: 'player-name',
    value: row => row.name,
    render: row => (
        <PageLink to={profileUrl(row.steamID)}>
            {row.name.trim() || row.steamID}
        </PageLink>
    )
};

const columns = [opponentColumn, ...recordColumns];

// Everyone a player has faced, the most played first
export const OpponentTable = ({steamID, filters}) => {
    const request = useApi({routeKey: 'ProfileOpponents', p1SteamID: steamID, ...filters});

    if (!request.data) {
        return <RequestStatus request={request} />;
    }

    const {opponents} = request.data;

    return (
        <div className={request.isLoading ? 'is-updating' : undefined}>
            {opponents.length === 0
                ? <div className='note'>No matches in this period.</div>
                : <SortableTable columns={columns} rows={opponents} getKey={row => row.steamID} />
            }
        </div>
    );
}
