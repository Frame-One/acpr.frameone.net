import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel } from '@mui/material';
import React, { useState } from 'react';
import { formatWinRate } from './Record.tsx';

const compare = (a, b) => typeof a === 'string' ? a.localeCompare(b) : a - b;

// Shared by the matchup and opponent tables, every row needs wins and total
export const recordColumns = [
    {id: 'wins', label: 'Wins', isNumber: true, value: row => row.wins, render: row => row.wins.toLocaleString()},
    {id: 'total', label: 'Total', isNumber: true, value: row => row.total, render: row => row.total.toLocaleString()},
    {id: 'winRate', label: 'Win rate', isNumber: true, value: row => row.wins / row.total, render: row => formatWinRate(row.wins, row.total)}
];

// A column has an id, label, isNumber, value (to sort by) and render.
// Columns without a value can't be sorted, and header replaces the label.
// defaultSort is the column to start with, from high to low. It also decides the order of equal rows.
export const SortableTable = ({columns, rows, getKey, onRowClick, defaultSort = 'total'}: any) => {
    const [sort, setSort] = useState({id: defaultSort, isDescending: true});

    const onSort = (column) => {
        setSort({
            id: column.id,
            // Numbers are most useful from high to low, names from A to Z
            isDescending: sort.id === column.id ? !sort.isDescending : !!column.isNumber
        });
    }

    const {value} = columns.find(column => column.id === sort.id);
    const {value: defaultValue} = columns.find(column => column.id === defaultSort);
    const sortedRows = [...rows].sort((a, b) => {
        const order = compare(value(a), value(b));
        return (sort.isDescending ? -order : order) || defaultValue(b) - defaultValue(a);
    });

    return (
        <TableContainer className='scrolling-table'>
            <Table stickyHeader size='small'>
                <TableHead>
                    <TableRow>
                        {columns.map(column => (
                            <TableCell
                                key={column.id}
                                align={column.isNumber ? 'right' : 'left'}
                                sortDirection={sort.id === column.id ? (sort.isDescending ? 'desc' : 'asc') : false}
                            >
                                {column.header || (
                                    <TableSortLabel
                                        active={sort.id === column.id}
                                        direction={sort.id === column.id ? (sort.isDescending ? 'desc' : 'asc') : (column.isNumber ? 'desc' : 'asc')}
                                        onClick={() => onSort(column)}
                                    >
                                        {column.label}
                                    </TableSortLabel>
                                )}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {sortedRows.map(row => (
                        <TableRow
                            key={getKey(row)}
                            hover={!!onRowClick}
                            className={onRowClick && 'clickable-row'}
                            onClick={onRowClick && (() => onRowClick(row))}
                        >
                            {columns.map(column => (
                                <TableCell key={column.id} align={column.isNumber ? 'right' : 'left'} className={column.className}>
                                    {column.render(row)}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
