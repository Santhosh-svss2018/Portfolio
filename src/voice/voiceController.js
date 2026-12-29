/**
 * ============================================================================
 * PORTFOLIO VOICE CONTROLLER (ES MODULE)
 * Manages Web Speech API synthesis, natural voice selection, segmentation,
 * stall recovery, autoplay detection, and clean lifecycle teardown for React.
 * ============================================================================
 */

import PORTFOLIO_VOICE_DATA from '../data/voiceData.js';

export default class PortfolioVoiceController {
  constructor() {
    this.isSupported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      'SpeechSynthesisUtterance' in window;
    this.synth = this.isSupported ? window.speechSynthesis : null;

    this.state = {
      isEnabled: true,
      status: 'idle', // 'idle' | 'playing' | 'paused' | 'completed' | 'stopped' | 'error'
      currentTrack: null, // { id, title, subtitle, text }
      isMuted: false,
      rate: 1.0,
      pitch: 1.0,
      selectedVoiceURI: null,
      voices: [],
      autoplayBlocked: false,
      welcomeStartedOnce: false
    };

    this.activeUtterance = null;
    this.sessionId = 0;
    this.currentSegments = [];
    this.currentSegmentIndex = 0;
    this.segmentTimeout = null;
    this.playDelayTimeout = null;
    this.resumeCheckTimeout = null;
    this.stallTimer = null;
    this.autoplayCheckTimer = null;
    this.welcomeAutoplayAttempted = false;
    this.listeners = new Set();
    this.voicesChangedHandler = null;
    this.destroyed = false;

    this.initSettings();
    if (this.isSupported) {
      this.initVoices();
    }
  }

  getSnapshot() {
    return {
      isSupported: this.isSupported,
      ...this.state
    };
  }

  initSettings() {
    try {
      const savedVoice = localStorage.getItem('portfolio_voice_uri');
      const savedRate = localStorage.getItem('portfolio_voice_rate');
      const savedPitch = localStorage.getItem('portfolio_voice_pitch');

      if (savedVoice) this.state.selectedVoiceURI = savedVoice;
      if (savedRate) this.state.rate = parseFloat(savedRate) || 1.0;
      if (savedPitch) this.state.pitch = parseFloat(savedPitch) || 1.0;
    } catch (err) {
      console.warn('[VoiceController] Storage access restricted:', err);
    }
  }

  initVoices() {
    const updateVoices = () => {
      if (this.destroyed || !this.synth) return;
      const allVoices = this.synth.getVoices() || [];
      const englishVoices = allVoices.filter(
        (v) => v.lang && v.lang.toLowerCase().startsWith('en')
      );
      this.state.voices = englishVoices.length > 0 ? englishVoices : allVoices;

      if (!this.state.selectedVoiceURI && this.state.voices.length > 0) {
        const naturalVoice = this.pickBestEnglishVoice(this.state.voices);
        if (naturalVoice) {
          this.state.selectedVoiceURI = naturalVoice.voiceURI;
        }
      }
      this.notify('voiceschanged', { voices: this.state.voices });
    };

    this.voicesChangedHandler = updateVoices;
    updateVoices();

    if (typeof this.synth.addEventListener === 'function') {
      this.synth.addEventListener('voiceschanged', updateVoices);
    } else if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = updateVoices;
    }
  }

  pickBestEnglishVoice(voices) {
    if (!voices || voices.length === 0) return null;

    const naturalKeywords = [
      /natural/i,
      /neural/i,
      /online/i,
      /google us english/i,
      /google uk english/i,
      /google/i,
      /samantha/i,
      /daniel/i,
      /karen/i,
      /serena/i,
      /jenny/i,
      /aria/i,
      /guy/i
    ];

    for (const regex of naturalKeywords) {
      const found = voices.find((v) => regex.test(v.name));
      if (found) return found;
    }

    return (
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang === 'en-GB') ||
      voices[0]
    );
  }

  getSelectedVoice() {
    if (!this.state.voices || this.state.voices.length === 0) return null;
    if (this.state.selectedVoiceURI) {
      const match = this.state.voices.find(
        (v) => v.voiceURI === this.state.selectedVoiceURI
      );
      if (match) return match;
    }
    return this.pickBestEnglishVoice(this.state.voices);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(event, payload = {}) {
    if (this.destroyed) return;
    const snapshot = { ...this.getSnapshot(), ...payload };
    this.listeners.forEach((fn) => {
      try {
        fn(event, snapshot);
      } catch (err) {
        console.error('[VoiceController] Listener error:', err);
      }
    });
  }

  /**
   * Splits long narration text into natural segments at sentence boundaries (. ! ?).
   * Prevents browser speech synthesis 15-second timeouts, network TTS dropouts,
   * and audio buffering freezes.
   */
  splitTextIntoSegments(text, maxChars = 160) {
    if (!text || typeof text !== 'string') return [];
    const rawSegments = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [text];
    const segments = [];

    for (const raw of rawSegments) {
      const trimmed = raw.trim();
      if (!trimmed) continue;

      if (trimmed.length > maxChars) {
        const clauseMatches = trimmed.match(/[^,;:]+[,;:]+(?:\s+|$)|[^,;:]+$/g);
        if (clauseMatches && clauseMatches.length > 1) {
          let buffer = '';
          for (const clause of clauseMatches) {
            const cTrim = clause.trim();
            if (!cTrim) continue;
            if (buffer && buffer.length + cTrim.length + 1 > maxChars) {
              segments.push(buffer);
              buffer = cTrim;
            } else {
              buffer = buffer ? `${buffer} ${cTrim}` : cTrim;
            }
          }
          if (buffer) segments.push(buffer);
        } else {
          const words = trimmed.split(/\s+/);
          let buffer = '';
          for (const w of words) {
            if (buffer && buffer.length + w.length + 1 > maxChars) {
              segments.push(buffer);
              buffer = w;
            } else {
              buffer = buffer ? `${buffer} ${w}` : w;
            }
          }
          if (buffer) segments.push(buffer);
        }
      } else {
        segments.push(trimmed);
      }
    }
    return segments.length > 0 ? segments : [text.trim()];
  }

  clearAllTimers() {
    if (this.segmentTimeout) {
      clearTimeout(this.segmentTimeout);
      this.segmentTimeout = null;
    }
    if (this.playDelayTimeout) {
      clearTimeout(this.playDelayTimeout);
      this.playDelayTimeout = null;
    }
    if (this.resumeCheckTimeout) {
      clearTimeout(this.resumeCheckTimeout);
      this.resumeCheckTimeout = null;
    }
    this.clearStallTimer();
    if (this.autoplayCheckTimer) {
      clearTimeout(this.autoplayCheckTimer);
      this.autoplayCheckTimer = null;
    }
  }

  clearStallTimer() {
    if (this.stallTimer) {
      clearTimeout(this.stallTimer);
      this.stallTimer = null;
    }
  }

  startStallTimer(segmentText, index, sessionId) {
    this.clearStallTimer();
    const safeRate = Math.max(0.7, this.state.rate || 1.0);
    const estimatedMs = Math.max(
      9000,
      Math.ceil((segmentText.length / 7) * (1 / safeRate) * 1000) + 7000
    );

    this.stallTimer = setTimeout(() => {
      if (this.destroyed || sessionId !== this.sessionId || this.state.status !== 'playing') {
        return;
      }
      console.warn(
        `[VoiceController] Speech stall detected on segment ${index} for "${this.state.currentTrack?.id}". Recovering...`
      );
      this.onSegmentEnd(index, sessionId);
    }, estimatedMs);
  }

  attemptWelcomeAutoplay() {
    if (this.destroyed || this.welcomeAutoplayAttempted) return;
    this.welcomeAutoplayAttempted = true;

    if (!this.isSupported || !this.synth) {
      this.notify('unsupported');
      return;
    }

    this.play('welcome', null, { isAutoplay: true });
  }

  play(trackId, textOverride = null, options = {}) {
    if (this.destroyed) return;
    if (!this.isSupported || !this.synth) {
      this.notify('unsupported');
      return;
    }

    const isAutoplay = !!options.isAutoplay;

    const trackData = PORTFOLIO_VOICE_DATA[trackId] || {
      id: trackId,
      title: trackId,
      subtitle: 'Voice Narration',
      text: textOverride || ''
    };

    const narrationText = textOverride || trackData.text;
    if (!narrationText) {
      console.warn('[VoiceController] No text provided for track:', trackId);
      return;
    }

    if (!isAutoplay) {
      this.state.autoplayBlocked = false;
    }

    if (
      !isAutoplay &&
      !options.forceRestart &&
      this.state.currentTrack &&
      this.state.currentTrack.id === trackId
    ) {
      if (this.state.status === 'playing') {
        this.pause();
        return;
      } else if (this.state.status === 'paused') {
        this.resume();
        return;
      }
    }

    this.stop(false);

    const currentSession = ++this.sessionId;
    const segments = this.splitTextIntoSegments(narrationText);
    this.currentSegments = segments;
    this.currentSegmentIndex = options.startSegmentIndex || 0;
    this.state.currentTrack = trackData;
    this.state.status = 'idle';

    this.playDelayTimeout = setTimeout(() => {
      this.playDelayTimeout = null;
      if (this.destroyed || currentSession !== this.sessionId) return;
      this.playSegment(this.currentSegmentIndex, isAutoplay);
    }, 40);
  }

  playSegment(index, isAutoplay = false) {
    if (this.destroyed || !this.isSupported || !this.synth) return;
    const sessionId = this.sessionId;

    if (index >= this.currentSegments.length) {
      this.state.status = 'completed';
      this.activeUtterance = null;
      if (window.__portfolioUtterances) window.__portfolioUtterances.clear();
      window.__portfolioActiveUtterance = null;
      this.clearAllTimers();
      this.notify('end', { track: this.state.currentTrack });
      return;
    }

    this.currentSegmentIndex = index;
    const segmentText = this.currentSegments[index];

    try {
      const utterance = new SpeechSynthesisUtterance(segmentText);
      const voice = this.getSelectedVoice();
      if (voice) utterance.voice = voice;

      utterance.rate = Math.max(0.7, Math.min(1.6, this.state.rate));
      utterance.pitch = Math.max(0.7, Math.min(1.3, this.state.pitch));
      utterance.volume = this.state.isMuted ? 0 : 1;

      utterance._sessionId = sessionId;
      utterance._segmentIndex = index;
      utterance._hasEnded = false;

      this.activeUtterance = utterance;
      window.__portfolioActiveUtterance = utterance;
      if (!window.__portfolioUtterances) {
        window.__portfolioUtterances = new Set();
      }
      window.__portfolioUtterances.add(utterance);

      utterance.onstart = () => {
        if (this.destroyed || utterance._sessionId !== this.sessionId || utterance._hasEnded) {
          return;
        }

        if (this.autoplayCheckTimer) {
          clearTimeout(this.autoplayCheckTimer);
          this.autoplayCheckTimer = null;
        }

        this.state.status = 'playing';
        this.state.autoplayBlocked = false;
        if (this.state.currentTrack && this.state.currentTrack.id === 'welcome') {
          this.state.welcomeStartedOnce = true;
        }

        this.startStallTimer(segmentText, index, sessionId);

        if (index === 0) {
          this.notify('start', { track: this.state.currentTrack });
        } else {
          this.notify('segmentstart', {
            track: this.state.currentTrack,
            segmentIndex: index
          });
        }
      };

      utterance.onpause = () => {
        if (this.destroyed || utterance._sessionId !== this.sessionId) return;
        this.state.status = 'paused';
        this.clearStallTimer();
        this.notify('pause', { track: this.state.currentTrack });
      };

      utterance.onresume = () => {
        if (this.destroyed || utterance._sessionId !== this.sessionId) return;
        this.state.status = 'playing';
        this.startStallTimer(segmentText, index, sessionId);
        this.notify('resume', { track: this.state.currentTrack });
      };

      utterance.onend = () => {
        utterance._hasEnded = true;
        if (this.destroyed || utterance._sessionId !== this.sessionId) return;
        this.clearStallTimer();
        if (window.__portfolioUtterances) {
          window.__portfolioUtterances.delete(utterance);
        }
        this.onSegmentEnd(index, sessionId, isAutoplay);
      };

      utterance.onerror = (e) => {
        utterance._hasEnded = true;
        if (this.destroyed || utterance._sessionId !== this.sessionId) return;
        this.clearStallTimer();
        if (window.__portfolioUtterances) {
          window.__portfolioUtterances.delete(utterance);
        }

        console.warn(
          `[VoiceController] Speech error on segment ${index} (${e.error}) for track:`,
          this.state.currentTrack?.id
        );

        if (e.error === 'canceled' || e.error === 'interrupted') {
          this.state.status = 'stopped';
          this.notify('stop', { track: this.state.currentTrack });
        } else if (e.error === 'not-allowed' || isAutoplay) {
          console.info(
            '[VoiceController] Autoplay restricted by browser policy. Displaying "Play Welcome Message" button.'
          );
          this.state.status = 'idle';
          this.state.autoplayBlocked = true;
          this.notify('autoplayblocked', { track: this.state.currentTrack });
        } else {
          console.error('[VoiceController] Speech synthesis error:', e.error);
          this.state.status = 'error';
          this.notify('error', { error: e.error, track: this.state.currentTrack });
        }
      };

      if (isAutoplay && index === 0) {
        this.autoplayCheckTimer = setTimeout(() => {
          this.autoplayCheckTimer = null;
          if (
            !this.destroyed &&
            this.state.status !== 'playing' &&
            !this.state.welcomeStartedOnce
          ) {
            try {
              this.synth.cancel();
            } catch {
              // ignore browser cancel errors
            }
            this.state.status = 'idle';
            this.state.autoplayBlocked = true;
            this.notify('autoplayblocked', { track: this.state.currentTrack });
          }
        }, 900);
      }

      this.synth.speak(utterance);
    } catch (err) {
      console.error('[VoiceController] Failed to play utterance segment:', err);
      if (isAutoplay) {
        this.state.status = 'idle';
        this.state.autoplayBlocked = true;
        this.notify('autoplayblocked', { track: this.state.currentTrack });
      } else {
        this.state.status = 'error';
        this.notify('error', { error: err.message, track: this.state.currentTrack });
      }
    }
  }

  onSegmentEnd(index, sessionId, isAutoplay = false) {
    if (this.destroyed || sessionId !== this.sessionId) return;
    if (this.state.status === 'stopped' || this.state.status === 'error') return;

    const nextIndex = index + 1;
    if (nextIndex < this.currentSegments.length) {
      this.segmentTimeout = setTimeout(() => {
        this.segmentTimeout = null;
        if (this.destroyed || sessionId !== this.sessionId) return;
        this.playSegment(nextIndex, isAutoplay);
      }, 25);
    } else {
      this.state.status = 'completed';
      this.activeUtterance = null;
      if (window.__portfolioUtterances) window.__portfolioUtterances.clear();
      window.__portfolioActiveUtterance = null;
      this.clearAllTimers();
      this.notify('end', { track: this.state.currentTrack });
    }
  }

  pause() {
    if (this.destroyed || !this.isSupported || !this.synth) return;
    if (this.state.status === 'playing') {
      this.clearStallTimer();
      if (this.segmentTimeout) {
        clearTimeout(this.segmentTimeout);
        this.segmentTimeout = null;
      }
      try {
        this.synth.pause();
      } catch (e) {
        console.warn('[VoiceController] Pause error:', e);
      }
      this.state.status = 'paused';
      this.notify('pause', { track: this.state.currentTrack });
    }
  }

  resume() {
    if (this.destroyed || !this.isSupported || !this.synth) return;
    if (this.state.status === 'paused') {
      this.state.status = 'playing';
      this.notify('resume', { track: this.state.currentTrack });

      try {
        if (this.synth.paused) {
          this.synth.resume();
        } else {
          this.playSegment(this.currentSegmentIndex);
        }
      } catch (e) {
        console.warn('[VoiceController] Resume error, replaying segment:', e);
        this.playSegment(this.currentSegmentIndex);
      }

      if (this.resumeCheckTimeout) {
        clearTimeout(this.resumeCheckTimeout);
      }
      this.resumeCheckTimeout = setTimeout(() => {
        this.resumeCheckTimeout = null;
        if (
          !this.destroyed &&
          this.state.status === 'playing' &&
          !this.synth.speaking &&
          !this.synth.paused
        ) {
          console.info(
            '[VoiceController] Resume did not restart audio, recovering segment:',
            this.currentSegmentIndex
          );
          this.playSegment(this.currentSegmentIndex);
        }
      }, 250);
    } else if (
      this.state.currentTrack &&
      (this.state.status === 'stopped' || this.state.status === 'completed')
    ) {
      this.play(this.state.currentTrack.id);
    }
  }

  stop(notifyUser = true) {
    if (!this.isSupported || !this.synth) return;
    this.sessionId++;
    this.clearAllTimers();

    try {
      this.synth.cancel();
    } catch (e) {
      console.warn('[VoiceController] Cancel error:', e);
    }

    this.activeUtterance = null;
    if (window.__portfolioUtterances) {
      window.__portfolioUtterances.clear();
    }
    window.__portfolioActiveUtterance = null;
    this.currentSegments = [];
    this.currentSegmentIndex = 0;
    this.state.status = 'stopped';

    if (notifyUser) {
      this.notify('stop', { track: this.state.currentTrack });
    }
  }

  replay() {
    if (this.destroyed) return;
    if (this.state.currentTrack) {
      this.play(this.state.currentTrack.id, null, { forceRestart: true });
    }
  }

  toggleMute() {
    if (this.destroyed) return;
    this.state.isMuted = !this.state.isMuted;
    if (this.isSupported && this.synth) {
      if (this.state.status === 'playing' && this.state.currentTrack) {
        const wasPlaying = this.state.currentTrack.id;
        const currentSeg = this.currentSegmentIndex;
        this.stop(false);
        this.play(wasPlaying, null, {
          startSegmentIndex: currentSeg,
          forceRestart: true
        });
      }
    }
    this.notify('mute', { isMuted: this.state.isMuted });
  }

  setRate(rate) {
    if (this.destroyed) return;
    this.state.rate = rate;
    try {
      localStorage.setItem('portfolio_voice_rate', rate.toString());
    } catch {
      // ignore storage errors
    }
    this.notify('settingschange');
  }

  setPitch(pitch) {
    if (this.destroyed) return;
    this.state.pitch = pitch;
    try {
      localStorage.setItem('portfolio_voice_pitch', pitch.toString());
    } catch {
      // ignore storage errors
    }
    this.notify('settingschange');
  }

  setVoice(voiceURI) {
    if (this.destroyed) return;
    this.state.selectedVoiceURI = voiceURI;
    try {
      localStorage.setItem('portfolio_voice_uri', voiceURI);
    } catch {
      // ignore storage errors
    }
    this.notify('settingschange');
  }

  resetSettings() {
    if (this.destroyed) return;
    this.setRate(1.0);
    this.setPitch(1.0);
    const defaultVoice = this.pickBestEnglishVoice(this.state.voices);
    if (defaultVoice) {
      this.setVoice(defaultVoice.voiceURI);
    }
  }

  testVoicePreview() {
    if (this.destroyed) return;
    const sampleText =
      "Hello! This is a preview of the interactive voice narration for Santhosh's developer portfolio.";
    this.play('preview', sampleText);
  }

  destroy() {
    this.destroyed = true;
    this.stop(false);
    this.listeners.clear();
    if (this.synth && this.voicesChangedHandler) {
      if (typeof this.synth.removeEventListener === 'function') {
        this.synth.removeEventListener('voiceschanged', this.voicesChangedHandler);
      } else if (this.synth.onvoiceschanged === this.voicesChangedHandler) {
        this.synth.onvoiceschanged = null;
      }
      this.voicesChangedHandler = null;
    }
  }
}
