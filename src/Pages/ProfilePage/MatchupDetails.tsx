import { Checkbox } from '@mui/material';
import React, { useState } from 'react';
import { PageLink, profileUrl } from '../../Util/Navigation.tsx';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { useApi } from '../../Util/useApi.ts';
import { Record } from './Record.tsx';
import { SortableTable, recordColumns } from './SortableTable.tsx';

const sum = (rows, field) => rows.reduce((result, row) => result + row[field], 0);

export const MatchupDetails = ({steamID, filters}) => {
    const [excluded, setExcluded] = useState<Set<string>>(new Set());
    const request = useApi({routeKey: 'ProfileOpponents', p1SteamID: steamID, ...filters});

    if (!request.data) {
        return <RequestStatus request={request} />;
    }

    const {opponents} = request.data;
    const included = opponents.filter(opponent => !excluded.has(opponent.steamID));
    const isAllIncluded = included.length === opponents.length;

    const onToggle = (opponentID) => {
        const newExcluded = new Set(excluded);
        if (!newExcluded.delete(opponentID)) {
            newExcluded.add(opponentID);
        }
        setExcluded(newExcluded);
    }

    const onToggleAll = () => {
        setExcluded(new Set(isAllIncluded ? opponents.map(opponent => opponent.steamID) : []));
    }

    const columns = [
        {
            id: 'include',
            header: (
                <Checkbox
                    size='small'
                    checked={isAllIncluded}
                    indeterminate={!isAllIncluded && included.length > 0}
                    onChange={onToggleAll}
                    inputProps={{'aria-label': 'Include all opponents'}}
                />
            ),
            render: row => (
                <Checkbox
                    size='small'
                    checked={!excluded.has(row.steamID)}
                    onChange={() => onToggle(row.steamID)}
                    inputProps={{'aria-label': `Include ${row.name}`}}
                />
            )
        },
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
        },
        ...recordColumns
    ];

    return (
        <div className={request.isLoading ? 'is-updating' : undefined}>
            <Record wins={sum(included, 'wins')} total={sum(included, 'total')} />
            {opponents.length === 0
                ? <div className='note'>No matches in this period.</div>
                : <SortableTable columns={columns} rows={opponents} getKey={row => row.steamID} />
            }
        </div>
    );
}
