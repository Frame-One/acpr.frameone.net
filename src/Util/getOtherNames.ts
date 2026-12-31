// Players who asked not to have their other names listed, by Steam ID.
// This repository is public, so don't write any names here.
export const HIDDEN_OTHER_NAMES = [
    '76561198054391558'
];

export const hidesOtherNames = (steamID) => HIDDEN_OTHER_NAMES.includes(steamID);

// The names a player has used besides the current one. profile is the response of a Profile query.
export const getOtherNames = (steamID, profile) => {
    if (hidesOtherNames(steamID)) {
        return [];
    }
    return profile.names.filter(name => name !== profile.name);
}
