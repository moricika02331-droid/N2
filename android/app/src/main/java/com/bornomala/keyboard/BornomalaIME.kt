package com.bornomala.keyboard

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.inputmethodservice.InputMethodService
import android.media.AudioManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.inputmethod.ExtractedTextRequest
import android.view.inputmethod.InputConnection
import android.widget.Button
import android.widget.GridLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONObject

class BornomalaIME : InputMethodService() {

    private lateinit var config: JSONObject
    private var activeProfileIndex = 0
    private var panelMode = "keys" // keys | edit | clip | numpad | symbols | voice
    private var isShifted = false
    private var numpadBangla = true

    // Double / Triple tap state
    private var lastKeyId: String? = null
    private var lastTapTimeMs: Long = 0L
    private var tapCount = 0
    private var lastInsertedLen = 0

    // Avro state
    private var avroBuffer = StringBuilder()

    // Clipboard history
    private val clipboardHistory = mutableListOf(
        "আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।",
        "ধন্যবাদ! আপনার বার্তাটি পেয়েছি।"
    )

    private var speechRecognizer: SpeechRecognizer? = null
    private var voiceListening = false
    private var rootContainer: LinearLayout? = null

    override fun onCreate() {
        super.onCreate()
        val jsonText = assets.open("keyboard_config.json").bufferedReader().use { it.readText() }
        config = JSONObject(jsonText)
        val prefs = getSharedPreferences("bornomala_prefs", MODE_PRIVATE)
        activeProfileIndex = prefs.getInt("selected_profile_index", 0)
    }

    override fun onCreateInputView(): View {
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0B1120"))
        }
        rootContainer = container
        rebuildKeyboardUi()
        return container
    }

    override fun onStartInputView(info: android.view.inputmethod.EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        val prefs = getSharedPreferences("bornomala_prefs", MODE_PRIVATE)
        activeProfileIndex = prefs.getInt("selected_profile_index", activeProfileIndex)
        avroBuffer.clear()
        rebuildKeyboardUi()
    }

    private fun rebuildKeyboardUi() {
        val root = rootContainer ?: return
        root.removeAllViews()

        val prefs = getSharedPreferences("bornomala_prefs", MODE_PRIVATE)
        val profiles = config.getJSONArray("profiles")
        val profile = profiles.getJSONObject(activeProfileIndex % profiles.length())
        val theme = profile.getJSONObject("theme")
        val mode = profile.optString("mode", "custom_bangla")

        val rowHeightDp = prefs.getInt("row_height_dp", theme.optInt("rowHeightDp", 48))
        val hGapDp = prefs.getInt("h_gap_dp", theme.optInt("horizontalGapDp", 4))
        val vGapDp = theme.optInt("verticalGapDp", 5)
        val radiusDp = theme.optInt("keyRadiusDp", 9).toFloat()
        val fontSizeSp = prefs.getInt("font_size_sp", theme.optInt("fontSizeSp", 17)).toFloat()
        val tapWindowMs = prefs.getInt("tap_window_ms", theme.optInt("doubleTapWindowMs", 340)).toLong()
        val soundEnabled = prefs.getBoolean("sound_enabled", true)
        val hapticEnabled = prefs.getBoolean("haptic_enabled", true)

        val defaultBg = parseColorSafe(theme.optString("keyBgColor", "#1E293B"), "#1E293B")
        val defaultText = parseColorSafe(theme.optString("keyTextColor", "#F8FAFC"), "#F8FAFC")
        val specialBg = parseColorSafe(theme.optString("specialKeyBgColor", "#0F172A"), "#0F172A")
        val specialText = parseColorSafe(theme.optString("specialKeyTextColor", "#CBD5E1"), "#CBD5E1")

        root.setPadding(dp(6), dp(6), dp(6), dp(8))

        // Top Utility Bar
        val topScroll = HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
        }
        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(0, 0, 0, dp(6))
        }

        val tabs = listOf(
            "keys" to "Keys",
            "edit" to "Edit",
            "clip" to "Clip",
            "numpad" to "123",
            "symbols" to "যুক্ত/চিহ্ন",
            "voice" to "🎙 Voice"
        )
        for ((id, title) in tabs) {
            val active = panelMode == id
            val tabBtn = Button(this).apply {
                text = title
                isAllCaps = false
                textSize = 11.5f
                setTextColor(if (active) Color.WHITE else Color.parseColor("#CBD5E1"))
                setPadding(dp(10), 0, dp(10), 0)
                minWidth = 0
                minimumWidth = 0
                background = GradientDrawable().apply {
                    setColor(if (active) Color.parseColor("#0D9488") else Color.parseColor("#1E293B"))
                    cornerRadius = dp(7).toFloat()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    dp(32)
                ).apply { setMargins(0, 0, dp(5), 0) }
                setOnClickListener {
                    panelMode = if (panelMode == id && id != "keys") "keys" else id
                    rebuildKeyboardUi()
                }
            }
            topBar.addView(tabBtn)
        }

        // Profile switcher button
        val switchBtn = Button(this).apply {
            text = "🌐 ${profile.optString("name", "Bangla")}"
            isAllCaps = false
            textSize = 11.5f
            setTextColor(Color.parseColor("#99F6E4"))
            setPadding(dp(10), 0, dp(10), 0)
            minWidth = 0
            minimumWidth = 0
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#134E4A"))
                cornerRadius = dp(7).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                dp(32)
            )
            setOnClickListener {
                commitAvroBuffer(profile)
                activeProfileIndex = (activeProfileIndex + 1) % profiles.length()
                panelMode = "keys"
                rebuildKeyboardUi()
            }
        }
        topBar.addView(switchBtn)
        topScroll.addView(topBar)
        root.addView(topScroll)

        // Avro Candidate Bar
        if (panelMode == "keys" && mode == "avro_phonetic") {
            val avroBar = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(8), dp(4), dp(8), dp(6))
            }
            if (avroBuffer.isNotEmpty()) {
                val raw = avroBuffer.toString()
                val primary = AvroEngine.transliterate(raw, profile.optJSONArray("avroRules"))
                val candBtn = Button(this).apply {
                    text = "$raw → $primary"
                    isAllCaps = false
                    textSize = 13f
                    setTextColor(Color.WHITE)
                    setPadding(dp(10), 0, dp(10), 0)
                    background = GradientDrawable().apply {
                        setColor(Color.parseColor("#0F766E"))
                        cornerRadius = dp(6).toFloat()
                    }
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        dp(30)
                    )
                    setOnClickListener {
                        commitAvroBuffer(profile, " ")
                        rebuildKeyboardUi()
                    }
                }
                avroBar.addView(candBtn)
            } else {
                val hintTv = TextView(this).apply {
                    text = "অভ্র ফোনেটিক — ইংরেজিতে লিখুন (ami -> আমি)"
                    textSize = 11.5f
                    setTextColor(Color.parseColor("#94A3B8"))
                }
                avroBar.addView(hintTv)
            }
            root.addView(avroBar)
        }

        when (panelMode) {
            "keys" -> renderKeysPanel(
                root, profile, mode, rowHeightDp, hGapDp, vGapDp, radiusDp, fontSizeSp,
                tapWindowMs, defaultBg, defaultText, specialBg, specialText, soundEnabled, hapticEnabled
            )
            "edit" -> renderEditPanel(root)
            "clip" -> renderClipboardPanel(root)
            "numpad" -> renderNumpadPanel(root, fontSizeSp)
            "symbols" -> renderSymbolsPanel(root, fontSizeSp)
            "voice" -> renderVoicePanel(root)
        }
    }

    private fun renderKeysPanel(
        root: LinearLayout,
        profile: JSONObject,
        mode: String,
        rowHeightDp: Int,
        hGapDp: Int,
        vGapDp: Int,
        radiusDp: Float,
        fontSizeSp: Float,
        tapWindowMs: Long,
        defaultBg: Int,
        defaultText: Int,
        specialBg: Int,
        specialText: Int,
        soundEnabled: Boolean,
        hapticEnabled: Boolean
    ) {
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
                val type = keyObj.optString("type", "char")
                val isSpecial = type != "char"
                val label = if (isShifted && keyObj.has("shiftLabel")) {
                    keyObj.optString("shiftLabel")
                } else {
                    keyObj.optString("label", "")
                }
                val doubleTap = keyObj.optString("doubleTapOutput", "")
                val weight = keyObj.optDouble("widthWeight", 1.0).toFloat()

                val bgHex = keyObj.optString("bgColor", "")
                val txtHex = keyObj.optString("textColor", "")
                val bgColor = if (bgHex.isNotEmpty()) parseColorSafe(bgHex, "#1E293B") else if (isSpecial) specialBg else defaultBg
                val txtColor = if (txtHex.isNotEmpty()) parseColorSafe(txtHex, "#F8FAFC") else if (isSpecial) specialText else defaultText

                val btnText = if (doubleTap.isNotEmpty() && !isSpecial) "$label\n$doubleTap" else label

                val btn = Button(this).apply {
                    text = btnText
                    isAllCaps = false
                    setTextColor(txtColor)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, if (type == "space") 12f else fontSizeSp)
                    gravity = Gravity.CENTER
                    setPadding(0, 0, 0, 0)
                    minWidth = 0
                    minimumWidth = 0
                    minHeight = 0
                    minimumHeight = 0
                    background = GradientDrawable().apply {
                        setColor(bgColor)
                        cornerRadius = dpFloat(radiusDp)
                        setStroke(dp(1), Color.parseColor("#22FFFFFF"))
                    }
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, weight).apply {
                        setMargins(dp(hGapDp) / 2, 0, dp(hGapDp) / 2, 0)
                    }
                    setOnClickListener { view ->
                        if (hapticEnabled) view.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
                        if (soundEnabled) playKeySound()
                        handleKeyPress(profile, mode, keyId, keyObj, tapWindowMs)
                    }
                    if (keyObj.optString("longPressOutput", "").isNotEmpty()) {
                        setOnLongClickListener { view ->
                            if (hapticEnabled) view.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)
                            commitAvroBuffer(profile)
                            commitWithCombos(profile, keyObj.optString("longPressOutput"))
                            true
                        }
                    }
                }
                rowLayout.addView(btn)
            }
            root.addView(rowLayout)
        }
    }

    private fun handleKeyPress(
        profile: JSONObject,
        mode: String,
        keyId: String,
        keyObj: JSONObject,
        tapWindowMs: Long
    ) {
        val ic = currentInputConnection ?: return
        val type = keyObj.optString("type", "char")

        when (type) {
            "shift" -> {
                isShifted = !isShifted
                lastKeyId = null
                rebuildKeyboardUi()
                return
            }
            "mode_symbols" -> {
                commitAvroBuffer(profile)
                panelMode = "symbols"
                rebuildKeyboardUi()
                return
            }
            "mode_numpad" -> {
                commitAvroBuffer(profile)
                panelMode = "numpad"
                rebuildKeyboardUi()
                return
            }
            "mode_clipboard" -> {
                commitAvroBuffer(profile)
                panelMode = "clip"
                rebuildKeyboardUi()
                return
            }
            "mode_voice" -> {
                commitAvroBuffer(profile)
                panelMode = "voice"
                rebuildKeyboardUi()
                return
            }
            "mode_edit" -> {
                commitAvroBuffer(profile)
                panelMode = "edit"
                rebuildKeyboardUi()
                return
            }
            "switch_keyboard" -> {
                commitAvroBuffer(profile)
                val profiles = config.getJSONArray("profiles")
                activeProfileIndex = (activeProfileIndex + 1) % profiles.length()
                rebuildKeyboardUi()
                return
            }
            "backspace" -> {
                if (mode == "avro_phonetic" && avroBuffer.isNotEmpty()) {
                    avroBuffer.deleteCharAt(avroBuffer.length - 1)
                    rebuildKeyboardUi()
                    return
                }
                val selected = ic.getSelectedText(0)
                if (!selected.isNullOrEmpty()) {
                    ic.commitText("", 1)
                } else {
                    ic.deleteSurroundingText(1, 0)
                }
                lastKeyId = null
                return
            }
            "space" -> {
                if (mode == "avro_phonetic" && avroBuffer.isNotEmpty()) {
                    commitAvroBuffer(profile, " ")
                    rebuildKeyboardUi()
                } else {
                    commitWithCombos(profile, " ")
                }
                lastKeyId = null
                return
            }
            "enter" -> {
                if (mode == "avro_phonetic" && avroBuffer.isNotEmpty()) {
                    commitAvroBuffer(profile, "\n")
                    rebuildKeyboardUi()
                } else {
                    ic.commitText("\n", 1)
                }
                lastKeyId = null
                return
            }
        }

        val rawOut = if (isShifted && keyObj.optString("shiftOutput", "").isNotEmpty()) {
            keyObj.optString("shiftOutput")
        } else {
            keyObj.optString("output", "")
        }
        val doubleOut = keyObj.optString("doubleTapOutput", "")
        val tripleOut = keyObj.optString("tripleTapOutput", "")

        if (mode == "avro_phonetic" && rawOut.length == 1 && rawOut[0].isLetter()) {
            avroBuffer.append(rawOut)
            if (isShifted) isShifted = false
            rebuildKeyboardUi()
            return
        }

        val now = System.currentTimeMillis()
        if (keyId == lastKeyId && (now - lastTapTimeMs) <= tapWindowMs) {
            tapCount += 1
            if (tapCount == 2 && doubleOut.isNotEmpty()) {
                ic.deleteSurroundingText(lastInsertedLen, 0)
                commitWithCombos(profile, doubleOut)
                lastInsertedLen = doubleOut.length
                lastTapTimeMs = now
                return
            } else if (tapCount == 3 && tripleOut.isNotEmpty()) {
                ic.deleteSurroundingText(lastInsertedLen, 0)
                commitWithCombos(profile, tripleOut)
                lastInsertedLen = tripleOut.length
                lastTapTimeMs = now
                return
            }
        }

        tapCount = 1
        lastKeyId = keyId
        lastTapTimeMs = now
        commitWithCombos(profile, rawOut)
        lastInsertedLen = rawOut.length
        if (isShifted) {
            isShifted = false
            rebuildKeyboardUi()
        }
    }

    private fun commitAvroBuffer(profile: JSONObject, trailing: String = "") {
        if (avroBuffer.isEmpty()) {
            if (trailing.isNotEmpty()) commitWithCombos(profile, trailing)
            return
        }
        val bangla = AvroEngine.transliterate(avroBuffer.toString(), profile.optJSONArray("avroRules"))
        avroBuffer.clear()
        commitWithCombos(profile, bangla + trailing)
    }

    private fun commitWithCombos(profile: JSONObject, textToInsert: String) {
        val ic = currentInputConnection ?: return
        ic.commitText(textToInsert, 1)

        val rules = profile.optJSONArray("combinationRules") ?: return
        val before = ic.getTextBeforeCursor(24, 0)?.toString() ?: return
        for (i in 0 until rules.length()) {
            val rule = rules.optJSONObject(i) ?: continue
            if (!rule.optBoolean("enabled", true)) continue
            val seqRaw = rule.optString("sequence", "")
            val seq = if (seqRaw.contains("+")) seqRaw.replace("+", "") else seqRaw
            val out = rule.optString("output", "")
            if (seq.isNotEmpty() && before.endsWith(seq)) {
                ic.deleteSurroundingText(seq.length, 0)
                ic.commitText(out, 1)
                break
            }
        }
    }

    private fun renderEditPanel(root: LinearLayout) {
        val ic = currentInputConnection
        val grid = GridLayout(this).apply {
            columnCount = 4
            rowCount = 3
        }
        val actions = listOf(
            "◀ Left" to { moveCursor(-1) },
            "Right ▶" to { moveCursor(1) },
            "Select All" to { ic?.performContextMenuAction(android.R.id.selectAll); Unit },
            "Copy" to {
                val sel = ic?.getSelectedText(0)?.toString()
                if (!sel.isNullOrEmpty()) addToClipboard(sel)
                ic?.performContextMenuAction(android.R.id.copy); Unit
            },
            "Cut" to {
                val sel = ic?.getSelectedText(0)?.toString()
                if (!sel.isNullOrEmpty()) addToClipboard(sel)
                ic?.performContextMenuAction(android.R.id.cut); Unit
            },
            "Paste" to { ic?.performContextMenuAction(android.R.id.paste); Unit },
            "Start" to { ic?.setSelection(0, 0); Unit },
            "End" to {
                val et = ic?.getExtractedText(ExtractedTextRequest(), 0)
                val len = et?.text?.length ?: 0
                ic?.setSelection(len, len); Unit
            },
            "⌫ Word" to {
                val before = ic?.getTextBeforeCursor(32, 0)?.toString() ?: ""
                val trimmed = before.replace(Regex("\\S+\\s*$"), "")
                val delCount = before.length - trimmed.length
                if (delCount > 0) ic?.deleteSurroundingText(delCount, 0)
                Unit
            },
            "Clear All" to {
                ic?.performContextMenuAction(android.R.id.selectAll)
                ic?.commitText("", 1); Unit
            },
            "Back" to { panelMode = "keys"; rebuildKeyboardUi() }
        )

        for ((label, action) in actions) {
            val btn = Button(this).apply {
                text = label
                isAllCaps = false
                textSize = 12f
                setTextColor(Color.WHITE)
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#1E293B"))
                    cornerRadius = dp(8).toFloat()
                }
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0
                    height = dp(46)
                    columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    setMargins(dp(3), dp(3), dp(3), dp(3))
                }
                setOnClickListener { action() }
            }
            grid.addView(btn)
        }
        root.addView(grid)
    }

    private fun renderClipboardPanel(root: LinearLayout) {
        val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        val sysClip = cm.primaryClip?.getItemAt(0)?.text?.toString()
        if (!sysClip.isNullOrBlank()) addToClipboard(sysClip)

        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(190)
            )
        }
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }

        for (item in clipboardHistory) {
            val btn = Button(this).apply {
                text = item
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                textSize = 13f
                setTextColor(Color.WHITE)
                setPadding(dp(12), dp(8), dp(12), dp(8))
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#1E293B"))
                    cornerRadius = dp(8).toFloat()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { setMargins(0, 0, 0, dp(6)) }
                setOnClickListener {
                    currentInputConnection?.commitText(item, 1)
                }
            }
            list.addView(btn)
        }
        scroll.addView(list)
        root.addView(scroll)
    }

    private fun renderNumpadPanel(root: LinearLayout, fontSizeSp: Float) {
        val toggleBtn = Button(this).apply {
            text = if (numpadBangla) "বাংলা (১২৩) — Switch to 123" else "English (123) — Switch to ১২৩"
            isAllCaps = false
            textSize = 12f
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#134E4A"))
                cornerRadius = dp(7).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(36)
            ).apply { setMargins(0, 0, 0, dp(6)) }
            setOnClickListener {
                numpadBangla = !numpadBangla
                rebuildKeyboardUi()
            }
        }
        root.addView(toggleBtn)

        val items = if (numpadBangla) {
            listOf("১", "২", "৩", "+", "৪", "৫", "৬", "-", "৭", "৮", "৯", "×", "৳", "০", "⌫", "↵")
        } else {
            listOf("1", "2", "3", "+", "4", "5", "6", "-", "7", "8", "9", "*", ".", "0", "⌫", "↵")
        }

        val grid = GridLayout(this).apply { columnCount = 4 }
        for (sym in items) {
            val btn = Button(this).apply {
                text = sym
                isAllCaps = false
                textSize = fontSizeSp
                setTextColor(Color.WHITE)
                background = GradientDrawable().apply {
                    setColor(if (sym == "⌫") Color.parseColor("#7F1D1D") else if (sym == "↵") Color.parseColor("#1D4ED8") else Color.parseColor("#1E293B"))
                    cornerRadius = dp(8).toFloat()
                }
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0
                    height = dp(46)
                    columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    setMargins(dp(3), dp(3), dp(3), dp(3))
                }
                setOnClickListener {
                    when (sym) {
                        "⌫" -> currentInputConnection?.deleteSurroundingText(1, 0)
                        "↵" -> currentInputConnection?.commitText("\n", 1)
                        else -> currentInputConnection?.commitText(sym, 1)
                    }
                }
            }
            grid.addView(btn)
        }
        root.addView(grid)
    }

    private fun renderSymbolsPanel(root: LinearLayout, fontSizeSp: Float) {
        val symbols = listOf(
            "৳", "।", "॥", "ঁ", "ং", "ঃ", "্", "ৃ",
            "ক্ষ", "জ্ঞ", "ত্র", "শ্র", "ন্ত", "ন্দ", "ঙ্গ", "স্ত",
            "!", "@", "#", "%", "&", "*", "(", ")",
            "-", "_", "=", "+", "/", "?", "\"", "'"
        )
        val grid = GridLayout(this).apply { columnCount = 8 }
        for (sym in symbols) {
            val btn = Button(this).apply {
                text = sym
                isAllCaps = false
                textSize = fontSizeSp - 2f
                setTextColor(Color.WHITE)
                setPadding(0, 0, 0, 0)
                minWidth = 0
                minimumWidth = 0
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#1E293B"))
                    cornerRadius = dp(7).toFloat()
                }
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0
                    height = dp(42)
                    columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    setMargins(dp(2), dp(2), dp(2), dp(2))
                }
                setOnClickListener { currentInputConnection?.commitText(sym, 1) }
            }
            grid.addView(btn)
        }
        root.addView(grid)
    }

    private fun renderVoicePanel(root: LinearLayout) {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(16), dp(22), dp(16), dp(22))
        }
        val statusTv = TextView(this).apply {
            text = if (voiceListening) "শুনছি... বাংলায় কথা বলুন" else "বাংলা ভয়েস টাইপিং (bn-BD)"
            textSize = 14f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, dp(14))
        }
        val micBtn = Button(this).apply {
            text = if (voiceListening) "Stop Mic" else "🎙 Start Bangla Voice"
            isAllCaps = false
            textSize = 14f
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                setColor(if (voiceListening) Color.parseColor("#DC2626") else Color.parseColor("#059669"))
                cornerRadius = dp(24).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(dp(200), dp(48))
            setOnClickListener {
                if (voiceListening) {
                    speechRecognizer?.stopListening()
                    voiceListening = false
                    rebuildKeyboardUi()
                } else {
                    startBanglaVoice(statusTv)
                }
            }
        }
        box.addView(statusTv)
        box.addView(micBtn)
        root.addView(box)
    }

    private fun startBanglaVoice(statusTv: TextView) {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            statusTv.text = "Speech recognition unavailable on this device."
            return
        }
        speechRecognizer?.destroy()
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {
                    voiceListening = true
                    statusTv.text = "শুনছি... কথা বলুন"
                }
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {
                    voiceListening = false
                }
                override fun onError(error: Int) {
                    voiceListening = false
                    statusTv.text = "Mic permission or speech error ($error)"
                }
                override fun onPartialResults(partialResults: Bundle?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
                override fun onResults(results: Bundle?) {
                    voiceListening = false
                    val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    if (!matches.isNullOrEmpty()) {
                        val spoken = matches[0]
                            .replace("দাঁড়ি", "।")
                            .replace("কমা", ",")
                        currentInputConnection?.commitText("$spoken ", 1)
                        statusTv.text = "Inserted: $spoken"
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

    private fun moveCursor(delta: Int) {
        val ic = currentInputConnection ?: return
        val et = ic.getExtractedText(ExtractedTextRequest(), 0) ?: return
        val next = (et.selectionStart + delta).coerceIn(0, et.text.length)
        ic.setSelection(next, next)
    }

    private fun addToClipboard(text: String) {
        clipboardHistory.remove(text)
        clipboardHistory.add(0, text)
        if (clipboardHistory.size > 20) clipboardHistory.removeAt(clipboardHistory.size - 1)
    }

    private fun playKeySound() {
        val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        am.playSoundEffect(AudioManager.FX_KEY_CLICK, 0.7f)
    }

    private fun parseColorSafe(hex: String, fallback: String): Int {
        return try {
            Color.parseColor(hex)
        } catch (_: Exception) {
            Color.parseColor(fallback)
        }
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
    private fun dpFloat(v: Float): Float = v * resources.displayMetrics.density
}
