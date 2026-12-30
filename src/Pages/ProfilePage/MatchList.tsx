import { TablePagination, Typography } from '@mui/material';
import React, { useRef, useState } from 'react';
import { RequestStatus } from '../../Util/RequestStatus.tsx';
import { scrollToElement } from '../../Util/scrollToElement.ts';
import { useApi } from '../../Util/useApi.ts';
import { ItemsList } from '../ReplayPage/ItemsList/ItemsList.tsx';

export const MatchList = ({steamID, filters, rowsPerPage, setRowsPerPage, hideWhenEmpty = false}) => {
    // The cursor of every page up to the current one. The first page has none.
    const [cursors, setCursors] = useState<any[]>([undefined]);
    const topRef = useRef<HTMLDivElement>(null);

    const page = cursors.length - 1;
    const request = useApi({
        routeKey: 'Search',
        p1SteamID: steamID,
        ...filters,
        limit: rowsPerPage,
        cursor: cursors[page]
    });
    const {data, isLoading} = request;
    const nextCursor = data && !isLoading ? data.nextCursor : null;

    const onPageChange = (event, newPage) => {
        setCursors(newPage > page ? [...cursors, nextCursor] : cursors.slice(0, newPage + 1));
        scrollToElement(topRef.current);
    }

    const onRowsPerPageChange = (event) => {
        setCursors([undefined]);
        setRowsPerPage(Number(event.target.value));
    }

    const hasItems = data?.Items.length > 0;

    if (hideWhenEmpty && !hasItems) {
        return null;
    }

    const hasLocalMatches = data?.Items.some(item => item.p1SteamID === '0' || item.p2SteamID === '0');

    const renderPagination = () => (
        <TablePagination
            component='div'
            // -1 means the total isn't known, which is only the case until the last page
            count={isLoading || nextCursor ? -1 : page * rowsPerPage + data.Items.length}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[50, 100, 400]}
            labelRowsPerPage='Per page:'
            showFirstButton
            nextIconButtonProps={{disabled: !nextCursor}}
            onPageChange={onPageChange}
            onRowsPerPageChange={onRowsPerPageChange}
        />
    );

    return (
        <div ref={topRef}>
            <Typography variant='h6'>
                Matches
            </Typography>
            {hasLocalMatches &&
                <div className='note'>
                    Local matches are listed here, but aren't counted in the numbers above.
                </div>
            }
            {hasItems && renderPagination()}
            {(!data || isLoading) && <RequestStatus request={request} />}
            {data &&
                <div className={isLoading ? 'is-updating' : undefined}>
                    <ItemsList data={data} playerSteamID={steamID} />
                    {hasItems && renderPagination()}
                </div>
            }
        </div>
    );
}
