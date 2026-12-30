import React from 'react';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { useApi } from '../../Util/useApi.ts';
import { IncludeTable } from './IncludeTable.tsx';
import { characterColumns, getCharacter, getMatchupKey } from './MatchupTable.tsx';

// The matches against one opponent, split by character matchup
export const OpponentDetails = ({steamID, filters}) => {
    const request = useApi({routeKey: 'Profile', p1SteamID: steamID, ...filters});

    if (!request.data) {
        return <RequestStatus request={request} />;
    }

    return (
        <div className={request.isLoading ? 'is-updating' : undefined}>
            <IncludeTable
                rows={request.data.matchups}
                columns={characterColumns}
                getKey={getMatchupKey}
                getLabel={row => `${getCharacter(row.p1Character).label} vs ${getCharacter(row.p2Character).label}`}
            />
        </div>
    );
}
