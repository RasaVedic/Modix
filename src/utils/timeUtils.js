import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const settings = JSON.parse(readFileSync(join(__dirname, '../config/settings.json'), 'utf-8'));

export function isNightMode() {
  if (!settings.nightMode.enabled) {
    return false;
  }

  const now = new Date();
  const options = { timeZone: settings.nightMode.timezone };
  const istTime = new Date(now.toLocaleString('en-US', options));
  
  const currentHour = istTime.getHours();
  const startHour = settings.nightMode.startHour;
  const endHour = settings.nightMode.endHour;

  if (startHour > endHour) {
    return currentHour >= startHour || currentHour < endHour;
  } else {
    return currentHour >= startHour && currentHour < endHour;
  }
}

export function getAutoDeleteTime() {
  return settings.autoDeleteTime;
}

export function formatDuration(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
