import JSZip from 'jszip';
import { ANDROID_PROJECT_FILES } from '../data/androidProject';
import { generatePrankWavBytes, type PrankSoundId } from '../audio/prankAudio';

export async function downloadAndroidProjectZip(soundId: PrankSoundId): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('PrankBuddy');
  if (!root) {
    throw new Error('Could not initialize ZIP archive.');
  }

  for (const file of ANDROID_PROJECT_FILES) {
    if (file.language === 'binary' && file.path.endsWith('prank_sound.wav')) {
      const wavBytes = generatePrankWavBytes(soundId);
      root.file(file.path, wavBytes);
    } else {
      root.file(file.path, file.content);
    }
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  triggerBlobDownload(blob, 'PrankBuddy-Android-Kotlin.zip');
}

export function downloadWavSample(soundId: PrankSoundId): void {
  const wavBytes = generatePrankWavBytes(soundId);
  const blob = new Blob([wavBytes], { type: 'audio/wav' });
  triggerBlobDownload(blob, `prank_sound_${soundId}.wav`);
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
