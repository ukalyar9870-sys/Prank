import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileText,
  FolderOpen,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import {
  ANDROID_APP_META,
  ANDROID_PROJECT_FILES,
  BUILD_STEPS,
  type ProjectFile,
} from '../data/androidProject';
import {
  PRANK_SOUND_OPTIONS,
  PrankAudioEngine,
  type PrankSoundId,
} from '../audio/prankAudio';
import { downloadAndroidProjectZip, downloadWavSample } from '../utils/exportZip';

interface AndroidStudioKitProps {
  selectedSound: PrankSoundId;
  onSelectSound: (id: PrankSoundId) => void;
  onLaunchPrank: (requestFullscreen: boolean) => void;
}

export function AndroidStudioKit({
  selectedSound,
  onSelectSound,
  onLaunchPrank,
}: AndroidStudioKitProps) {
  const [activePath, setActivePath] = useState<string>(
    'app/src/main/java/com/usman/prankbuddy/MainActivity.kt'
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  const [previewPlayingId, setPreviewPlayingId] = useState<PrankSoundId | null>(null);
  const [copiedCommand, setCopiedCommand] = useState(false);

  const previewEngineRef = useRef<PrankAudioEngine | null>(null);

  useEffect(() => {
    const engine = new PrankAudioEngine();
    previewEngineRef.current = engine;
    return () => {
      engine.dispose();
      previewEngineRef.current = null;
    };
  }, []);

  const activeFile: ProjectFile =
    ANDROID_PROJECT_FILES.find((f) => f.path === activePath) ?? ANDROID_PROJECT_FILES[0];

  const selectedSoundMeta =
    PRANK_SOUND_OPTIONS.find((s) => s.id === selectedSound) ?? PRANK_SOUND_OPTIONS[0];

  const handleDownloadZip = async () => {
    setZipError(null);
    setIsZipping(true);
    try {
      await downloadAndroidProjectZip(selectedSound);
    } catch {
      setZipError('Could not generate ZIP archive. Please try again.');
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyFile = async () => {
    if (!activeFile.content) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText('gradle assembleDebug');
      setCopiedCommand(true);
      window.setTimeout(() => setCopiedCommand(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handlePreviewSound = async (id: PrankSoundId) => {
    const engine = previewEngineRef.current;
    if (!engine) return;

    if (previewPlayingId === id) {
      engine.stop();
      setPreviewPlayingId(null);
      return;
    }

    onSelectSound(id);
    setPreviewPlayingId(id);
    const result = await engine.play(id, false, false, () => {
      setPreviewPlayingId(null);
    });
    if (result === 'blocked') {
      setPreviewPlayingId(null);
    }
  };

  const stopPreviewBeforeLaunch = () => {
    previewEngineRef.current?.stop();
    setPreviewPlayingId(null);
    onLaunchPrank(true);
  };

  return (
    <div className="min-h-screen bg-[#0c0e14] text-slate-100 screen-enter">
      {/* Three-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0c0e14]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
          <a
            href="#overview"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Prank Buddy
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            <a
              href="#overview"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#sounds"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Sound Pack
            </a>
            <a
              href="#source"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Source Code
            </a>
            <a
              href="#build"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Build APK
            </a>
          </nav>

          <button
            type="button"
            onClick={stopPreviewBeforeLaunch}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff5c38] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#ff4b22] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Launch Prank</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Hero Overview */}
        <section
          id="overview"
          className="grid grid-cols-1 items-stretch gap-10 border-b border-white/[0.08] py-14 lg:grid-cols-12 lg:gap-12 lg:py-20"
        >
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-400">
              <span>Made by {ANDROID_APP_META.creator}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{ANDROID_APP_META.packageName}</span>
              <span aria-hidden="true">·</span>
              <span>Zero permissions</span>
            </div>

            <h1
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              className="mt-4 max-w-2xl text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight text-white"
            >
              Prank Buddy for Android Studio
            </h1>

            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-slate-300">
              A complete native Kotlin and Material Design 3 project with a pure white,
              button-free full-screen prank view, bundled offline audio, safe immersive
              mode, and a ready-to-run GitHub Actions APK build workflow.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleDownloadZip()}
                disabled={isZipping}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-white px-6 text-sm font-semibold text-[#0c0e14] transition-colors hover:bg-slate-200 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" />
                <span>{isZipping ? 'Packaging ZIP...' : 'Download Android ZIP'}</span>
              </button>

              <button
                type="button"
                onClick={stopPreviewBeforeLaunch}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white transition-colors hover:bg-white/[0.09] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                <span>Replay Full-Screen Prank</span>
              </button>
            </div>

            {zipError && (
              <p className="mt-3 text-sm text-rose-400" role="alert">
                {zipError}
              </p>
            )}

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-slate-400">Language</dt>
                <dd className="mt-1 text-sm font-semibold text-white">Kotlin 2.0</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">SDK Range</dt>
                <dd className="mt-1 text-sm font-semibold text-white tabular-nums">
                  API {ANDROID_APP_META.minSdk}–{ANDROID_APP_META.targetSdk}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">UI System</dt>
                <dd className="mt-1 text-sm font-semibold text-white">Material 3</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Files Included</dt>
                <dd className="mt-1 text-sm font-semibold text-white tabular-nums">
                  {ANDROID_PROJECT_FILES.length} files
                </dd>
              </div>
            </dl>
          </div>

          {/* Interactive mini phone preview */}
          <div className="flex flex-col items-center justify-center gap-3 lg:col-span-5">
            <button
              type="button"
              onClick={stopPreviewBeforeLaunch}
              className="group relative flex h-full min-h-[420px] w-full max-w-[340px] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-white/20 bg-white p-6 text-center text-[#0b0d12] transition-transform duration-200 hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff5c38]"
              aria-label="Open full-screen prank screen"
            >
              <p
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
                className="text-2xl leading-[1.08] font-extrabold tracking-tight text-[#0b0d12] sm:text-[1.75rem]"
              >
                {ANDROID_APP_META.exactMessage}
              </p>
              <span className="sr-only">Tap to launch full-screen preview</span>
            </button>
            <p className="text-center text-xs text-slate-400">
              Double-tap anywhere, press Escape, or use Back to return here.
            </p>
          </div>
        </section>

        {/* Sound Pack Selector & Preview */}
        <section id="sounds" className="border-b border-white/[0.08] py-14 lg:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                Bundled Prank Sound
              </h2>
              <p className="mt-2 max-w-[60ch] text-sm text-slate-400">
                Pick which synthesized offline sound gets packed into{' '}
                <span className="font-mono text-slate-200">
                  app/src/main/res/raw/prank_sound.wav
                </span>{' '}
                inside the Android Studio ZIP archive.
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadWavSample(selectedSound)}
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-white/15 px-4 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.07] sm:self-auto whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-4 w-4" />
              <span>Download {selectedSoundMeta.label} WAV</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRANK_SOUND_OPTIONS.map((sound) => {
              const isSelected = sound.id === selectedSound;
              const isPlaying = previewPlayingId === sound.id;
              return (
                <div
                  key={sound.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    isSelected
                      ? 'border-[#ff5c38]/70 bg-[#171923]'
                      : 'border-white/[0.08] bg-[#12141c]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base font-semibold text-white">{sound.label}</h3>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {sound.durationSec.toFixed(1)}s
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {sound.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handlePreviewSound(sound.id)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-white/[0.08] px-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.14] whitespace-nowrap"
                    >
                      {isPlaying ? (
                        <>
                          <Square className="h-3 w-3 fill-current" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3 fill-current" />
                          <span>Preview</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSound(sound.id)}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#ff5c38] text-white'
                          : 'border border-white/12 text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Source Code Explorer */}
        <section id="source" className="border-b border-white/[0.08] py-14 lg:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                Android &amp; GitHub Build Files
              </h2>
              <p className="mt-2 max-w-[65ch] text-sm text-slate-400">
                Inspect every Kotlin, XML, Gradle, and GitHub Actions workflow file
                (<span className="font-mono text-slate-200">.github/workflows/build-apk.yml</span>)
                before pushing to GitHub or opening in Android Studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleDownloadZip()}
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl bg-white/[0.09] px-4 text-sm font-medium text-white transition-colors hover:bg-white/[0.15] sm:self-auto whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>Export Full ZIP</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131b] lg:grid-cols-12">
            {/* Project Tree */}
            <aside className="max-h-[420px] overflow-y-auto border-b border-white/[0.08] p-3 lg:col-span-4 lg:max-h-[600px] lg:border-r lg:border-b-0">
              <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400">
                <FolderOpen className="h-3.5 w-3.5" />
                <span>PrankBuddy</span>
              </div>
              <ul className="mt-1 space-y-0.5">
                {ANDROID_PROJECT_FILES.map((file) => {
                  const selected = file.path === activeFile.path;
                  return (
                    <li key={file.path}>
                      <button
                        type="button"
                        onClick={() => setActivePath(file.path)}
                        className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'bg-white/[0.1] font-semibold text-white'
                            : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        {file.language === 'kotlin' ? (
                          <FileCode2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        ) : (
                          <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate font-mono">{file.path}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* Code Panel */}
            <div className="flex flex-col lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium text-white">
                    {activeFile.path}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{activeFile.summary}</p>
                </div>

                {activeFile.language !== 'binary' && (
                  <button
                    type="button"
                    onClick={() => void handleCopyFile()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
                  >
                    {copiedPath === activeFile.path ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy File</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {activeFile.language === 'binary' ? (
                <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                  <Volume2 className="h-8 w-8 text-amber-300" />
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {selectedSoundMeta.label} Audio Asset
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-slate-400">
                    {activeFile.binaryNote}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handlePreviewSound(selectedSound)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#0c0e14] hover:bg-slate-200"
                    >
                      {previewPlayingId === selectedSound ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          <span>Stop Preview</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Play Sound</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadWavSample(selectedSound)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-medium text-white hover:bg-white/[0.08]"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download WAV</span>
                    </button>
                  </div>
                </div>
              ) : (
                <pre className="max-h-[520px] flex-1 overflow-auto p-5 font-mono text-[13px] leading-relaxed text-slate-200">
                  <code>{activeFile.content}</code>
                </pre>
              )}
            </div>
          </div>
        </section>

        {/* APK Build Guide */}
        <section id="build" className="py-14 lg:py-16">
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            How to Build the APK
          </h2>
          <p className="mt-2 max-w-[64ch] text-sm text-slate-400">
            This web preview lets you see the pure white screen and hear the sound live.
            To compile the native Android APK automatically on GitHub or in Android Studio,
            download the ZIP and follow these four steps.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {BUILD_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/[0.08] bg-[#12141c] p-6"
              >
                <p className="font-mono text-xs font-medium text-[#ff5c38] tabular-nums">
                  {step.number}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#12141c] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-white">Command-line debug build</p>
              <p className="mt-1 font-mono text-sm text-slate-300">
                gradle assembleDebug
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyCli()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-medium text-white transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              {copiedCommand ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>Copied Command</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Command</span>
                </>
              )}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-xs text-slate-400 sm:flex-row lg:px-10">
          <span>Prank Buddy · Made by Usman</span>
          <span>Native Kotlin · Material Design 3 · Zero unnecessary permissions</span>
        </div>
      </footer>
    </div>
  );
}
