import { useEffect, useRef } from 'react';
import { useVoice } from '../context/VoiceContext.jsx';

function SettingsGearIcon({ width = 17, height = 17, className = '' }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className || undefined}
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function VoiceWelcomePanel() {
  const {
    isSupported,
    status,
    currentTrack,
    isMuted,
    autoplayBlocked,
    welcomeStartedOnce,
    play,
    stop,
    toggleMute,
    openSettings
  } = useVoice();

  const isSpeaking = status === 'playing';
  const isPaused = status === 'paused';
  const isCompleted = status === 'completed';
  const currentId = currentTrack ? currentTrack.id : null;
  const isWelcomeSpeaking = currentId === 'welcome' && isSpeaking;
  const isWelcomePaused = currentId === 'welcome' && isPaused;

  const showEnableBtn =
    isSupported && (autoplayBlocked || (!welcomeStartedOnce && !isWelcomeSpeaking && !isWelcomePaused));

  let statusText = 'Interactive Voice Narration';
  if (!isSupported) {
    statusText = 'Voice Narration Not Supported';
  } else if (isWelcomeSpeaking) {
    statusText = 'Speaking Welcome Introduction...';
  } else if (isWelcomePaused) {
    statusText = 'Welcome Narration Paused';
  } else if (autoplayBlocked) {
    statusText = 'Click "Play Welcome Message" to start audio';
  } else if (isSpeaking && currentTrack) {
    statusText = `Narrating: ${currentTrack.title}`;
  } else if (status === 'error') {
    statusText = 'Audio playback error • Click Play to retry';
  } else if (welcomeStartedOnce) {
    statusText = 'Voice Experience Active • Ready';
  }

  let welcomeBtnText = 'Play Welcome';
  if (isWelcomeSpeaking) {
    welcomeBtnText = 'Pause Welcome';
  } else if (isWelcomePaused) {
    welcomeBtnText = 'Resume Welcome';
  } else if (currentId === 'welcome' && isCompleted) {
    welcomeBtnText = 'Replay Welcome';
  }

  const panelClasses = ['voice-welcome-panel'];
  if (isSupported && !showEnableBtn) panelClasses.push('voice-enabled');
  if (isWelcomeSpeaking) panelClasses.push('is-narrating');

  return (
    <aside
      id="voiceWelcomePanel"
      className={panelClasses.join(' ')}
      aria-label="Interactive Voice Welcome Experience"
    >
      <div className="voice-panel-glow" />
      <div className="voice-panel-content">
        <div className="voice-panel-avatar">
          <div className="voice-mic-icon-wrap" id="voiceWelcomeIconWrap">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="voice-icon-pulse"
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </div>
          <div className="voice-avatar-waves" aria-hidden="true">
            <span className="v-wave" />
            <span className="v-wave" />
            <span className="v-wave" />
          </div>
        </div>

        <div className="voice-panel-text">
          <div className="voice-panel-tag">
            <span className="voice-tag-dot" />
            <span className="voice-tag-label" id="voiceWelcomeStatus">
              {statusText}
            </span>
          </div>
          <h2 className="voice-panel-title">Experience This Portfolio With Interactive Voice</h2>
          <p className="voice-panel-desc">
            Listen to spoken introductions of my engineering background, technical achievements, and
            individual project walkthroughs.
          </p>
        </div>

        <div className="voice-panel-actions">
          {isSupported ? (
            <>
              <button
                type="button"
                id="btnEnableVoice"
                className="btn-voice-enable"
                aria-label="Play Welcome Message"
                style={{ display: showEnableBtn ? 'inline-flex' : 'none' }}
                onClick={() => play('welcome')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <span id="btnEnableVoiceText">Play Welcome Message</span>
              </button>

              <div
                id="voiceActiveControls"
                className="voice-active-controls"
                style={{ display: showEnableBtn ? 'none' : 'inline-flex' }}
              >
                <button
                  type="button"
                  id="btnPlayWelcome"
                  className={`btn-voice-ctrl btn-voice-primary${
                    isWelcomeSpeaking || isWelcomePaused ? ' is-active' : ''
                  }`}
                  aria-label="Play welcome narration"
                  onClick={() => play('welcome')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  <span id="btnPlayWelcomeText">{welcomeBtnText}</span>
                </button>

                <button
                  type="button"
                  id="btnStopWelcome"
                  className="btn-voice-ctrl btn-voice-secondary"
                  aria-label="Stop narration"
                  title="Stop"
                  onClick={() => stop()}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                  </svg>
                  <span>Stop</span>
                </button>

                <button
                  type="button"
                  id="btnMuteToggle"
                  className="btn-voice-ctrl btn-voice-secondary"
                  aria-label="Mute or unmute voice"
                  title="Mute/Unmute"
                  onClick={toggleMute}
                >
                  <svg
                    id="muteIconUnmuted"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{ display: isMuted ? 'none' : 'inline-block' }}
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  <svg
                    id="muteIconMuted"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{ display: isMuted ? 'inline-block' : 'none' }}
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                  <span id="muteBtnText">{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>

                <button
                  type="button"
                  id="btnOpenVoiceSettings"
                  className="btn-voice-ctrl btn-voice-icon-only"
                  aria-label="Voice settings"
                  title="Voice Settings"
                  onClick={openSettings}
                >
                  <SettingsGearIcon />
                </button>
              </div>
            </>
          ) : (
            <div
              id="voiceUnsupportedNotice"
              className="voice-unsupported-notice"
              style={{ display: 'inline-flex' }}
            >
              <span>Voice Narration Unavailable</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export function ProjectVoiceButton({ projectId, ariaLabel }) {
  const { isSupported, status, currentTrack, playProject } = useVoice();

  const isCurrent = currentTrack?.id === projectId;
  const isSpeaking = isCurrent && status === 'playing';
  const isPaused = isCurrent && status === 'paused';
  const isCompleted = isCurrent && status === 'completed';

  let btnText = 'Listen to Project';
  if (isSpeaking) btnText = 'Pause Voice';
  else if (isPaused) btnText = 'Resume Voice';
  else if (isCompleted) btnText = 'Replay Voice';

  const classes = ['btn-project-voice'];
  if (isSpeaking) classes.push('playing');
  if (isPaused) classes.push('paused');

  return (
    <button
      type="button"
      className={classes.join(' ')}
      data-project-id={projectId}
      aria-label={ariaLabel}
      disabled={!isSupported}
      title={!isSupported ? 'Voice narration is not supported in this browser' : undefined}
      style={!isSupported ? { opacity: 0.5 } : undefined}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        playProject(projectId);
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
      <span className="voice-btn-text">{btnText}</span>
    </button>
  );
}

function formatRateLabel(rate) {
  return Math.abs(rate - 1.0) < 0.05 ? '1.0x (Normal)' : `${rate.toFixed(2)}x`;
}

function formatPitchLabel(pitch) {
  return Math.abs(pitch - 1.0) < 0.05 ? '1.0 (Normal)' : pitch.toFixed(2);
}

export default function VoiceAssistant() {
  const {
    status,
    currentTrack,
    isMuted,
    rate,
    pitch,
    selectedVoiceURI,
    voices,
    isPlayerDismissed,
    isSettingsOpen,
    play,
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
  } = useVoice();

  const voiceSelectRef = useRef(null);

  useEffect(() => {
    if (!isSettingsOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (voiceSelectRef.current) {
      voiceSelectRef.current.focus();
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeSettings();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsOpen, closeSettings]);

  const isSpeaking = status === 'playing';
  const isPaused = status === 'paused';
  const isCompleted = status === 'completed';
  const hasTrack = !!currentTrack;
  const shouldShowPlayer =
    hasTrack && (isSpeaking || isPaused || isCompleted) && !isPlayerDismissed;

  let playerStatus = 'Select "Play Welcome" or "Listen to Project"';
  if (currentTrack) {
    if (isSpeaking) {
      playerStatus = 'Speaking audio narration...';
    } else if (isPaused) {
      playerStatus = 'Narration paused';
    } else if (isCompleted) {
      playerStatus = 'Narration finished • Ready to replay';
    } else if (status === 'error') {
      playerStatus = 'Playback error • Ready to retry';
    } else if (status === 'stopped') {
      playerStatus = 'Narration stopped • Ready to play';
    } else {
      playerStatus = currentTrack.subtitle || 'Audio ready';
    }
  }

  const handlePlayerPlayPause = () => {
    if (isSpeaking) {
      pause();
    } else if (isPaused) {
      resume();
    } else if (currentTrack) {
      play(currentTrack.id);
    }
  };

  return (
    <>
      <aside
        id="floatingVoicePlayer"
        className={`floating-voice-player${shouldShowPlayer ? ' visible' : ''}${
          isSpeaking ? ' is-speaking' : ''
        }${isPlayerDismissed ? ' dismissed' : ''}`}
        aria-label="Voice Narration Player"
        role="region"
        aria-live="polite"
      >
        <div className="player-container">
          <div className="player-info">
            <div className="player-wave-indicator" aria-hidden="true">
              <span className="bar bar-1" />
              <span className="bar bar-2" />
              <span className="bar bar-3" />
              <span className="bar bar-4" />
            </div>
            <div className="player-text">
              <div className="player-title" id="playerTrackTitle">
                {currentTrack ? currentTrack.title : 'Ready to listen'}
              </div>
              <div className="player-status" id="playerTrackStatus">
                {playerStatus}
              </div>
            </div>
          </div>

          <div className="player-controls">
            <button
              type="button"
              id="playerPlayPauseBtn"
              className="player-btn player-btn-main"
              aria-label={isSpeaking ? 'Pause voice narration' : 'Play voice narration'}
              disabled={!hasTrack}
              onClick={handlePlayerPlayPause}
            >
              <svg
                id="playerPlayIcon"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{ display: isSpeaking ? 'none' : 'block' }}
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              <svg
                id="playerPauseIcon"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{ display: isSpeaking ? 'block' : 'none' }}
              >
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            </button>

            <button
              type="button"
              id="playerReplayBtn"
              className="player-btn"
              aria-label="Replay current narration"
              title="Replay"
              disabled={!hasTrack}
              onClick={replay}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M1 4v6h6" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
            </button>

            <button
              type="button"
              id="playerStopBtn"
              className="player-btn"
              aria-label="Stop narration"
              title="Stop"
              disabled={!isSpeaking && !isPaused}
              onClick={() => stop()}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <rect x="5" y="5" width="14" height="14" rx="2" />
              </svg>
            </button>

            <button
              type="button"
              id="playerMuteBtn"
              className="player-btn"
              aria-label="Mute or unmute voice"
              title="Mute/Unmute"
              onClick={toggleMute}
            >
              <svg
                id="playerMuteIcon"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ display: isMuted ? 'none' : 'inline-block' }}
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <svg
                id="playerUnmuteIcon"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ display: isMuted ? 'inline-block' : 'none' }}
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            </button>

            <button
              type="button"
              id="playerSettingsBtn"
              className="player-btn"
              aria-label="Voice settings"
              title="Voice Settings"
              onClick={openSettings}
            >
              <SettingsGearIcon />
            </button>

            <button
              type="button"
              id="playerCloseBtn"
              className="player-btn player-btn-close"
              aria-label="Minimize voice player"
              title="Minimize"
              onClick={dismissPlayer}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <div
        id="voiceSettingsModal"
        className="voice-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="voiceSettingsTitle"
        style={{ display: isSettingsOpen ? 'flex' : 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            closeSettings();
          }
        }}
      >
        <div className="voice-modal-backdrop" onClick={closeSettings} />
        <div className="voice-modal-content">
          <div className="voice-modal-header">
            <div className="voice-modal-title-group">
              <SettingsGearIcon width={22} height={22} className="voice-modal-icon" />
              <h3 id="voiceSettingsTitle" className="voice-modal-title">
                Voice &amp; Audio Settings
              </h3>
            </div>
            <button
              type="button"
              className="voice-modal-close"
              id="voiceSettingsCloseBtn"
              aria-label="Close voice settings"
              onClick={closeSettings}
            >
              &times;
            </button>
          </div>

          <div className="voice-modal-body">
            <div className="voice-setting-field">
              <label htmlFor="voiceSelect" className="voice-setting-label">
                <span>English Voice</span>
                <span className="voice-label-hint">Curated natural voices prioritized</span>
              </label>
              <select
                ref={voiceSelectRef}
                id="voiceSelect"
                className="voice-select-input"
                value={selectedVoiceURI || ''}
                onChange={(e) => setVoice(e.target.value)}
              >
                {voices.length === 0 ? (
                  <option value="">Default System Voice (English)</option>
                ) : (
                  voices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {`${voice.name} (${voice.lang})${voice.default ? ' — System Default' : ''}`}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="voice-setting-field">
              <div className="voice-slider-header">
                <label htmlFor="voiceRateSlider" className="voice-setting-label">
                  Speaking Speed
                </label>
                <span id="voiceRateValue" className="voice-slider-badge">
                  {formatRateLabel(rate)}
                </span>
              </div>
              <input
                type="range"
                id="voiceRateSlider"
                min="0.75"
                max="1.5"
                step="0.05"
                value={rate}
                className="voice-range-slider"
                onChange={(e) => setRate(parseFloat(e.target.value) || 1.0)}
              />
              <div className="voice-slider-ticks">
                <span>0.75x</span>
                <span>1.0x</span>
                <span>1.25x</span>
                <span>1.5x</span>
              </div>
            </div>

            <div className="voice-setting-field">
              <div className="voice-slider-header">
                <label htmlFor="voicePitchSlider" className="voice-setting-label">
                  Voice Pitch
                </label>
                <span id="voicePitchValue" className="voice-slider-badge">
                  {formatPitchLabel(pitch)}
                </span>
              </div>
              <input
                type="range"
                id="voicePitchSlider"
                min="0.8"
                max="1.2"
                step="0.05"
                value={pitch}
                className="voice-range-slider"
                onChange={(e) => setPitch(parseFloat(e.target.value) || 1.0)}
              />
              <div className="voice-slider-ticks">
                <span>Lower</span>
                <span>Normal (1.0)</span>
                <span>Higher</span>
              </div>
            </div>

            <div className="voice-test-row">
              <button
                type="button"
                id="btnTestVoice"
                className="btn-voice-preview"
                onClick={testVoicePreview}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <span>Preview Voice Sample</span>
              </button>
              <button
                type="button"
                id="btnResetVoiceSettings"
                className="btn-voice-reset"
                onClick={resetSettings}
              >
                Reset to Defaults
              </button>
            </div>
          </div>

          <div className="voice-modal-footer">
            <p className="voice-modal-note">Voice settings persist during your active visit.</p>
            <button
              type="button"
              className="btn-primary"
              id="btnApplyVoiceSettings"
              style={{ padding: '0.6rem 1.4rem', fontSize: '0.88rem' }}
              onClick={closeSettings}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
