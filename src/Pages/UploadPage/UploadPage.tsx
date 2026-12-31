import React, {useEffect, useRef, useState} from 'react';
import axios from 'axios';
import { Button, CircularProgress } from '@mui/material';
import { ErrorOutline, CheckCircleOutline } from '@mui/icons-material';
import '../../App.css';

// 1 GiB, the most that api.frameone.net/upload-zip allows
const MAX_FILE_SIZE = 1024 * 1024 * 1024;

export const UploadPage = (props) => {
    const [file, setFile] = useState<string | Blob>('');
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<any>({});

    const [isDragging, setIsDragging] = useState(false);

    const formRef = useRef<HTMLFormElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const onSubmit = async e => {
        e.preventDefault();

        setIsLoading(true);
        setStatusMessage({});

        // axios throws on network errors and on any status outside 2xx
        try {
            const getUrl = 'https://api.frameone.net/upload-zip';

            const getRequest: any = await axios(
                getUrl
            );

            const {data} = getRequest;

            const postUrl = data.result;
        
            const config = data.fields;

            const formData = new FormData();
            formData.append('Content-Type', config['Content-Type']);
            formData.append('policy', config.Policy);
            formData.append('bucket', config.bucket);
            formData.append('key', config.key);
            formData.append('x-amz-signature', config['X-Amz-Signature']);
            formData.append('x-amz-security-token', config['X-Amz-Security-Token']);
            formData.append('x-amz-algorithm', config['X-Amz-Algorithm']);
            formData.append('x-amz-credential', config['X-Amz-Credential']);
            formData.append('x-amz-date', config['X-Amz-Date']);
            formData.append('file', file);

            await axios.post(postUrl, formData, config);
        } catch (error) {
            // Keeps the file selected, so that the upload can be retried
            setIsLoading(false);
            setStatusMessage({
                isError: true,
                canRetry: true,
                message: 'The upload failed. Check your connection and try again'
            });
            return;
        }

        setFile('');
        setIsLoading(false);
        // The form is gone if the visitor left the page during the upload
        formRef.current?.reset();
        setStatusMessage({
            isError: false,
            message: 'File successfully uploaded'
        });
    }

    // To do:
    // Add a date column
    // Add size validation on upload

    const selectFile = (file) => {
        // Closing the file picker without choosing leaves nothing selected
        if (!file) {
            onFileClear();
            return;
        }

        if (file.name.split('.').pop() !== 'zip') {
            setStatusMessage({
                isError: true,
                message: 'Improper file format. Upload a .zip file'
            });
        } else if (file.size < 1000) {
            setStatusMessage({
                isError: true,
                message: 'Improper file size. Minimum size is 1 Kilobyte'
            });
        } else if (file.size > MAX_FILE_SIZE) {
            setStatusMessage({
                isError: true,
                message: 'Improper file size. Maximum size is 1GiB'
            });
        }
        else {
            setStatusMessage({});
        }
        setFile(file);
    }

    const onFileClear = () => {
        setFile('');
        setStatusMessage({});
        formRef.current.reset();
    }

    // A file can be dropped anywhere on the page. Without this, the browser would open or download it.
    useEffect(() => {
        const onDragOver = (event: DragEvent) => {
            if (event.dataTransfer?.types.includes('Files')) {
                event.preventDefault();
                event.dataTransfer.dropEffect = isLoading ? 'none' : 'copy';
                setIsDragging(!isLoading);
            }
        }

        const onDragLeave = (event: DragEvent) => {
            // There's only no related target when leaving the window
            if (!event.relatedTarget) {
                setIsDragging(false);
            }
        }

        const onDrop = (event: DragEvent) => {
            if (!event.dataTransfer?.types.includes('Files')) {
                return;
            }

            event.preventDefault();
            setIsDragging(false);
            if (isLoading) {
                return;
            }

            const {files} = event.dataTransfer;
            if (files.length > 1) {
                onFileClear();
                setStatusMessage({
                    isError: true,
                    message: 'Too many files. Upload one .zip file at a time'
                });
                return;
            }

            // Makes the file input show the name of the dropped file
            inputRef.current.files = files;
            selectFile(files[0]);
        }

        window.addEventListener('dragover', onDragOver);
        window.addEventListener('dragleave', onDragLeave);
        window.addEventListener('drop', onDrop);
        return () => {
            window.removeEventListener('dragover', onDragOver);
            window.removeEventListener('dragleave', onDragLeave);
            window.removeEventListener('drop', onDrop);
        }
    });

    const renderUploadInput = () => {
        return (
            <div className={isDragging ? 'drop-zone is-dragging' : 'drop-zone'}>
                <div className='section-label'>
                    Drag and drop a zip file here, or choose one:
                </div>
                <form ref={formRef}>
                    <input
                        type="file"
                        ref={inputRef}
                        accept="application/x-zip-compressed" 
                        onChange={event => selectFile(event.target.files[0])}
                        disabled={isLoading}
                    />
                </form>
            </div>
        );
    }
    
    const renderSubmitButton = () => {
        return (
            <div className='container'>
                <Button onClick={onSubmit} disabled={file === '' || isLoading || (statusMessage.isError && !statusMessage.canRetry)}>
                    Upload file
                </Button>
                <Button onClick={onFileClear} disabled={file === '' || isLoading}>
                    Clear
                </Button>
            </div>
        );
    }
    
    const renderSpinner= () => {
        return (
            <div className='spinner-container'>
                {isLoading && <CircularProgress />}
            </div>        
        );
    }
    
    const renderStatusMessage = () => {
        if (Object.keys(statusMessage).length > 0) {
            return (
                <div className='container flex-container'>
                    <div style={{width: '5%'}}>
                        { statusMessage.isError ? <ErrorOutline /> : <CheckCircleOutline />}
                    </div>
                    <div style={{width: '30%'}}>
                        { statusMessage.message}
                    </div>
                </div>
            )
        }
    }

    return (
        <div>
            <div className='section-label'>
                Upload a zip file:
            </div>
            {renderUploadInput()}
            {renderSubmitButton()}
            <div className='note'>
                Uploads can take up to 20 minutes to process.
            </div>
            {renderStatusMessage()}
            {renderSpinner()}
        </div>
    )
}