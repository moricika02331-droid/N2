package com.bornomala.keyboard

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
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    private lateinit var step1StatusTv: TextView
    private lateinit var step2StatusTv: TextView
    private lateinit var enableBtn: Button
    private lateinit var selectBtn: Button
    private val layoutButtons = mutableListOf<Pair<Int, Button>>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = getSharedPreferences("bornomala_prefs", MODE_PRIVATE)

        val scroll = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#0B1120"))
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(32))
        }

        val title = TextView(this).apply {
            text = "বর্ণমালা IME Setup & Keyboard Select"
            textSize = 21f
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, dp(6))
        }

        val subtitle = TextView(this).apply {
            text = "ধাপ ১ ও ২ সম্পন্ন করে আপনার পছন্দের বাংলা বা অভ্র কিবোর্ড সিলেক্ট করুন"
            textSize = 13f
            setTextColor(Color.parseColor("#94A3B8"))
            setPadding(0, 0, 0, dp(18))
        }

        // Step 1 Status + Button
        step1StatusTv = TextView(this).apply {
            textSize = 12.5f
            setPadding(0, 0, 0, dp(6))
        }
        enableBtn = makeActionButton("1. Enable Bornomala in Android Settings", "#0D9488") {
            startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
        }

        // Step 2 Status + Button
        step2StatusTv = TextView(this).apply {
            textSize = 12.5f
            setPadding(0, dp(6), 0, dp(6))
        }
        selectBtn = makeActionButton("2. Select Bornomala as Active Keyboard", "#1D4ED8") {
            val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
            imm.showInputMethodPicker()
        }

        root.addView(title)
        root.addView(subtitle)
        root.addView(step1StatusTv)
        root.addView(enableBtn)
        root.addView(step2StatusTv)
        root.addView(selectBtn)

        // Step 3: Default Keyboard Layout Selector
        val selectLayoutHeader = TextView(this).apply {
            text = "3. Choose Default Keyboard Layout:"
            textSize = 15f
            setTextColor(Color.WHITE)
            setPadding(0, dp(14), 0, dp(8))
        }
        root.addView(selectLayoutHeader)

        val profiles = loadProfiles()
        val savedIdx = prefs.getInt("selected_profile_index", 0)
        for (i in 0 until profiles.length()) {
            val p = profiles.getJSONObject(i)
            val pName = p.optString("name", "Layout ${i + 1}")
            val pMode = p.optString("mode", "custom_bangla")
            val btn = Button(this).apply {
                text = "$pName ($pMode)"
                isAllCaps = false
                textSize = 13.5f
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setPadding(dp(14), 0, dp(14), 0)
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    dp(44)
                ).apply { setMargins(0, 0, 0, dp(8)) }
                setOnClickListener {
                    prefs.edit().putInt("selected_profile_index", i).apply()
                    refreshLayoutButtons(i)
                }
            }
            layoutButtons.add(i to btn)
            root.addView(btn)
        }
        refreshLayoutButtons(savedIdx)

        // Step 4: Live Test Box
        val testLabel = TextView(this).apply {
            text = "4. Test Keyboard Here:"
            textSize = 14f
            setTextColor(Color.parseColor("#E2E8F0"))
            setPadding(0, dp(16), 0, dp(8))
        }

        val testInput = EditText(this).apply {
            hint = "এখানে টাইপ করে পরীক্ষা করুন..."
            setHintTextColor(Color.parseColor("#64748B"))
            setTextColor(Color.WHITE)
            textSize = 16f
            minLines = 3
            gravity = Gravity.TOP or Gravity.START
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1E293B"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#334155"))
            }
        }

        val settingsTitle = TextView(this).apply {
            text = "Quick Keyboard Settings"
            textSize = 16f
            setTextColor(Color.WHITE)
            setPadding(0, dp(22), 0, dp(10))
        }

        root.addView(testLabel)
        root.addView(testInput)
        root.addView(settingsTitle)

        addSlider(
            root,
            label = "Row Height (dp)",
            min = 36,
            max = 72,
            initial = prefs.getInt("row_height_dp", 48)
        ) { value -> prefs.edit().putInt("row_height_dp", value).apply() }

        addSlider(
            root,
            label = "Key Font Size (sp)",
            min = 13,
            max = 26,
            initial = prefs.getInt("font_size_sp", 17)
        ) { value -> prefs.edit().putInt("font_size_sp", value).apply() }

        addSlider(
            root,
            label = "Horizontal Gap (dp)",
            min = 0,
            max = 12,
            initial = prefs.getInt("h_gap_dp", 4)
        ) { value -> prefs.edit().putInt("h_gap_dp", value).apply() }

        addSlider(
            root,
            label = "Double/Triple Tap Window (ms)",
            min = 180,
            max = 600,
            initial = prefs.getInt("tap_window_ms", 340)
        ) { value -> prefs.edit().putInt("tap_window_ms", value).apply() }

        val soundSwitch = Switch(this).apply {
            text = "Key Press Sound"
            setTextColor(Color.parseColor("#E2E8F0"))
            isChecked = prefs.getBoolean("sound_enabled", true)
            setPadding(0, dp(10), 0, dp(10))
            setOnCheckedChangeListener { _, checked ->
                prefs.edit().putBoolean("sound_enabled", checked).apply()
            }
        }
        root.addView(soundSwitch)

        val hapticSwitch = Switch(this).apply {
            text = "Key Press Vibration"
            setTextColor(Color.parseColor("#E2E8F0"))
            isChecked = prefs.getBoolean("haptic_enabled", true)
            setPadding(0, dp(8), 0, dp(16))
            setOnCheckedChangeListener { _, checked ->
                prefs.edit().putBoolean("haptic_enabled", checked).apply()
            }
        }
        root.addView(hapticSwitch)

        scroll.addView(root)
        setContentView(scroll)
        refreshImeStatus()
    }

    override fun onResume() {
        super.onResume()
        refreshImeStatus()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) refreshImeStatus()
    }

    private fun refreshImeStatus() {
        val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
        val isEnabled = imm.enabledInputMethodList.any { it.packageName == packageName }
        val defaultIme = Settings.Secure.getString(contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: ""
        val isSelected = defaultIme.contains(packageName)

        if (isEnabled) {
            step1StatusTv.text = "✓ Step 1 Complete: Bornomala Keyboard is Enabled"
            step1StatusTv.setTextColor(Color.parseColor("#34D399"))
        } else {
            step1StatusTv.text = "○ Step 1 Required: Enable Bornomala in System Settings"
            step1StatusTv.setTextColor(Color.parseColor("#FBBF24"))
        }

        if (isSelected) {
            step2StatusTv.text = "✓ Step 2 Complete: Bornomala is Active Keyboard"
            step2StatusTv.setTextColor(Color.parseColor("#34D399"))
        } else {
            step2StatusTv.text = "○ Step 2 Required: Tap below to Select Bornomala Keyboard"
            step2StatusTv.setTextColor(Color.parseColor("#FBBF24"))
        }
    }

    private fun refreshLayoutButtons(selectedIdx: Int) {
        for ((idx, btn) in layoutButtons) {
            val active = idx == selectedIdx
            btn.setTextColor(if (active) Color.WHITE else Color.parseColor("#CBD5E1"))
            btn.background = GradientDrawable().apply {
                setColor(Color.parseColor(if (active) "#0F766E" else "#1E293B"))
                cornerRadius = dp(9).toFloat()
                setStroke(dp(1), Color.parseColor(if (active) "#2DD4BF" else "#334155"))
            }
        }
    }

    private fun loadProfiles() = try {
        val jsonText = assets.open("keyboard_config.json").bufferedReader().use { it.readText() }
        JSONObject(jsonText).getJSONArray("profiles")
    } catch (_: Exception) {
        org.json.JSONArray()
    }

    private fun makeActionButton(label: String, colorHex: String, onClick: () -> Unit): Button {
        return Button(this).apply {
            text = label
            isAllCaps = false
            setTextColor(Color.WHITE)
            textSize = 14f
            background = GradientDrawable().apply {
                setColor(Color.parseColor(colorHex))
                cornerRadius = dp(10).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(48)
            ).apply { setMargins(0, 0, 0, dp(10)) }
            setOnClickListener { onClick() }
        }
    }

    private fun addSlider(
        parent: LinearLayout,
        label: String,
        min: Int,
        max: Int,
        initial: Int,
        onChanged: (Int) -> Unit
    ) {
        val textView = TextView(this).apply {
            text = "$label: $initial"
            textSize = 13f
            setTextColor(Color.parseColor("#CBD5E1"))
            setPadding(0, dp(8), 0, dp(4))
        }
        val seek = SeekBar(this).apply {
            this.max = max - min
            progress = (initial - min).coerceIn(0, max - min)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                    val v = min + progress
                    textView.text = "$label: $v"
                    onChanged(v)
                }
                override fun onStartTrackingTouch(sb: SeekBar?) {}
                override fun onStopTrackingTouch(sb: SeekBar?) {}
            })
        }
        parent.addView(textView)
        parent.addView(seek)
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
}
