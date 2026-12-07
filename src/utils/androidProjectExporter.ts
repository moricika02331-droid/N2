import JSZip from 'jszip';
import { KeyboardProfile } from '../types/keyboard';

export interface AndroidFilePreview {
  path: string;
  language: string;
  content: string;
}

export function generateAndroidProjectFiles(profiles: KeyboardProfile[], activeProfileId: string): AndroidFilePreview[] {
  const configJson = JSON.stringify(
    {
      schemaVersion: 1,
      activeProfileId,
      generatedAt: new Date().toISOString(),
      profiles: profiles.map((p) => ({
        id: p.id,
        name: p.name,
        mode: p.mode,
        theme: {
          rowHeightDp: p.theme.rowHeight,
          horizontalGapDp: p.theme.horizontalGap,
          verticalGapDp: p.theme.verticalGap,
          keyRadiusDp: p.theme.keyRadius,
          fontSizeSp: p.theme.fontSize,
          fontFamily: p.theme.fontFamily,
          keyBgColor: p.theme.keyBgColor,
          keyTextColor: p.theme.keyTextColor,
          specialKeyBgColor: p.theme.specialKeyBgColor,
          specialKeyTextColor: p.theme.specialKeyTextColor,
          doubleTapWindowMs: p.theme.doubleTapWindowMs,
          soundType: p.theme.soundType,
          animation: p.theme.animation,
        },
        rows: p.rows,
        avroRules: p.avroRules.filter((r) => r.enabled),
        combinationRules: p.combinationRules.filter((r) => r.enabled),
      })),
    },
    null,
    2
  );

  const settingsGradle = `pluginManagement {
    repositories {
        google()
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
rootProject.name = "BornomalaIME"
include(":app")
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const proguardRules = `# Keep Bornomala IME classes
-keep class com.bornomala.keyboard.** { *; }
`;

  const gradleWrapperProps = `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.9-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.6.0" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
}
`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.bornomala.keyboard"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.bornomala.keyboard"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (keystorePath != null) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("ANDROID_KEY_ALIAS")
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (System.getenv("ANDROID_KEYSTORE_PATH") != null) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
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
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:label="Bornomala Bangla Keyboard"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".BornomalaIME"
            android:exported="true"
            android:label="Bornomala Bangla Keyboard"
            android:permission="android.permission.BIND_INPUT_METHOD">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>
    </application>
</manifest>
`;

  const methodXml = `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.bornomala.keyboard.MainActivity">
    <subtype
        android:imeSubtypeLocale="bn_BD"
        android:imeSubtypeMode="keyboard"
        android:label="Bangla (Bornomala Custom)" />
    <subtype
        android:imeSubtypeLocale="en_US"
        android:imeSubtypeMode="keyboard"
        android:label="English (US)" />
</input-method>
`;

  const mainActivityKt = `package com.bornomala.keyboard

import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    private lateinit var step1StatusTv: TextView
    private lateinit var step2StatusTv: TextView
    private val layoutButtons = mutableListOf<Pair<Int, Button>>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = getSharedPreferences("bornomala_prefs", MODE_PRIVATE)

        val scroll = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#0B1120"))
        }
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(32))
        }
        val title = TextView(this).apply {
            text = "বর্ণমালা IME Setup & Keyboard Select"
            textSize = 21f
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, dp(16))
        }
        step1StatusTv = TextView(this).apply {
            textSize = 12.5f
            setPadding(0, 0, 0, dp(6))
        }
        val enableBtn = Button(this).apply {
            text = "1. Enable Bornomala in Android Settings"
            isAllCaps = false
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0D9488"))
                cornerRadius = dp(10).toFloat()
            }
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
            }
        }
        step2StatusTv = TextView(this).apply {
            textSize = 12.5f
            setPadding(0, dp(12), 0, dp(6))
        }
        val selectBtn = Button(this).apply {
            text = "2. Select Bornomala Keyboard"
            isAllCaps = false
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1D4ED8"))
                cornerRadius = dp(10).toFloat()
            }
            setOnClickListener {
                val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
                imm.showInputMethodPicker()
            }
        }

        layout.addView(title)
        layout.addView(step1StatusTv)
        layout.addView(enableBtn)
        layout.addView(step2StatusTv)
        layout.addView(selectBtn)

        val profilesHeader = TextView(this).apply {
            text = "3. Choose Default Keyboard Layout:"
            textSize = 15f
            setTextColor(Color.WHITE)
            setPadding(0, dp(18), 0, dp(8))
        }
        layout.addView(profilesHeader)

        val profiles = try {
            val jsonText = assets.open("keyboard_config.json").bufferedReader().use { it.readText() }
            JSONObject(jsonText).getJSONArray("profiles")
        } catch (_: Exception) {
            org.json.JSONArray()
        }
        val savedIdx = prefs.getInt("selected_profile_index", 0)
        for (i in 0 until profiles.length()) {
            val p = profiles.getJSONObject(i)
            val btn = Button(this).apply {
                text = p.optString("name", "Layout \${i + 1}")
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setPadding(dp(14), 0, dp(14), 0)
                setOnClickListener {
                    prefs.edit().putInt("selected_profile_index", i).apply()
                    refreshLayoutButtons(i)
                }
            }
            layoutButtons.add(i to btn)
            layout.addView(btn)
        }
        refreshLayoutButtons(savedIdx)

        val testInput = EditText(this).apply {
            hint = "এখানে টাইপ করে পরীক্ষা করুন..."
            setHintTextColor(Color.parseColor("#64748B"))
            setTextColor(Color.WHITE)
            minLines = 3
        }
        layout.addView(testInput)

        scroll.addView(layout)
        setContentView(scroll)
        refreshImeStatus()
    }

    override fun onResume() {
        super.onResume()
        refreshImeStatus()
    }

    private fun refreshImeStatus() {
        val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
        val isEnabled = imm.enabledInputMethodList.any { it.packageName == packageName }
        val defaultIme = Settings.Secure.getString(contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: ""
        val isSelected = defaultIme.contains(packageName)

        step1StatusTv.text = if (isEnabled) "✓ Enabled in System Settings" else "○ Step 1: Enable Bornomala Keyboard"
        step1StatusTv.setTextColor(Color.parseColor(if (isEnabled) "#34D399" else "#FBBF24"))

        step2StatusTv.text = if (isSelected) "✓ Selected as Active Keyboard" else "○ Step 2: Select Bornomala Keyboard"
        step2StatusTv.setTextColor(Color.parseColor(if (isSelected) "#34D399" else "#FBBF24"))
    }

    private fun refreshLayoutButtons(selectedIdx: Int) {
        for ((idx, btn) in layoutButtons) {
            val active = idx == selectedIdx
            btn.setTextColor(if (active) Color.WHITE else Color.parseColor("#CBD5E1"))
            btn.background = GradientDrawable().apply {
                setColor(Color.parseColor(if (active) "#0F766E" else "#1E293B"))
                cornerRadius = dp(8).toFloat()
            }
        }
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
}
`;

  const bornomalaImeKt = `package com.bornomala.keyboard

import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.inputmethodservice.InputMethodService
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.inputmethod.InputConnection
import android.widget.Button
import android.widget.LinearLayout
import org.json.JSONObject

class BornomalaIME : InputMethodService() {

    private lateinit var config: JSONObject
    private var lastKeyId: String? = null
    private var lastTapTimeMs: Long = 0L
    private var tapCount: Int = 0
    private var lastCommittedLen: Int = 0
    private var isShifted: Boolean = false
    private var speechRecognizer: SpeechRecognizer? = null

    override fun onCreate() {
        super.onCreate()
        val jsonText = assets.open("keyboard_config.json").bufferedReader().use { it.readText() }
        config = JSONObject(jsonText)
    }

    override fun onCreateInputView(): View {
        val prefs = getSharedPreferences("bornomala_prefs", MODE_PRIVATE)
        val profiles = config.getJSONArray("profiles")
        val idx = prefs.getInt("selected_profile_index", 0) % profiles.length()
        val profile = profiles.getJSONObject(idx)
        val theme = profile.getJSONObject("theme")

        val rowHeightDp = theme.optInt("rowHeightDp", 48)
        val hGapDp = theme.optInt("horizontalGapDp", 5)
        val vGapDp = theme.optInt("verticalGapDp", 6)
        val radiusDp = theme.optInt("keyRadiusDp", 10).toFloat()
        val fontSizeSp = theme.optDouble("fontSizeSp", 17.0).toFloat()
        val doubleTapWindow = theme.optLong("doubleTapWindowMs", 340L)

        val defaultBg = Color.parseColor(theme.optString("keyBgColor", "#1E293B"))
        val defaultText = Color.parseColor(theme.optString("keyTextColor", "#F8FAFC"))

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0B1120"))
            setPadding(dp(8), dp(8), dp(8), dp(10))
        }

        val rows = profile.getJSONArray("rows")
        for (r in 0 until rows.length()) {
            val rowObj = rows.getJSONObject(r)
            val keys = rowObj.getJSONArray("keys")
            val rowLayout = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    dp(rowHeightDp)
                ).apply { setMargins(0, 0, 0, dp(vGapDp)) }
            }

            for (k in 0 until keys.length()) {
                val keyObj = keys.getJSONObject(k)
                val keyId = keyObj.getString("id")
                val type = keyObj.getString("type")
                val label = keyObj.optString("label", "")
                val output = keyObj.optString("output", "")
                val doubleOut = keyObj.optString("doubleTapOutput", "")
                val tripleOut = keyObj.optString("tripleTapOutput", "")
                val weight = keyObj.optDouble("widthWeight", 1.0).toFloat()

                val bgHex = keyObj.optString("bgColor", "")
                val txtHex = keyObj.optString("textColor", "")
                val bgColor = if (bgHex.isNotEmpty()) parseColorSafe(bgHex, defaultBg) else defaultBg
                val txtColor = if (txtHex.isNotEmpty()) parseColorSafe(txtHex, defaultText) else defaultText

                val btn = Button(this).apply {
                    text = label
                    isAllCaps = false
                    setTextColor(txtColor)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, fontSizeSp)
                    gravity = Gravity.CENTER
                    setPadding(0, 0, 0, 0)
                    background = GradientDrawable().apply {
                        setColor(bgColor)
                        cornerRadius = dpFloat(radiusDp)
                    }
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, weight).apply {
                        setMargins(dp(hGapDp / 2), 0, dp(hGapDp / 2), 0)
                    }
                    setOnClickListener {
                        handleKeyPress(keyId, type, output, doubleOut, tripleOut, doubleTapWindow)
                    }
                }
                rowLayout.addView(btn)
            }
            root.addView(rowLayout)
        }
        return root
    }

    override fun onStartInputView(info: android.view.inputmethod.EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        setInputView(onCreateInputView())
    }

    private fun handleKeyPress(
        keyId: String,
        type: String,
        output: String,
        doubleOut: String,
        tripleOut: String,
        windowMs: Long
    ) {
        val ic: InputConnection = currentInputConnection ?: return
        when (type) {
            "backspace" -> {
                ic.deleteSurroundingText(1, 0)
                lastKeyId = null
            }
            "enter" -> {
                ic.commitText("\\n", 1)
                lastKeyId = null
            }
            "space" -> {
                ic.commitText(" ", 1)
                lastKeyId = null
            }
            "shift" -> {
                isShifted = !isShifted
            }
            "mode_voice" -> {
                startBanglaVoiceTyping(ic)
            }
            else -> {
                val now = System.currentTimeMillis()
                if (keyId == lastKeyId && (now - lastTapTimeMs) <= windowMs) {
                    tapCount += 1
                    if (tapCount == 2 && doubleOut.isNotEmpty()) {
                        ic.deleteSurroundingText(lastCommittedLen, 0)
                        ic.commitText(doubleOut, 1)
                        lastCommittedLen = doubleOut.length
                        lastTapTimeMs = now
                        return
                    } else if (tapCount == 3 && tripleOut.isNotEmpty()) {
                        ic.deleteSurroundingText(lastCommittedLen, 0)
                        ic.commitText(tripleOut, 1)
                        lastCommittedLen = tripleOut.length
                        lastTapTimeMs = now
                        return
                    }
                }
                tapCount = 1
                lastKeyId = keyId
                lastTapTimeMs = now
                ic.commitText(output, 1)
                lastCommittedLen = output.length
            }
        }
    }

    private fun startBanglaVoiceTyping(ic: InputConnection) {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) return
        speechRecognizer?.destroy()
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onError(error: Int) {}
                override fun onPartialResults(partialResults: Bundle?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
                override fun onResults(results: Bundle?) {
                    val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    if (!matches.isNullOrEmpty()) {
                        ic.commitText(matches[0] + " ", 1)
                    }
                }
            })
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "bn-BD")
            }
            startListening(intent)
        }
    }

    private fun parseColorSafe(hex: String, fallback: Int): Int {
        return try {
            Color.parseColor(hex)
        } catch (_: Exception) {
            fallback
        }
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
    private fun dpFloat(v: Float): Float = v * resources.displayMetrics.density
}
`;

  const githubActionYml = `name: Build Android APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Locate Android Gradle project
        id: locate
        run: |
          SETTINGS_FILE=$(find . -maxdepth 3 \\( -name 'settings.gradle.kts' -o -name 'settings.gradle' \\) | head -n 1)
          if [ -z "$SETTINGS_FILE" ]; then
            echo "Error: Could not find settings.gradle.kts or settings.gradle"
            exit 1
          fi
          PROJECT_DIR=$(dirname "$SETTINGS_FILE")
          echo "project_dir=$PROJECT_DIR" >> "$GITHUB_OUTPUT"
          echo "Found Android project in: $PROJECT_DIR"

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v4
        with:
          packages: 'platform-tools platforms;android-35 build-tools;35.0.0'

      - name: Setup Gradle 8.9
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Build Debug APK
        working-directory: \${{ steps.locate.outputs.project_dir }}
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: bornomala-keyboard-apk
          path: \${{ steps.locate.outputs.project_dir }}/app/build/outputs/apk/**/*.apk
          if-no-files-found: error
`;

  const readmeMd = `# Bornomala Bangla Keyboard — Android IME Project

This project was exported directly from Bornomala Studio with all of your custom layouts, per-key colors, double/triple tap rules, Avro phonetic mappings, combination rules, and theme dimensions inside \`app/src/main/assets/keyboard_config.json\`.

## Generate .APK (Direct Mobile Testing) & .AAB (Google Play Console)

### Option A: Android Studio (Recommended on PC)
1. Open this folder in **Android Studio**.
2. Wait for Gradle Sync to finish.
3. For **APK** (install on phone): \`Build > Build Bundle(s) / APK(s) > Build APK(s)\`
   - Output: \`app/build/outputs/apk/debug/app-debug.apk\`
4. For **AAB** (Google Play Console mandatory format): \`Build > Generate Signed Bundle / APK > Android App Bundle\`
   - Output: \`app/build/outputs/bundle/release/app-release.aab\`

### Option B: GitHub Actions (No PC / Android Studio Needed)
1. Extract this ZIP and upload its contents (including the hidden \`.github\` folder!) to a GitHub repository.
2. Open the **Actions** tab and click **Build Android APK & AAB** (or push to \`main\`/\`master\`).
3. Download **bornomala-keyboard-apk** (.apk for phone testing) and **bornomala-keyboard-playstore-aab** (.aab for Play Console).
`;

  return [
    { path: 'settings.gradle.kts', language: 'kotlin', content: settingsGradle },
    { path: 'gradle.properties', language: 'properties', content: gradleProperties },
    { path: 'gradle/wrapper/gradle-wrapper.properties', language: 'properties', content: gradleWrapperProps },
    { path: 'build.gradle.kts', language: 'kotlin', content: rootBuildGradle },
    { path: 'app/build.gradle.kts', language: 'kotlin', content: appBuildGradle },
    { path: 'app/proguard-rules.pro', language: 'proguard', content: proguardRules },
    { path: 'app/src/main/AndroidManifest.xml', language: 'xml', content: manifestXml },
    { path: 'app/src/main/res/xml/method.xml', language: 'xml', content: methodXml },
    { path: 'app/src/main/java/com/bornomala/keyboard/MainActivity.kt', language: 'kotlin', content: mainActivityKt },
    { path: 'app/src/main/java/com/bornomala/keyboard/BornomalaIME.kt', language: 'kotlin', content: bornomalaImeKt },
    { path: 'app/src/main/assets/keyboard_config.json', language: 'json', content: configJson },
    { path: '.github/workflows/build-apk-aab.yml', language: 'yaml', content: githubActionYml },
    { path: 'README.md', language: 'markdown', content: readmeMd },
  ];
}

export async function downloadAndroidProjectZip(profiles: KeyboardProfile[], activeProfileId: string) {
  const zip = new JSZip();
  const files = generateAndroidProjectFiles(profiles, activeProfileId);
  for (const file of files) {
    zip.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'BornomalaIME-Android-Project.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
