/**
 * RESENHA DO LUKINHAS — Player de Áudio Real (HTML5 Audio + Web Audio Analyser)
 * --------------------------------------------------------------------------
 * Reproduz os blocos oficiais em MP3 armazenados localmente em assets/audio/.
 * Em http(s):// usa AnalyserNode para visualizar as frequências reais;
 * em file:// toca direto pelo HTMLAudioElement sem mutar por CORS opaco.
 */

(function (global) {
  "use strict";

  class PagodeAudioEngine {
    constructor() {
      this.audio = new Audio();
      this.audio.preload = "metadata";
      this.volume = 0.78;
      this.audio.volume = this.volume;

      this.currentTrack = null;
      this.loadedSrc = "";

      this.ctx = null;
      this.sourceNode = null;
      this.analyser = null;
      this.analyserDisabled = false;

      this.stateCallbacks = new Set();
      this.timeCallbacks = new Set();
      this.endedCallbacks = new Set();
      this.errorCallbacks = new Set();

      this._bindAudioEvents();
    }

    _bindAudioEvents() {
      const emitState = () => {
        const playing = this.isPlaying();
        this.stateCallbacks.forEach((cb) => cb(playing, this.currentTrack));
      };

      const emitTime = () => {
        this.timeCallbacks.forEach((cb) => cb(this.getCurrentTime(), this.getDuration()));
      };

      this.audio.addEventListener("play", emitState);
      this.audio.addEventListener("playing", emitState);
      this.audio.addEventListener("pause", emitState);
      this.audio.addEventListener("waiting", emitState);
      this.audio.addEventListener("loadedmetadata", emitTime);
      this.audio.addEventListener("durationchange", emitTime);
      this.audio.addEventListener("timeupdate", emitTime);

      this.audio.addEventListener("ended", () => {
        emitState();
        this.endedCallbacks.forEach((cb) => cb(this.currentTrack));
      });

      this.audio.addEventListener("error", () => {
        emitState();
        const err = this.audio.error;
        this.errorCallbacks.forEach((cb) => cb(err, this.currentTrack));
      });
    }

    _ensureAnalyser() {
      if (this.analyser || this.analyserDisabled) return;

      // Em file://, createMediaElementSource no Chromium silencia o áudio por origem opaca.
      if (global.location && global.location.protocol === "file:") {
        this.analyserDisabled = true;
        return;
      }

      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) {
        this.analyserDisabled = true;
        return;
      }

      try {
        this.ctx = new AudioCtx();
        this.sourceNode = this.ctx.createMediaElementSource(this.audio);
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.78;

        this.sourceNode.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      } catch (_err) {
        this.analyser = null;
        this.analyserDisabled = true;
      }
    }

    onStateChange(callback) {
      this.stateCallbacks.add(callback);
      return () => this.stateCallbacks.delete(callback);
    }

    onTimeUpdate(callback) {
      this.timeCallbacks.add(callback);
      return () => this.timeCallbacks.delete(callback);
    }

    onEnded(callback) {
      this.endedCallbacks.add(callback);
      return () => this.endedCallbacks.delete(callback);
    }

    onError(callback) {
      this.errorCallbacks.add(callback);
      return () => this.errorCallbacks.delete(callback);
    }

    loadTrack(trackConfig) {
      if (!trackConfig) return;
      this.currentTrack = trackConfig;

      const nextSrc = trackConfig.audioSrc || "";
      if (nextSrc && nextSrc !== this.loadedSrc) {
        this.loadedSrc = nextSrc;
        this.audio.src = nextSrc;
        this.audio.load();
      }
    }

    play(trackConfig) {
      if (trackConfig) {
        this.loadTrack(trackConfig);
      }
      if (!this.loadedSrc) return false;

      this._ensureAnalyser();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }

      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          this.errorCallbacks.forEach((cb) => cb(err, this.currentTrack));
        });
      }
      return true;
    }

    pause() {
      this.audio.pause();
    }

    toggle(trackConfig) {
      const switchingTrack =
        Boolean(trackConfig && trackConfig.audioSrc && trackConfig.audioSrc !== this.loadedSrc);

      if (this.isPlaying() && !switchingTrack) {
        this.pause();
        return false;
      }
      return this.play(trackConfig);
    }

    isPlaying() {
      return Boolean(this.audio && !this.audio.paused && !this.audio.ended);
    }

    setVolume(val) {
      const clamped = Math.max(0, Math.min(1, Number(val) || 0));
      this.volume = clamped;
      this.audio.volume = clamped;
    }

    getCurrentTime() {
      return Number.isFinite(this.audio.currentTime) ? this.audio.currentTime : 0;
    }

    getDuration() {
      return Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
    }

    seek(seconds) {
      const duration = this.getDuration();
      if (!duration) return;
      const target = Math.max(0, Math.min(duration, Number(seconds) || 0));
      this.audio.currentTime = target;
    }

    seekRatio(ratio) {
      const duration = this.getDuration();
      if (!duration) return;
      const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
      this.audio.currentTime = clamped * duration;
    }

    getFrequencyData(targetArray) {
      if (!this.isPlaying() || !targetArray) {
        return false;
      }

      if (this.analyser) {
        this.analyser.getByteFrequencyData(targetArray);
        return true;
      }

      // Fallback visual para file:// onde AnalyserNode fica indisponível
      const t = this.getCurrentTime();
      const len = targetArray.length;
      for (let i = 0; i < len; i++) {
        const wave =
          0.52 +
          0.26 * Math.sin(t * 7.5 + i * 0.55) +
          0.2 * Math.cos(t * 13.0 - i * 0.35);
        targetArray[i] = Math.max(24, Math.min(255, Math.round(wave * 215)));
      }
      return true;
    }
  }

  global.PagodeAudioEngine = new PagodeAudioEngine();
})(window);
