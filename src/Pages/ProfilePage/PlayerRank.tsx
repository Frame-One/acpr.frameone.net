import React, { useEffect, useState } from 'react';
import { useApi } from '../../Util/useApi.ts';

// The game's names for its ranks, starting from rank 0.
// From https://www.dustloop.com/w/GGACR/Miscellaneous
const RANK_NAMES = [
    'Civilian',
    'Cadet',
    'Bodyguard',
    'Enlistee',
    'Low-ranking Soldier',
    'High-ranking Soldier',
    'Novice Squadsman',
    'Squadsman',
    'Senior Squadsman',
    'Platoon Leader',
    'Battalion Leader',
    'Champion',
    'Master',
    'Holy Knight',
    'Holy Knight Commander',
    'Master Swordsman',
    'Dragon Hunter',
    'Titan',
    'Hero',
    'War God',
    'Legend'
];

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

    // Not just a check for a falsy value, because 0 is a real rank
    if (typeof rank !== 'number') {
        return null;
    }

    const name = RANK_NAMES[rank];
    return (
        <> · <span style={{whiteSpace: 'nowrap'}}>Rank: {name ? `${name} (${rank})` : rank}</span></>
    );
}
