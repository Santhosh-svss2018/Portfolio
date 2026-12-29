import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import PortfolioVoiceController from '../voice/voiceController.js';

const VoiceContext = createContext(null);

const INITIAL_STATE = {
  isSupported:
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window,
  isEnabled: true,
  status: 'idle',
  currentTrack: null,
  isMuted: false,
  rate: 1.0,
  pitch: 1.0,
  selectedVoiceURI: null,
  voices: [],
  autoplayBlocked: false,
  welcomeStartedOnce: false
};

export function VoiceProvider({ children }) {
  const controllerRef = useRef(null);
  const [voiceState, setVoiceState] = useState(INITIAL_STATE);
  const [isPlayerDismissed, setIsPlayerDismissed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const controller = new PortfolioVoiceController();
    controllerRef.current = controller;

    if (typeof window !== 'undefined') {
      window.portfolioVoiceController = controller;
    }

    const unsubscribe = controller.subscribe((_event, snapshot) => {
      setVoiceState(snapshot);
    });

    setVoiceState(controller.getSnapshot());

    let autoplayTimer = null;
    if (controller.isSupported) {
      autoplayTimer = setTimeout(() => {
        controller.attemptWelcomeAutoplay();
      }, 150);
    }

    const handleUnload = () => {
      controller.stop(false);
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);

    return () => {
      if (autoplayTimer) clearTimeout(autoplayTimer);
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
      unsubscribe();
      controller.destroy();
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      if (typeof window !== 'undefined' && window.portfolioVoiceController === controller) {
        delete window.portfolioVoiceController;
      }
    };
  }, []);

  const play = useCallback((trackId, textOverride = null, options = {}) => {
    controllerRef.current?.play(trackId, textOverride, options);
  }, []);

  const playProject = useCallback((projectId) => {
    setIsPlayerDismissed(false);
    controllerRef.current?.play(projectId);
  }, []);

  const pause = useCallback(() => {
    controllerRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    controllerRef.current?.resume();
  }, []);

  const stop = useCallback((notifyUser = true) => {
    controllerRef.current?.stop(notifyUser);
  }, []);

  const replay = useCallback(() => {
    controllerRef.current?.replay();
  }, []);

  const toggleMute = useCallback(() => {
    controllerRef.current?.toggleMute();
  }, []);

  const setRate = useCallback((rate) => {
    controllerRef.current?.setRate(rate);
  }, []);

  const setPitch = useCallback((pitch) => {
    controllerRef.current?.setPitch(pitch);
  }, []);

  const setVoice = useCallback((voiceURI) => {
    controllerRef.current?.setVoice(voiceURI);
  }, []);

  const resetSettings = useCallback(() => {
    controllerRef.current?.resetSettings();
  }, []);

  const testVoicePreview = useCallback(() => {
    controllerRef.current?.testVoicePreview();
  }, []);

  const openSettings = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
    const controller = controllerRef.current;
    if (controller?.state.currentTrack?.id === 'preview') {
      controller.stop(false);
    }
  }, []);

  const dismissPlayer = useCallback(() => {
    setIsPlayerDismissed(true);
  }, []);

  const value = useMemo(
    () => ({
      ...voiceState,
      isPlayerDismissed,
      isSettingsOpen,
      play,
      playProject,
      pause,
      resume,
      stop,
      replay,
      toggleMute,
      setRate,
      setPitch,
      setVoice,
      resetSettings,
      testVoicePreview,
      openSettings,
      closeSettings,
      dismissPlayer
    }),
    [
      voiceState,
      isPlayerDismissed,
      isSettingsOpen,
      play,
      playProject,
      pause,
      resume,
      stop,
      replay,
      toggleMute,
      setRate,
      setPitch,
      setVoice,
      resetSettings,
      testVoicePreview,
      openSettings,
      closeSettings,
      dismissPlayer
    ]
  );

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return ctx;
}
