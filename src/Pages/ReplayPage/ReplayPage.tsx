import '../../App.css';
import { Button, MenuItem, Select, SelectChangeEvent, TextField } from '@mui/material';
import React, {useState} from 'react';
import { QueryTypes } from './Util/QueryConfig.ts';
import { QueryDetailsInput } from './QueryDetailsInput/QueryDetailsInput.tsx';
import { MatchList } from './ItemsList/MatchList.tsx';
import { LatestReplays } from './LatestReplays.tsx';

export const ReplayPage = (props) => {
    // Pre-request state
    const [queryType, setQueryType] = useState('PLAYER');
    const [date, setDate] = useState<string>();
    const [queryParams, setQueryParams] = useState({});

    // Request-related state
    const [search, setSearch] = useState<any>();
    const [rowsPerPage, setRowsPerPage] = useState(400);

    const onClear = () => {
        setSearch(undefined);
    }

    const onSubmit = () => {
        if (Object.keys(queryParams).length === 0) {
            return;
        }

        const query: any = {...queryParams, routeKey: QueryTypes[queryType].route};
        if (date && date.length > 0) {
            query.Date = date;
        }

        // A new id runs the search again, even if nothing changed
        setSearch({id: (search?.id || 0) + 1, query});
    }

    const renderData = () => {
        if (search) {
            return (
                <MatchList
                    key={search.id}
                    query={search.query}
                    rowsPerPage={rowsPerPage}
                    setRowsPerPage={setRowsPerPage}
                />
            )
        }

        return <LatestReplays />;
    }

    return (
        <div>
            <div className='section-label'>
                Select a query type:
            </div>
            <div className='container'>
                <Select
                    label="Query Type"
                    onChange={(event: SelectChangeEvent) => {
                        setQueryParams({});
                        setQueryType(event.target.value as string);
                    }}
                    value={queryType}
                    >
                    {Object.keys(QueryTypes).map(queryType => (
                        <MenuItem key={queryType} value={queryType}>
                            {QueryTypes[queryType].label}
                        </MenuItem>
                    ))}
                </Select>
            </div>
            <div>
                <QueryDetailsInput config={QueryTypes[queryType].config} queryType={queryType} queryParams={{...queryParams}} setQueryParams={setQueryParams} />
            </div>
            <div className='section-label'>
                Set date for search (Optional):
            </div>
            <div className='container'>
                <TextField
                    key="date"
                    type="date"
                    className="input-field"
                    InputLabelProps={{
                    shrink: true,
                    }}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        setDate(event.target.value);
                    }}
                />
            </div>
            <div className='search-button-container'>
                <Button onClick={onSubmit}>
                    Search
                </Button>
                <Button onClick={onClear}>
                    Clear
                </Button>
            </div>
            <div className='search-results'>
                {renderData()}
            </div>
        </div>
    )
}