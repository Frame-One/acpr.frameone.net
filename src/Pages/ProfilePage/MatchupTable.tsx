import React from 'react';
import { PageLink, navigate, profileUrl } from '../../Util/Navigation.tsx';
import { CharacterList } from '../ReplayPage/Util/CharacterList.ts';
import { SortableTable, recordColumns } from './SortableTable.tsx';

const getCharacter = (number) => CharacterList[number - 1];

const CharacterName = ({character}) => (
    <span className='character-name'>
        <img src={character.imgUrl} alt='' />
        {character.label}
    </span>
);

export const MatchupTable = ({steamID, year, matchups}) => {
    const getUrl = (row) => profileUrl(steamID, year, {
        character: getCharacter(row.p1Character).value,
        opponent: getCharacter(row.p2Character).value
    });

    const columns = [
        {
            id: 'character',
            label: 'Character',
            value: row => getCharacter(row.p1Character).label,
            render: row => <CharacterName character={getCharacter(row.p1Character)} />
        },
        {
            id: 'opponent',
            label: 'Opponent',
            value: row => getCharacter(row.p2Character).label,
            render: row => (
                <PageLink to={getUrl(row)}>
                    <CharacterName character={getCharacter(row.p2Character)} />
                </PageLink>
            )
        },
        ...recordColumns
    ];

    return (
        <SortableTable
            columns={columns}
            rows={matchups}
            getKey={row => `${row.p1Character}-${row.p2Character}`}
            onRowClick={row => navigate(getUrl(row))}
        />
    );
}
