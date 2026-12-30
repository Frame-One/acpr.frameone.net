import React from 'react';
import { PageLink, profileUrl } from '../../Util/Navigation.tsx';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { useApi } from '../../Util/useApi.ts';
import { IncludeTable } from './IncludeTable.tsx';

const columns = [
    {
        id: 'name',
        label: 'Player',
        className: 'player-name',
        value: row => row.name,
        render: row => (
            <PageLink to={profileUrl(row.steamID)}>
                {row.name.trim() || row.steamID}
            </PageLink>
        )
    }
];

// A character matchup, split by opponent
export const MatchupDetails = ({steamID, filters}) => {
    const request = useApi({routeKey: 'ProfileOpponents', p1SteamID: steamID, ...filters});

    if (!request.data) {
        return <RequestStatus request={request} />;
    }

    return (
        <div className={request.isLoading ? 'is-updating' : undefined}>
            <IncludeTable
                rows={request.data.opponents}
                columns={columns}
                getKey={row => row.steamID}
                getLabel={row => row.name}
            />
        </div>
    );
}
