import React, { useEffect, useState } from 'react';
import { useApi } from '../../Util/useApi.ts';

// The rank saved in the player's newest online match, whatever else is open on the profile.
// It's an extra, so nothing is shown while it loads or if it can't be loaded.
export const PlayerRank = ({steamID}) => {
    const [cursor, setCursor] = useState<any>(undefined);
    const {data, isLoading} = useApi({routeKey: 'PlayerSID', p1SteamID: steamID, limit: 20, cursor});

    const match = data?.Items?.find(item => !item.localMatch);
    // Only local matches on this page, so continue with older ones
    const nextCursor = !isLoading && !match ? data?.nextCursor : null;
    useEffect(() => {
        if (nextCursor) {
            setCursor(nextCursor);
        }
    }, [nextCursor]);

    // The player can be on either side
    const rank = match?.p1SteamID === steamID ? match.p1Rank : match?.p2Rank;

    // 0 is a rank that replays really have, and what it means isn't known, so it's shown as well
    return typeof rank === 'number' ? <> · Rank {rank}</> : null;
}
