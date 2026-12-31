import { Link } from '@mui/material';
import React, { useSyncExternalStore } from 'react';

// The page being shown is kept in the query string, so the path never changes.
// Links can be reloaded without any server setup, and relative image paths keep working.

// The default page
export const playersUrl = (name = '') => {
    return name ? `?${new URLSearchParams({page: 'players', name})}` : window.location.pathname;
}

// fields is what to search for, see EmptyFields in QueryConfig.ts
export const replaysUrl = (fields = {}) => {
    const params = new URLSearchParams({page: 'replays'});
    Object.entries<string>(fields).forEach(([name, value]) => {
        if (value.trim()) {
            params.set(name, value);
        }
    });
    return `?${params}`;
}

export const uploadUrl = () => '?page=upload';

// year is '' for all time
export const charactersUrl = (year = '') => {
    return `?${new URLSearchParams({page: 'characters', ...(year && {year})})}`;
}

// details is what's open on the profile: a matchup as {character, opponent}, both two-letter codes,
// or another player as {versus}, a Steam ID
export const profileUrl = (steamID, year = '', details: any = null) => {
    const params = new URLSearchParams({player: steamID});
    if (year) {
        params.set('year', year);
    }
    Object.entries<string>(details || {}).forEach(([name, value]) => params.set(name, value));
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
