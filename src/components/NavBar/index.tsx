import { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useGame } from '../../context/Game';
import { UserCircle2, Settings, Map, Swords } from 'lucide-react';
import { BattlePhase } from '../../hooks/useBattleState';
import { CurrencyBar } from '../CurrencyBar';
import { AnimatePresence } from 'motion/react';
import { ENCOUNTERS } from '../../data/combat';
import { getVisibleEncounters } from '../../game/combat/encounterVisibility';

const shouldShowCurrencyBar = (pathname: string) => {
  return !['/settings'].includes(pathname);
};

export const NavBar = () => {
  const { battle, collectedKrana, completedQuests } = useGame();
  const { outcomePresentationReady } = battle;
  const { pathname } = useLocation();
  const hasVisibleEncounters = useMemo(
    () => getVisibleEncounters(ENCOUNTERS, collectedKrana, completedQuests).length > 0,
    [collectedKrana, completedQuests]
  );
  const battleHidesChrome = Boolean(
    battle.currentEncounter &&
    !(
      battle.phase === BattlePhase.Retreated ||
      (battle.phase === BattlePhase.Defeat && outcomePresentationReady) ||
      (battle.phase === BattlePhase.Victory && outcomePresentationReady)
    )
  );

  return (
    <>
      <AnimatePresence initial={false}>
        {shouldShowCurrencyBar(pathname) && !battleHidesChrome && <CurrencyBar />}
      </AnimatePresence>
      <div className={`nav-container ${battleHidesChrome ? 'hidden' : ''}`}>
        <nav className="nav-bar">
          {hasVisibleEncounters && (
            <NavLink to="/battle/selector" className="nav-item" aria-label="Battle">
              <Swords />
              <label>Battle</label>
            </NavLink>
          )}
          <NavLink to="/" className="nav-item" aria-label="Quests">
            <Map />
            <label>Quests</label>
          </NavLink>
          <NavLink to="/characters" className="nav-item" aria-label="Characters">
            <UserCircle2 />
            <label>Characters</label>
          </NavLink>
          <NavLink to="/settings" className="nav-item" aria-label="Settings">
            <Settings />
            <label>Settings</label>
          </NavLink>
        </nav>
      </div>
    </>
  );
};
