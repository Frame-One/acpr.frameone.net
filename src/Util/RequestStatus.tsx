import { Button, CircularProgress } from '@mui/material';
import React from 'react';

// Spinner or error message for a useApi request
export const RequestStatus = ({request}) => {
    if (request.isLoading) {
        return (
            <div className='request-status'>
                <CircularProgress />
            </div>
        );
    }

    if (request.error) {
        return (
            <div className='request-status' role='alert'>
                {request.error}
                <Button onClick={request.retry}>
                    Retry
                </Button>
            </div>
        );
    }

    return null;
}
