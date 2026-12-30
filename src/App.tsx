import { useEffect, useState } from 'react';
import { type PrankSoundId } from './audio/prankAudio';
import { PrankLaunchScreen } from './components/PrankLaunchScreen';
import { AndroidStudioKit } from './components/AndroidStudioKit';

type AppView = 'prank' | 'kit';

export default function App() {
  // Automatically launch directly into the animated prank screen on open
  const [view, setView] = useState<AppView>('prank');
  const [selectedSound, setSelectedSound] = useState<PrankSoundId>('boing');
  const [requestFullscreenOnOpen, setRequestFullscreenOnOpen] = useState(false);

  // Sync browser back button so Back exits the prank cleanly just like Android back navigation
  useEffect(() => {
    const handlePopState = () => {
      if (view === 'prank') {
        setView('kit');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [view]);

  const handleExitPrank = () => {
    setRequestFullscreenOnOpen(false);
    setView('kit');
  };

  const handleLaunchPrank = (fullscreen: boolean) => {
    setRequestFullscreenOnOpen(fullscreen);
    window.history.pushState({ screen: 'prank' }, '', '#prank');
    setView('prank');
  };

  if (view === 'prank') {
    return (
      <PrankLaunchScreen
        selectedSound={selectedSound}
        onSelectSound={setSelectedSound}
        onExit={handleExitPrank}
        autoFullscreenRequest={requestFullscreenOnOpen}
      />
    );
  }

  return (
    <AndroidStudioKit
      selectedSound={selectedSound}
      onSelectSound={setSelectedSound}
      onLaunchPrank={handleLaunchPrank}
    />
  );
}
