import '../../App.css';
import { Button } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { navigate, replaysUrl } from '../../Util/Navigation.tsx';
import { EmptyFields, MISSING_FIELDS, getFields, getQuery } from './Util/QueryConfig.ts';
import { QueryDetailsInput } from './QueryDetailsInput/QueryDetailsInput.tsx';
import { MatchList } from './ItemsList/MatchList.tsx';
import { LatestReplays } from './LatestReplays.tsx';

// search is the query string of this page, which has the fields that were searched for
export const ReplayPage = ({search}) => {
    const searchedFields = getFields(search);
    const searchedUrl = replaysUrl(searchedFields);
    const query = getQuery(searchedFields);

    // What's in the form, which can differ from the search until it's submitted
    const [fields, setFields] = useState(searchedFields);
    const [error, setError] = useState('');

    const [searchCount, setSearchCount] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(400);

    // Fill in the form when a link is opened, and when going back or forward
    useEffect(() => {
        const newFields = getFields(searchedUrl);
        const isEmpty = searchedUrl === replaysUrl();
        setFields(newFields);
        setError(isEmpty || getQuery(newFields) ? '' : MISSING_FIELDS);
    }, [searchedUrl]);

    const onFieldsChange = (newFields) => {
        setFields(newFields);
        setError('');
    }

    const onClear = () => {
        onFieldsChange(EmptyFields);
        navigate(replaysUrl());
    }

    const onSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!getQuery(fields)) {
            setError(MISSING_FIELDS);
            return;
        }

        // A new count runs the search again, even if nothing changed
        setSearchCount(searchCount + 1);
        navigate(replaysUrl(fields));
    }

    return (
        <div>
            <form onSubmit={onSubmit}>
                <QueryDetailsInput fields={fields} setFields={onFieldsChange} />
                {error &&
                    <div className='request-status' role='alert'>
                        {error}
                    </div>
                }
                <div className='search-button-container'>
                    <Button type='submit'>
                        Search
                    </Button>
                    {/* A reset also empties dates that are only partly filled in */}
                    <Button type='reset' onClick={onClear}>
                        Clear
                    </Button>
                </div>
            </form>
            <div className='search-results'>
                {query
                    ? <MatchList
                        key={searchCount + searchedUrl}
                        query={query}
                        rowsPerPage={rowsPerPage}
                        setRowsPerPage={setRowsPerPage}
                    />
                    : <LatestReplays />
                }
            </div>
        </div>
    )
}
