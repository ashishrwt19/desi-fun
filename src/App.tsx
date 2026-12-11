import React, { useEffect, useState } from 'react';
import { HomeHub } from './components/HomeHub';
import { SurviveHomeApp } from './projects/survive-home';
import { LogKyaKahengeApp } from './projects/log-kya-kahenge';
import { PlanAmbaniWeddingApp } from './projects/plan-ambani-wedding';
import { AutoNegotiatorApp } from './projects/auto-negotiator';
import { GullyCricketApp } from './projects/gully-cricket';
import { SharmajiMeterApp } from './projects/sharmaji-meter';
import { IndianLifeSimApp } from './projects/indian-life-sim';
import { TatkalSpeedrunApp } from './projects/tatkal-speedrun';
import { ShaadiBuffetApp } from './projects/shaadi-buffet';
import { ExamHallSurvivalApp } from './projects/exam-hall-survival';
import { BangaloreTrafficApp } from './projects/bangalore-traffic';
import { sfx } from './audio/sfx';

type AppRoute =
  | 'hub'
  | 'indian-life-sim'
  | 'survive-home'
  | 'log-kya-kahenge'
  | 'spend-ambani'
  | 'auto-negotiator'
  | 'gully-cricket'
  | 'sharmaji-meter'
  | 'tatkal-speedrun'
  | 'shaadi-buffet'
  | 'exam-hall-survival'
  | 'bangalore-traffic';

const VALID_ROUTES: AppRoute[] = [
  'indian-life-sim',
  'survive-home',
  'log-kya-kahenge',
  'spend-ambani',
  'auto-negotiator',
  'gully-cricket',
  'sharmaji-meter',
  'tatkal-speedrun',
  'shaadi-buffet',
  'exam-hall-survival',
  'bangalore-traffic',
];

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '') as AppRoute;
  if (VALID_ROUTES.includes(hash)) {
    return hash;
  }
  return 'hub';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [muted, setMuted] = useState(() => sfx.isMuted());
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('desi-fun-best-survive-home') || '0');
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.location.hash = nextRoute === 'hub' ? '' : `/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleToggleMute = () => {
    const next = sfx.toggleMute();
    setMuted(next);
  };

  const handleUpdateBestScore = (nextScore: number) => {
    setBestScore(nextScore);
    try {
      localStorage.setItem('desi-fun-best-survive-home', String(nextScore));
    } catch {
      // ignore
    }
  };

  const commonProps = {
    muted,
    onToggleMute: handleToggleMute,
    onBackHome: () => navigate('hub'),
  };

  switch (route) {
    case 'indian-life-sim':
      return <IndianLifeSimApp {...commonProps} />;
    case 'survive-home':
      return (
        <SurviveHomeApp
          {...commonProps}
          bestScore={bestScore}
          onUpdateBestScore={handleUpdateBestScore}
        />
      );
    case 'log-kya-kahenge':
      return <LogKyaKahengeApp {...commonProps} />;
    case 'spend-ambani':
      return <PlanAmbaniWeddingApp {...commonProps} />;
    case 'auto-negotiator':
      return <AutoNegotiatorApp {...commonProps} />;
    case 'gully-cricket':
      return <GullyCricketApp {...commonProps} />;
    case 'sharmaji-meter':
      return <SharmajiMeterApp {...commonProps} />;
    case 'tatkal-speedrun':
      return <TatkalSpeedrunApp {...commonProps} />;
    case 'shaadi-buffet':
      return <ShaadiBuffetApp {...commonProps} />;
    case 'exam-hall-survival':
      return <ExamHallSurvivalApp {...commonProps} />;
    case 'bangalore-traffic':
      return <BangaloreTrafficApp {...commonProps} />;
    default:
      return (
        <HomeHub
          bestScore={bestScore}
          muted={muted}
          onToggleMute={handleToggleMute}
          onLaunchGame={(id) => {
            if (VALID_ROUTES.includes(id as AppRoute)) {
              navigate(id as AppRoute);
            }
          }}
        />
      );
  }
};

export default App;
