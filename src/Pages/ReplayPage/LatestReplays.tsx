import { Link, Typography } from '@mui/material';
import React from 'react';
import { useApi } from '../../Util/useApi.ts';
import { ItemsList } from './ItemsList/ItemsList.tsx';

// Shown until something is searched for. It's only an extra, so it stays hidden if it can't be loaded.
export const LatestReplays = () => {
    const {data} = useApi({routeKey: 'Latest', Table: 'spectator-replays', limit: 10});

    if (!data?.Items.length) {
        return null;
    }

    return (
        <>
            <Typography variant='h6'>
                Latest from <Link href='https://twitch.tv/ggxxacpr'>twitch.tv/ggxxacpr</Link>
            </Typography>
            <ItemsList data={data} />
        </>
    );
}
