import { Checkbox } from '@mui/material';
import React, { useState } from 'react';
import { Record } from './Record.tsx';
import { SortableTable, recordColumns } from './SortableTable.tsx';

const sum = (rows, field) => rows.reduce((result, row) => result + row[field], 0);

// A record with the rows it's made of. Unchecking a row leaves it out of the record.
export const IncludeTable = ({rows, columns, getKey, getLabel}) => {
    const [excluded, setExcluded] = useState<Set<string>>(new Set());

    const included = rows.filter(row => !excluded.has(getKey(row)));
    const isAllIncluded = included.length === rows.length;

    const onToggle = (key) => {
        const newExcluded = new Set(excluded);
        if (!newExcluded.delete(key)) {
            newExcluded.add(key);
        }
        setExcluded(newExcluded);
    }

    const onToggleAll = () => {
        setExcluded(new Set(isAllIncluded ? rows.map(getKey) : []));
    }

    const includeColumn = {
        id: 'include',
        header: (
            <Checkbox
                size='small'
                checked={isAllIncluded}
                indeterminate={!isAllIncluded && included.length > 0}
                onChange={onToggleAll}
                inputProps={{'aria-label': 'Include all'}}
            />
        ),
        render: row => (
            <Checkbox
                size='small'
                checked={!excluded.has(getKey(row))}
                onChange={() => onToggle(getKey(row))}
                inputProps={{'aria-label': `Include ${getLabel(row)}`}}
            />
        )
    };

    return (
        <>
            <Record wins={sum(included, 'wins')} total={sum(included, 'total')} />
            {rows.length === 0
                ? <div className='note'>No matches in this period.</div>
                : <SortableTable columns={[includeColumn, ...columns, ...recordColumns]} rows={rows} getKey={getKey} />
            }
        </>
    );
}
