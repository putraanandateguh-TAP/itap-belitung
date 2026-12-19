// Pemutar musik latar identitas situs — dipulihkan dari situs lama,
// diperbaiki Fase 2 (19 Des 2026). Musik DILARANG dihapus.
// Perilaku dasar meniru pemutar asli: loop, preload 'none', fade-in
// 1500 ms, preferensi localStorage 'itap_music'. Pemutaran HANYA dimulai
// dari interaksi pengguna (patuh kebijakan autoplay): bila preferensi
// tersimpan 'on', musik mulai pada interaksi pertama pengguna di mana
// pun, bukan otomatis saat load. Di Android/Chrome, play() di dalam
// handler klik memenuhi syarat user-activation; tidak ada autoplay paksa.
//
// Perbaikan Fase 2:
// - Satu instance Audio bersama (module singleton + hitung mount):
//   remount header/navigasi SPA tidak membuat pemutar dobel, dan musik
//   tidak putus antar halaman (komponen ada di layout persisten).
// - State tombol disinkronkan dari event audio asli (play/pause/error),
//   jadi interupsi OS (telepon, media lain) tidak membuat UI bohong.
// - Listener "mulai pada interaksi pertama" dilepas begitu pengguna
//   menekan tombol musik sendiri (sebelumnya: matikan via tombol, lalu
//   klik di mana pun musik menyala lagi melawan preferensi 'off').
// - Volume bisa diatur (slider desktop; di HP pakai tombol volume
//   perangkat), tersimpan di 'itap_music_volume', jadi target fade.
// - Retry setelah gagal muat memanggil audio.load() dulu.
// - MediaSession (kontrol di notifikasi/layar kunci Android) bila ada.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const AUDIO_SRC = "/audio/belitung-bg-64k.mp3";
const STORAGE_KEY = "itap_music";
const VOLUME_KEY = "itap_music_volume";
const DEFAULT_VOLUME = 0.35;
const FADE_MS = 1500;

// Singleton: satu elemen Audio untuk seluruh aplikasi.
let sharedAudio: HTMLAudioElement | null = null;
let mountCount = 0;

function getAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio(AUDIO_SRC);
    sharedAudio.loop = true;
    sharedAudio.preload = "none";
    sharedAudio.volume = 0;
  }
  return sharedAudio;
}

function readStoredPref(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return false;
    // Situs lama menyimpan JSON.stringify('on') -> '"on"'; terima keduanya.
    const value = raw.startsWith('"') ? JSON.parse(raw) : raw;
    return value === "on";
  } catch {
    return false;
  }
}

function storePref(on: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // localStorage tidak tersedia — pemutar tetap jalan untuk sesi ini.
  }
}

function readStoredVolume(): number {
  try {
    const v = Number(window.localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(v) && v > 0 && v <= 1 ? v : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

function storeVolume(v: number) {
  try {
    window.localStorage.setItem(VOLUME_KEY, String(v));
  } catch {
    // abaikan — volume sesi ini tetap berlaku
  }
}

export function MusicPlayer() {
  const fadeRef = useRef<number | null>(null);
  const failedRef = useRef(false);
  const disarmResumeRef = useRef<(() => void) | null>(null);
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const volumeRef = useRef(DEFAULT_VOLUME);
  // Tombol nonaktif sampai komponen ter-mount (hydrate): klik sebelum
  // hydration hilang diam-diam karena handler belum terpasang (19 Nov 2026).
  const [mounted, setMounted] = useState(false);

  const setFailedState = useCallback((v: boolean) => {
    failedRef.current = v;
    setFailed(v);
  }, []);

  const cancelFade = useCallback(() => {
    if (fadeRef.current !== null) {
      cancelAnimationFrame(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  // Fade volume bertahap (seperti aslinya: requestAnimationFrame, 1500 ms).
  const fadeTo = useCallback(
    (to: number, done?: () => void) => {
      const audio = getAudio();
      cancelFade();
      const from = audio.volume;
      const start = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - start) / FADE_MS);
        audio.volume = Math.min(1, Math.max(0, from + (to - from) * k));
        if (k < 1) {
          fadeRef.current = requestAnimationFrame(step);
        } else {
          fadeRef.current = null;
          done?.();
        }
      };
      step();
    },
    [cancelFade],
  );

  const start = useCallback(
    (retry = false) => {
      const audio = getAudio();
      if (!audio.paused) return; // sudah bunyi — jangan dobel
      if (retry) audio.load(); // muat ulang setelah gagal
      audio
        .play()
        .then(() => fadeTo(volumeRef.current))
        .catch((err) => {
          console.warn("iTAP: musik latar gagal diputar", err);
          setFailedState(true);
        });
    },
    [fadeTo, setFailedState],
  );

  const stop = useCallback(() => {
    const audio = getAudio();
    fadeTo(0, () => audio.pause());
  }, [fadeTo]);

  const toggle = useCallback(() => {
    // Pengguna mengambil alih manual: listener resume tidak boleh
    // menyalakan lagi musik yang baru dimatikan.
    disarmResumeRef.current?.();
    const audio = getAudio();
    if (!audio.paused) {
      storePref(false);
      stop();
    } else {
      const wasFailed = failedRef.current;
      setFailedState(false);
      storePref(true);
      start(wasFailed);
    }
  }, [start, stop, setFailedState]);

  const onVolumeChange = useCallback(
    (v: number) => {
      setVolume(v);
      volumeRef.current = v;
      storeVolume(v);
      cancelFade();
      const audio = getAudio();
      if (!audio.paused) audio.volume = v;
    },
    [cancelFade],
  );

  useEffect(() => {
    setMounted(true);
    mountCount += 1;
    const audio = getAudio();
    const storedVolume = readStoredVolume();
    setVolume(storedVolume);
    volumeRef.current = storedVolume;
    setOn(!audio.paused);

    // State mengikuti audio asli, bukan tebakan UI.
    const onPlay = () => { setOn(true); setFailedState(false); };
    const onPause = () => setOn(false);
    const onAudioError = () => {
      console.warn("iTAP: file musik latar gagal dimuat");
      setOn(false);
      setFailedState(true);
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onAudioError);

    // MediaSession: kontrol play/pause dari notifikasi Android.
    try {
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: "Musik latar iTAP Belitung",
          artist: "iTAP Belitung",
        });
        navigator.mediaSession.setActionHandler("play", () => start());
        navigator.mediaSession.setActionHandler("pause", () => stop());
      }
    } catch {
      // MediaSession tidak tersedia — pemutar tetap jalan.
    }

    // Preferensi tersimpan 'on': mulai pada interaksi pertama pengguna
    // (klik/tekan tombol di mana pun), BUKAN autoplay saat load.
    // Klik pada tombol musik sendiri dikecualikan — tombol itu yang mengatur.
    let resumed = false;
    const resumeOnFirstInteraction = (e: Event) => {
      if (resumed) return;
      if (e.target instanceof Element && e.target.closest("[data-music-toggle]")) return;
      resumed = true;
      disarm();
      if (readStoredPref()) start();
    };
    const disarm = () => {
      window.removeEventListener("pointerdown", resumeOnFirstInteraction);
      window.removeEventListener("keydown", resumeOnFirstInteraction);
      if (disarmResumeRef.current === disarm) disarmResumeRef.current = null;
    };
    if (readStoredPref() && audio.paused) {
      disarmResumeRef.current = disarm;
      window.addEventListener("pointerdown", resumeOnFirstInteraction);
      window.addEventListener("keydown", resumeOnFirstInteraction);
    }

    return () => {
      disarm();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onAudioError);
      cancelFade();
      mountCount -= 1;
      // Hanya hentikan bila benar-benar tidak ada pemutar terpasang lagi;
      // remount (mis. StrictMode dev) memakai instance yang sama.
      if (mountCount <= 0) audio.pause();
    };
    // start/stop stabil via useCallback; sengaja hanya saat mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        data-music-toggle
        onClick={toggle}
        disabled={!mounted}
        aria-pressed={on}
        aria-label={
          failed
            ? "Musik latar gagal dimuat — ketuk untuk mencoba lagi"
            : on
              ? "Matikan musik latar"
              : "Putar musik latar"
        }
        title={failed ? "Musik gagal dimuat — ketuk untuk mencoba lagi" : undefined}
        className={`inline-flex h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-turquoise ${
          on ? "bg-turquoise text-surface-dark hover:brightness-110" : "text-ink-on-dark hover:bg-white/10"
        } ${!mounted ? "opacity-60" : ""}`}
      >
        {on ? (
          <Volume2 className="size-5" aria-hidden="true" />
        ) : (
          <VolumeX className="size-5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{failed ? "Musik gagal" : on ? "Musik hidup" : "Musik"}</span>
      </button>
      {/* Slider volume: desktop saja (header HP sempit, kontrol tidak
          boleh menutupi bottom nav; di HP pakai tombol volume perangkat). */}
      {on && (
        <input
          type="range"
          min={0.05}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Volume musik latar"
          className="ml-1 hidden w-20 accent-turquoise md:block"
        />
      )}
    </span>
  );
}
