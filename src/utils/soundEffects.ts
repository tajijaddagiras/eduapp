import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

export type SoundEffectType = 'correct' | 'wrong' | 'timerWarning' | 'fanfare';

const SOUND_SOURCES: Record<SoundEffectType, number> = {
  correct: require('../../assets/audio/sfx-correct.mp3'),
  wrong: require('../../assets/audio/sfx-wrong.mp3'),
  timerWarning: require('../../assets/audio/sfx-timer-warning.mp3'),
  fanfare: require('../../assets/audio/sfx-fanfare.mp3'),
};

const playerCache: Partial<Record<SoundEffectType, AudioPlayer>> = {};
let audioModeConfigured = false;

const ensureAudioMode = async () => {
  if (audioModeConfigured || Platform.OS === 'web') {
    audioModeConfigured = true;
    return;
  }
  audioModeConfigured = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    });
  } catch (error) {
    console.warn('Gagal mengonfigurasi mode audio:', error);
  }
};

const getOrCreatePlayer = (type: SoundEffectType): AudioPlayer | null => {
  try {
    if (!playerCache[type]) {
      playerCache[type] = createAudioPlayer(SOUND_SOURCES[type]);
    }
    return playerCache[type] ?? null;
  } catch (error) {
    console.warn(`Gagal memuat efek suara "${type}":`, error);
    return null;
  }
};

/**
 * Melakukan preload seluruh berkas efek suara MP3 agar pemutaran instan tanpa jeda.
 */
export const preloadSoundEffects = async () => {
  await ensureAudioMode();
  (Object.keys(SOUND_SOURCES) as SoundEffectType[]).forEach((key) => {
    getOrCreatePlayer(key);
  });
};

/**
 * Memutar efek suara MP3 tertentu dari awal (reset posisi ke 0 detik).
 */
export const playSoundEffect = async (type: SoundEffectType) => {
  try {
    await ensureAudioMode();
    const player = getOrCreatePlayer(type);
    if (!player) return;
    await player.seekTo(0);
    player.play();
  } catch (error) {
    // Abaikan error pemutaran (misal kebijakan autoplay browser) agar alur kuis tidak terganggu
    console.warn(`Gagal memutar efek suara "${type}":`, error);
  }
};

export const playCorrectSound = () => playSoundEffect('correct');
export const playWrongSound = () => playSoundEffect('wrong');
export const playTimerWarningSound = () => playSoundEffect('timerWarning');
export const playFanfareSound = () => playSoundEffect('fanfare');

