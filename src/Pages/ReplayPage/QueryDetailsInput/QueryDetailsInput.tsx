import '../../../App.css';
import { MenuItem, TextField } from '@mui/material';
import React from 'react';
import { CharacterList } from '../Util/CharacterList.ts';
import { Sources } from '../Util/QueryConfig.ts';

// Every field is optional. fields has the same names as EmptyFields.
export const QueryDetailsInput = ({fields, setFields}) => {
    const getProps = (name) => ({
        value: fields[name],
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => setFields({...fields, [name]: event.target.value}),
        InputLabelProps: {shrink: true}
    });

    const renderSelect = (name, label, emptyLabel, options) => (
        <TextField select label={label} SelectProps={{displayEmpty: true}} {...getProps(name)}>
            <MenuItem value=''>{emptyLabel}</MenuItem>
            {options.map(option => (
                <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
            ))}
        </TextField>
    );

    // The browser would otherwise accept years with more than four digits
    const renderDate = (name, label) => (
        <TextField type='date' label={label} inputProps={{max: '9999-12-31'}} {...getProps(name)} />
    );

    const renderPlayer = (number) => (
        <div role='group' aria-label={`Player ${number}`}>
            <div className='section-label'>
                Player {number}:
            </div>
            <div className='search-fields'>
                <TextField label='Name or Steam ID' {...getProps(`p${number}`)} />
                {renderSelect(`p${number}Character`, 'Character', 'Any', CharacterList)}
            </div>
        </div>
    );

    return (
        <div>
            {renderPlayer(1)}
            {renderPlayer(2)}
            <div className='section-label'>
                Dates (local) and source:
            </div>
            <div className='search-fields'>
                {renderDate('from', 'From')}
                {renderDate('to', 'To')}
                {renderSelect('source', 'Source', 'Everything', Sources)}
            </div>
        </div>
    );
}
