import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { UploadPage } from './UploadPage.tsx';

// Nothing in these tests reaches the real service
jest.mock('axios', () => {
    const axios = jest.fn();
    axios.post = jest.fn();
    return { __esModule: true, default: axios };
});

const signedPost = {status: 200, data: {result: 'https://s3.test/', fields: {key: 'key', 'Content-Type': 'application/zip'}}};
const uploadButton = () => screen.getByRole('button', {name: 'Upload file'});
const clearButton = () => screen.getByRole('button', {name: 'Clear'});

const chooseFile = (container, name, size = 2000) => {
    const file = new File(['x'], name);
    Object.defineProperty(file, 'size', {value: size});
    fireEvent.change(container.querySelector('input'), {target: {files: [file]}});
}

beforeEach(() => {
    axios.mockReset();
    axios.post.mockReset();
    axios.mockResolvedValue(signedPost);
    axios.post.mockResolvedValue({status: 204});
});

test.each([
    ['first', () => axios.mockRejectedValueOnce(new Error('Network Error'))],
    ['second', () => axios.post.mockRejectedValueOnce(new Error('Request failed with status code 403'))]
])('shows an error and can retry when the %s request fails', async (_, failOnce) => {
    failOnce();
    const {container} = render(<UploadPage />);
    chooseFile(container, 'replays.zip');

    fireEvent.click(uploadButton());
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(uploadButton()).toBeDisabled();
    expect(clearButton()).toBeDisabled();

    expect(await screen.findByText(/upload failed/i)).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(uploadButton()).toBeEnabled();

    fireEvent.click(uploadButton());
    expect(screen.queryByText(/upload failed/i)).not.toBeInTheDocument();
    expect(await screen.findByText('File successfully uploaded')).toBeInTheDocument();
    expect(axios.post.mock.lastCall[1].get('file').name).toBe('replays.zip');
    expect(axios.post.mock.lastCall[1].get('Content-Type')).toBe('application/zip');
});

test('an invalid file cannot be uploaded', async () => {
    const {container} = render(<UploadPage />);
    chooseFile(container, 'replays.txt');

    await waitFor(() => expect(screen.getByText(/improper file format/i)).toBeInTheDocument());
    expect(uploadButton()).toBeDisabled();
});

test('a file can be up to 1GiB', () => {
    const {container} = render(<UploadPage />);
    chooseFile(container, 'replays.zip', 1024 ** 3);
    expect(uploadButton()).toBeEnabled();

    chooseFile(container, 'replays.zip', 1024 ** 3 + 1);
    expect(screen.getByText(/maximum size is 1GiB/i)).toBeInTheDocument();
    expect(uploadButton()).toBeDisabled();
});
