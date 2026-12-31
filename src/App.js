import React, { useLayoutEffect, useRef } from 'react';
import './App.css';
import { AppBar, MenuItem, Typography } from '@mui/material';
import { CharactersPage } from './Pages/CharactersPage/CharactersPage.tsx';
import { PlayersPage } from './Pages/PlayersPage/PlayersPage.tsx';
import { ProfilePage } from './Pages/ProfilePage/ProfilePage.tsx';
import { ReplayPage } from './Pages/ReplayPage/ReplayPage.tsx';
import { UploadPage } from './Pages/UploadPage/UploadPage.tsx';
import { charactersUrl, navigate, playersUrl, replaysUrl, uploadUrl, useSearchParams } from './Util/Navigation.tsx';

const Routes = {
  CHARACTERS: 'CHARACTERS',
  PLAYERS: 'PLAYERS',
  PROFILE: 'PROFILE',
  REPLAY: 'REPLAY',
  UPLOAD: 'UPLOAD',
  FAQ: 'FAQ'
}

const getRoute = (params) => {
  if (params.get('player')) {
    return Routes.PROFILE;
  }

  if (params.get('page') === 'replays') {
    return Routes.REPLAY;
  }

  if (params.get('page') === 'characters') {
    return Routes.CHARACTERS;
  }

  if (params.get('page') === 'upload') {
    return Routes.UPLOAD;
  }

  return Routes.PLAYERS;
}

// '' is all time
const getYear = (params) => {
  const year = params.get('year') || '';
  return /^2\d{3}$/.test(year) ? year : '';
}

function App() {
  const params = useSearchParams();
  const route = getRoute(params);
  const steamID = params.get('player');

  const pageRef = useRef(null);
  const replayScroll = useRef(0);
  // The last search, kept while another page is open. It's null until the replay page is opened.
  const replaySearch = useRef(null);
  if (route === Routes.REPLAY) {
    replaySearch.current = window.location.search;
  }

  // Start every page at the top, except for search results you come back to
  useLayoutEffect(() => {
    pageRef.current.scrollTop = route === Routes.REPLAY ? replayScroll.current : 0;
  }, [route, steamID]);

  const onScroll = (event) => {
    if (route === Routes.REPLAY) {
      replayScroll.current = event.currentTarget.scrollTop;
    }
  }

  const renderPage = () => {
    if (route === Routes.PLAYERS) {
      const name = params.get('name') || '';
      return (
        <PlayersPage key={name} name={name} />
      );
    }

    if (route === Routes.PROFILE) {
      return (
        <ProfilePage
          key={steamID}
          steamID={steamID}
          year={getYear(params)}
          character={params.get('character')}
          opponent={params.get('opponent')}
          versus={params.get('versus')}
        />
      );
    }

    if (route === Routes.CHARACTERS) {
      return (
        <CharactersPage year={getYear(params)} />
      );
    }

    if (route === Routes.UPLOAD) {
      return (
        <UploadPage />
      );
    }

    return null;
  }

  return (
    <div className='app-container'>
      <div className='app-header-container'>
        <AppBar className='app-header-container'>
          <div className='app-bar-content'>
            <div className='app-bar-logo'>
              <MenuItem style={{height: '100%'}} key={Routes.PLAYERS} onClick={() => navigate(playersUrl())}>
                <Typography>
                  ACPR Replays
                </Typography>
              </MenuItem>
            </div>
            <div className='app-bar-button'>
              <MenuItem style={{height: '100%'}} key={Routes.PLAYERS} onClick={() => navigate(playersUrl())}>
                Players
              </MenuItem>
            </div>
            <div className='app-bar-button'>
              <MenuItem style={{height: '100%'}} key={Routes.REPLAY} onClick={() => navigate(replaySearch.current || replaysUrl())}>
                Replays
              </MenuItem>
            </div>
            <div className='app-bar-button'>
              <MenuItem style={{height: '100%'}} key={Routes.CHARACTERS} onClick={() => navigate(charactersUrl())}>
                Characters
              </MenuItem>
            </div>
            <div className='app-bar-button'>
              <MenuItem style={{height: '100%'}} key={Routes.UPLOAD} onClick={() => navigate(uploadUrl())}>
                Upload
              </MenuItem>
            </div>
            <div className='app-bar-button'>
              <MenuItem style={{height: '100%'}} key={Routes.FAQ} onClick={() => window.open('https://github.com/Frame-One/acpr.frameone.net/blob/main/README.md', '_blank')}>
                FAQs
              </MenuItem>
            </div>
          </div>
        </AppBar>
      </div>
      <div className='app-page-container' ref={pageRef} onScroll={onScroll}>
        {/* Stays mounted once opened, so that going back from a profile keeps the search results */}
        {replaySearch.current &&
          <div style={{display: route === Routes.REPLAY ? undefined : 'none'}}>
            <ReplayPage search={replaySearch.current} />
          </div>
        }
        {renderPage()}
      </div>
    </div>
  );
}

export default App;
