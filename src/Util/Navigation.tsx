import { Link } from '@mui/material';
import React, { useSyncExternalStore } from 'react';

// The page being shown is kept in the query string, so the path never changes.
// Links can be reloaded without any server setup, and relative image paths keep working.

export const homeUrl = () => window.location.pathname;

export const uploadUrl = () => '?page=upload';

export const playersUrl = (name = '') => {
    const params = new URLSearchParams({page: 'players'});
    if (name) {
        params.set('name', name);
    }
    return `?${params}`;
}

// matchup is {character, opponent}, both two-letter codes
export const profileUrl = (steamID, year = '', matchup: any = null) => {
    const params = new URLSearchParams({player: steamID});
    if (year) {
        params.set('year', year);
    }
    if (matchup) {
        params.set('character', matchup.character);
        params.set('opponent', matchup.opponent);
    }
    return `?${params}`;
}

export const navigate = (url) => {
    const target = new URL(url, window.location.href).href;
    if (target === window.location.href) {
        return;
    }
    window.history.pushState(null, '', target);
    // pushState doesn't fire popstate by itself
    window.dispatchEvent(new PopStateEvent('popstate'));
}

const subscribe = (onChange) => {
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
}

export const useSearchParams = () => {
    const search = useSyncExternalStore(subscribe, () => window.location.search);
    return new URLSearchParams(search);
}

export const PageLink = ({to, children, ...rest}: any) => {
    const onClick = (event: React.MouseEvent) => {
        // Rows can be clickable too, so don't navigate twice
        event.stopPropagation();
        // Leave opening in a new tab or window to the browser
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
            return;
        }
        event.preventDefault();
        navigate(to);
    }

    return (
        <Link href={to} onClick={onClick} {...rest}>
            {children}
        </Link>
    );
}
