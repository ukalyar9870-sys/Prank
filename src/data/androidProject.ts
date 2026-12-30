export interface ProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'toml' | 'properties' | 'markdown' | 'proguard' | 'yaml' | 'binary';
  summary: string;
  content: string;
  binaryNote?: string;
}

export const ANDROID_APP_META = {
  appName: 'Prank Buddy',
  creator: 'Usman',
  packageName: 'com.usman.prankbuddy',
  exactMessage: 'THERE WAS A PRANK BUDDY MADE BY USMAN',
  minSdk: 24,
  targetSdk: 35,
  compileSdk: 35,
  language: 'Kotlin 2.0',
  uiToolkit: 'Material Design 3 + XML ViewBinding',
  permissions: 'None (0 permissions required)',
};

export const ANDROID_PROJECT_FILES: ProjectFile[] = [
  {
    path: '.github/workflows/build-apk.yml',
    language: 'yaml',
    summary: 'GitHub Actions workflow that builds app-debug.apk automatically on push.',
    content: `name: Build Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'

      - name: Build Debug APK
        run: gradle assembleDebug --stacktrace

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: PrankBuddy-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`,
  },
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    summary: 'Root project name and Google/Maven Central repository setup.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Prank Buddy"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    summary: 'Top-level Gradle build script declaring Android and Kotlin plugins.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    summary: 'AndroidX and Kotlin build defaults for Android Studio and GitHub Actions.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    language: 'toml',
    summary: 'Centralized Gradle version catalog for dependencies and plugins.',
    content: `[versions]
agp = "8.7.2"
kotlin = "2.0.21"
coreKtx = "1.15.0"
appcompat = "1.7.0"
material = "1.12.0"
activity = "1.9.3"
constraintlayout = "2.2.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }
material = { group = "com.google.android.material", name = "material", version.ref = "material" }
androidx-activity-ktx = { group = "androidx.activity", name = "activity-ktx", version.ref = "activity" }
androidx-constraintlayout = { group = "androidx.constraintlayout", name = "constraintlayout", version.ref = "constraintlayout" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    summary: 'App module Gradle config with ViewBinding, Material 3, and SDK 24–35.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "com.usman.prankbuddy"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.usman.prankbuddy"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isDebuggable = true
        }
    }

    buildFeatures {
        viewBinding = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.material)
    implementation(libs.androidx.activity.ktx)
    implementation(libs.androidx.constraintlayout)
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'proguard',
    summary: 'Minimal keep rules for clean release APK builds.',
    content: `# Prank Buddy - Made by Usman
-keepattributes SourceFile,LineNumberTable
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    summary: 'Zero unnecessary permissions. Launches straight into white prank screen.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Zero extra permissions required. Respects device STREAM_MUSIC volume. -->

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.PrankBuddy">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:screenOrientation="unspecified"
            android:theme="@style/Theme.PrankBuddy">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
`,
  },
  {
    path: 'app/src/main/java/com/usman/prankbuddy/MainActivity.kt',
    language: 'kotlin',
    summary: 'Pure white button-free immersive screen, audio loop respecting device volume, safe back & double-tap exit.',
    content: `package com.usman.prankbuddy

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Bundle
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.animation.AccelerateDecelerateInterpolator
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.usman.prankbuddy.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var gestureDetector: GestureDetector
    private var mediaPlayer: MediaPlayer? = null
    private var pulseAnimator: AnimatorSet? = null
    private var isExiting = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Extend edge-to-edge cleanly on display cutouts
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        // Hardware volume keys adjust media volume; app always respects device volume
        volumeControlStream = AudioManager.STREAM_MUSIC

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Double-tap anywhere allows a clean exit without placing buttons on screen
        gestureDetector = GestureDetector(
            this,
            object : GestureDetector.SimpleOnGestureListener() {
                override fun onDoubleTap(e: MotionEvent): Boolean {
                    exitPrankGracefully()
                    return true
                }
            }
        )

        binding.rootContainer.setOnTouchListener { view, event ->
            gestureDetector.onTouchEvent(event)
            if (event.action == MotionEvent.ACTION_UP) {
                view.performClick()
            }
            true
        }

        // Standard Android back gesture / button always exits safely and restores system UI
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                exitPrankGracefully()
            }
        })

        enterImmersiveMode()
    }

    override fun onResume() {
        super.onResume()
        if (!isExiting) {
            enterImmersiveMode()
            startTextAnimation()
            startOrResumeAudio()
        }
    }

    override fun onPause() {
        super.onPause()
        pauseAudio()
        stopTextAnimation()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus && !isExiting) {
            enterImmersiveMode()
        }
    }

    override fun onDestroy() {
        stopTextAnimation()
        releaseAudio()
        super.onDestroy()
    }

    private fun enterImmersiveMode() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, binding.rootContainer)
        // Hides status and navigation bars while allowing swipe-to-reveal for emergency access
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    private fun restoreSystemUi() {
        val controller = WindowInsetsControllerCompat(window, binding.rootContainer)
        controller.show(WindowInsetsCompat.Type.systemBars())
        WindowCompat.setDecorFitsSystemWindows(window, true)
    }

    private fun startOrResumeAudio() {
        if (mediaPlayer == null) {
            val resId = resources.getIdentifier("prank_sound", "raw", packageName)
            if (resId == 0) return

            val player = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                val afd = resources.openRawResourceFd(resId) ?: return
                setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                afd.close()
                isLooping = true
                setOnPreparedListener { mp ->
                    if (!isExiting && !isFinishing) {
                        mp.start()
                    }
                }
                setOnErrorListener { _, _, _ ->
                    releaseAudio()
                    true
                }
                prepareAsync()
            }
            mediaPlayer = player
        } else {
            mediaPlayer?.let { player ->
                player.isLooping = true
                if (!player.isPlaying) {
                    player.start()
                }
            }
        }
    }

    private fun pauseAudio() {
        try {
            if (mediaPlayer?.isPlaying == true) {
                mediaPlayer?.pause()
            }
        } catch (_: IllegalStateException) {
            // Already released
        }
    }

    private fun releaseAudio() {
        val player = mediaPlayer
        mediaPlayer = null
        if (player != null) {
            try {
                if (player.isPlaying) {
                    player.stop()
                }
            } catch (_: IllegalStateException) {
                // Safe to ignore during teardown
            }
            player.release()
        }
    }

    private fun startTextAnimation() {
        stopTextAnimation()
        val scaleX = ObjectAnimator.ofFloat(binding.prankMessageText, View.SCALE_X, 1f, 1.03f, 1f).apply {
            duration = 2200L
            repeatCount = ObjectAnimator.INFINITE
            interpolator = AccelerateDecelerateInterpolator()
        }
        val scaleY = ObjectAnimator.ofFloat(binding.prankMessageText, View.SCALE_Y, 1f, 1.03f, 1f).apply {
            duration = 2200L
            repeatCount = ObjectAnimator.INFINITE
            interpolator = AccelerateDecelerateInterpolator()
        }
        val alpha = ObjectAnimator.ofFloat(binding.prankMessageText, View.ALPHA, 1f, 0.85f, 1f).apply {
            duration = 2200L
            repeatCount = ObjectAnimator.INFINITE
        }
        pulseAnimator = AnimatorSet().apply {
            playTogether(scaleX, scaleY, alpha)
            start()
        }
    }

    private fun stopTextAnimation() {
        pulseAnimator?.cancel()
        pulseAnimator = null
    }

    private fun exitPrankGracefully() {
        if (isExiting) return
        isExiting = true
        releaseAudio()
        stopTextAnimation()
        restoreSystemUi()
        finish()
    }
}
`,
  },
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    language: 'xml',
    summary: 'Pure white full-screen layout with only the centered message and zero buttons.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/rootContainer"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/prank_bg"
    android:clickable="true"
    android:focusable="true"
    android:keepScreenOn="true">

    <TextView
        android:id="@+id/prankMessageText"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginHorizontal="28dp"
        android:fontFamily="sans-serif-black"
        android:gravity="center"
        android:lineSpacingMultiplier="1.08"
        android:maxLines="5"
        android:text="@string/prank_message"
        android:textAlignment="center"
        android:textColor="@color/prank_text_primary"
        android:textSize="38sp"
        app:autoSizeMaxTextSize="56sp"
        app:autoSizeMinTextSize="22sp"
        app:autoSizeStepGranularity="2sp"
        app:autoSizeTextType="uniform"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintWidth_max="680dp" />

</androidx.constraintlayout.widget.ConstraintLayout>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    summary: 'App name and exact centered prank message string.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Prank Buddy</string>
    <string name="prank_message">THERE WAS A PRANK BUDDY MADE BY USMAN</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    language: 'xml',
    summary: 'Pure white background and crisp near-black foreground text colors.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="prank_bg">#FFFFFFFF</color>
    <color name="prank_text_primary">#FF0B0D12</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    summary: 'Material 3 light full-screen theme with no action bar.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.PrankBuddy" parent="Theme.Material3.Light.NoActionBar">
        <item name="android:windowBackground">@color/prank_bg</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">true</item>
        <item name="colorSurface">@color/prank_bg</item>
        <item name="colorOnSurface">@color/prank_text_primary</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    language: 'xml',
    summary: 'Clean white adaptive launcher icon background.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#FFFFFFFF" />
</shape>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    language: 'xml',
    summary: 'Bold dark lightning mark launcher icon foreground.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FF0B0D12"
        android:pathData="M59,24L35,58h17l-4,26l25,-34H56L59,24z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    language: 'xml',
    summary: 'Adaptive launcher icon manifest.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    language: 'xml',
    summary: 'Adaptive round launcher icon manifest.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/res/raw/prank_sound.wav',
    language: 'binary',
    summary: 'Bundled offline 16-bit PCM funny prank sound (auto-generated in ZIP export).',
    binaryNote:
      'Generated automatically as a real 22.05 kHz 16-bit mono WAV file using your selected sound preset when you click Download Android ZIP.',
    content: '',
  },
  {
    path: 'README.md',
    language: 'markdown',
    summary: 'Instructions for building the APK on GitHub Actions or Android Studio.',
    content: `# Prank Buddy – Made by Usman

A minimal native Android prank application built with **Kotlin** and **Material Design 3**.

## What It Does
- Opens directly onto a pure white full-screen view displaying only:
  \`THERE WAS A PRANK BUDDY MADE BY USMAN\`
- No buttons cluttering the screen.
- Hides status and navigation bars in Android immersive fullscreen mode (\`BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE\`), while still allowing swipe-to-reveal system navigation and emergency access.
- Loops the bundled funny sound (\`res/raw/prank_sound.wav\`) while respecting the device's current media volume.
- Double-tapping the screen or using Android Back exits cleanly, stops audio, and restores system bars.
- Zero unnecessary permissions.

## Option 1: Build APK Automatically on GitHub
1. Create a new GitHub repository and upload all extracted files from this ZIP (make sure \`.github/workflows/build-apk.yml\` is included).
2. Open the **Actions** tab in your GitHub repository.
3. Click the **Build Android APK** workflow run (it runs automatically on push to \`main\`, or click **Run workflow**).
4. Once finished, download **PrankBuddy-debug-apk** from the **Artifacts** section to get \`app-debug.apk\`.

## Option 2: Build APK in Android Studio
1. Extract this ZIP and open the **PrankBuddy** folder in Android Studio.
2. Wait for Gradle sync to complete.
3. Go to **Build -> Build Bundle(s) / APK(s) -> Build APK(s)**.
4. Find the APK at \`app/build/outputs/apk/debug/app-debug.apk\`.

## Option 3: Command Line
\`\`\`bash
gradle assembleDebug
\`\`\`
`,
  },
];

export const BUILD_STEPS = [
  {
    number: '01',
    title: 'Download and extract the ZIP',
    detail:
      'Pick a prank sound preset and click Download Android ZIP. Every Kotlin, XML, Gradle, GitHub Actions workflow (.github/workflows/build-apk.yml), and res/raw/prank_sound.wav file is included.',
  },
  {
    number: '02',
    title: 'Push the project to GitHub',
    detail:
      'Create a GitHub repository and upload all extracted files, including the hidden .github folder. GitHub Actions automatically detects .github/workflows/build-apk.yml.',
  },
  {
    number: '03',
    title: 'Run the Build Android APK workflow',
    detail:
      'Open the Actions tab on GitHub and wait for the Build Android APK job to finish. It installs JDK 17, Android SDK, and Gradle 8.10.2, then runs gradle assembleDebug automatically.',
  },
  {
    number: '04',
    title: 'Download your APK artifact',
    detail:
      'At the bottom of the finished workflow summary, download PrankBuddy-debug-apk to get app-debug.apk. You can also build locally in Android Studio via Build → Build APK(s).',
  },
];
