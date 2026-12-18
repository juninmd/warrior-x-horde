import { QualityManager } from './quality';

interface GameSettings {
  hapticsEnabled: boolean;
  masterVolume: number;
  quality: 'auto' | 'low' | 'high';
  soundEnabled: boolean;
  highContrastEnabled: boolean;
}

export class SettingsManager {
  private static instance: SettingsManager;
  private settings: GameSettings;

  private constructor() {
    this.settings = this.loadSettings();
    // Apply quality immediately on load
    QualityManager.getInstance().setQuality(this.settings.quality);
    if (this.settings.highContrastEnabled) {
      document.body.classList.add('high-contrast');
    }
  }

  public static getInstance(): SettingsManager {
    if (!SettingsManager.instance) {
      SettingsManager.instance = new SettingsManager();
    }
    return SettingsManager.instance;
  }

  private loadSettings(): GameSettings {
    const defaults = this.defaultSettings();
    try {
      const stored = localStorage.getItem('crowdRunnerSettings');
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults;
        const raw = parsed as Partial<Record<keyof GameSettings, unknown>>;
        const quality = raw.quality === 'auto' || raw.quality === 'low' || raw.quality === 'high'
          ? raw.quality
          : defaults.quality;
        return {
          hapticsEnabled: typeof raw.hapticsEnabled === 'boolean' ? raw.hapticsEnabled : defaults.hapticsEnabled,
          masterVolume: typeof raw.masterVolume === 'number' && Number.isFinite(raw.masterVolume)
            ? Math.min(1, Math.max(0, raw.masterVolume))
            : defaults.masterVolume,
          quality,
          soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : defaults.soundEnabled,
          highContrastEnabled: typeof raw.highContrastEnabled === 'boolean' ? raw.highContrastEnabled : defaults.highContrastEnabled,
        };
      }
    } catch (e) {
      console.warn('Failed to load settings', e);
    }
    return defaults;
  }

  private defaultSettings(): GameSettings {
    return {
      hapticsEnabled: true,
      masterVolume: 1.0,
      quality: 'auto',
      soundEnabled: true,
      highContrastEnabled: false
    };
  }

  public saveSettings(): void {
    try {
      localStorage.setItem('crowdRunnerSettings', JSON.stringify(this.settings));
    } catch (e) {
      console.warn('Failed to save settings', e);
    }
  }

  get hapticsEnabled(): boolean { return this.settings.hapticsEnabled; }
  set hapticsEnabled(v: boolean) { this.settings.hapticsEnabled = v; this.saveSettings(); }

  get quality(): 'auto' | 'low' | 'high' { return this.settings.quality; }
  set quality(v: 'auto' | 'low' | 'high') {
    this.settings.quality = v;
    QualityManager.getInstance().setQuality(v);
    this.saveSettings();
  }

  get soundEnabled(): boolean { return this.settings.soundEnabled; }
  set soundEnabled(v: boolean) { this.settings.soundEnabled = v; this.saveSettings(); }

  get highContrastEnabled(): boolean { return this.settings.highContrastEnabled; }
  set highContrastEnabled(v: boolean) {
    this.settings.highContrastEnabled = v;
    if (v) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
    this.saveSettings();
  }
}
