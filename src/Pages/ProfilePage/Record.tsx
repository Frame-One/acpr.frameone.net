import { useTheme } from '@mui/material';
import React from 'react';

export const formatWinRate = (wins, total) => {
    return total ? `${(wins / total * 100).toFixed(1)}%` : '-';
}

const PIE_SIZE = 100;

// The remainder is losses and draws together, the API doesn't separate them
const WinPie = ({wins, total}) => {
    const {palette} = useTheme();
    const radius = PIE_SIZE / 2;
    const share = total ? wins / total : 0;
    // A circle with a stroke as wide as its diameter is a pie, and its dash length sets the slice
    const slice = {r: radius / 2, cx: radius, cy: radius, fill: 'none', strokeWidth: radius, pathLength: 100};
    const color = total ? palette.error.main : palette.grey[300];

    return (
        <svg
            width={PIE_SIZE}
            height={PIE_SIZE}
            role='img'
            aria-label={`${formatWinRate(wins, total)} of matches won`}
        >
            <title>{`Wins: ${wins}, losses and draws: ${total - wins}`}</title>
            <circle {...slice} stroke={color} />
            {share > 0 &&
                <circle
                    {...slice}
                    stroke={palette.primary.main}
                    strokeDasharray={`${share * 100} 100`}
                    transform={`rotate(-90 ${radius} ${radius})`}
                />
            }
        </svg>
    );
}

export const Record = ({wins, total}) => {
    const {palette} = useTheme();

    return (
        <div className='record'>
            <table className='record-numbers'>
                <tbody>
                    <tr><th>Wins:</th><td>{wins.toLocaleString()}</td></tr>
                    <tr><th>Total:</th><td>{total.toLocaleString()}</td></tr>
                    <tr><th>Win rate:</th><td>{formatWinRate(wins, total)}</td></tr>
                </tbody>
            </table>
            <WinPie wins={wins} total={total} />
            <div className='record-legend'>
                <div><span style={{backgroundColor: palette.primary.main}} />Wins</div>
                <div><span style={{backgroundColor: palette.error.main}} />Losses and draws</div>
            </div>
        </div>
    );
}
