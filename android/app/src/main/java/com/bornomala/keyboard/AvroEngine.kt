package com.bornomala.keyboard

import org.json.JSONArray

object AvroEngine {

    private data class Entry(
        val latin: String,
        val bangla: String,
        val kar: String = "",
        val isVowel: Boolean = false,
        val isConsonant: Boolean = false
    )

    private val baseVowels = listOf(
        Entry("rri", "ঋ", "ৃ", isVowel = true),
        Entry("OI", "ঐ", "ৈ", isVowel = true),
        Entry("OU", "ঔ", "ৌ", isVowel = true),
        Entry("oo", "উ", "ু", isVowel = true),
        Entry("ee", "ঈ", "ী", isVowel = true),
        Entry("ai", "ঐ", "ৈ", isVowel = true),
        Entry("au", "ঔ", "ৌ", isVowel = true),
        Entry("a", "আ", "া", isVowel = true),
        Entry("A", "আ", "া", isVowel = true),
        Entry("i", "ই", "ি", isVowel = true),
        Entry("I", "ঈ", "ী", isVowel = true),
        Entry("u", "উ", "ু", isVowel = true),
        Entry("U", "ঊ", "ূ", isVowel = true),
        Entry("e", "এ", "ে", isVowel = true),
        Entry("E", "এ", "ে", isVowel = true),
        Entry("O", "ও", "ো", isVowel = true),
        Entry("o", "অ", "", isVowel = true)
    )

    private val baseConsonants = listOf(
        Entry("chh", "ছ", isConsonant = true),
        Entry("kSh", "ক্ষ", isConsonant = true),
        Entry("ksh", "ক্ষ", isConsonant = true),
        Entry("Ng", "ঙ", isConsonant = true),
        Entry("NG", "ঞ", isConsonant = true),
        Entry("Rh", "ঢ়", isConsonant = true),
        Entry("Sh", "ষ", isConsonant = true),
        Entry("sh", "শ", isConsonant = true),
        Entry("kh", "খ", isConsonant = true),
        Entry("gh", "ঘ", isConsonant = true),
        Entry("ch", "চ", isConsonant = true),
        Entry("jh", "ঝ", isConsonant = true),
        Entry("Th", "ঠ", isConsonant = true),
        Entry("Dh", "ঢ", isConsonant = true),
        Entry("th", "থ", isConsonant = true),
        Entry("dh", "ধ", isConsonant = true),
        Entry("ph", "ফ", isConsonant = true),
        Entry("bh", "ভ", isConsonant = true),
        Entry("ng", "ং", isConsonant = false),
        Entry("k", "ক", isConsonant = true),
        Entry("g", "গ", isConsonant = true),
        Entry("c", "চ", isConsonant = true),
        Entry("j", "জ", isConsonant = true),
        Entry("T", "ট", isConsonant = true),
        Entry("D", "ড", isConsonant = true),
        Entry("N", "ণ", isConsonant = true),
        Entry("t", "ত", isConsonant = true),
        Entry("d", "দ", isConsonant = true),
        Entry("n", "ন", isConsonant = true),
        Entry("p", "প", isConsonant = true),
        Entry("f", "ফ", isConsonant = true),
        Entry("b", "ব", isConsonant = true),
        Entry("v", "ভ", isConsonant = true),
        Entry("m", "ম", isConsonant = true),
        Entry("z", "য", isConsonant = true),
        Entry("Z", "্য", isConsonant = false),
        Entry("r", "র", isConsonant = true),
        Entry("R", "ড়", isConsonant = true),
        Entry("l", "ল", isConsonant = true),
        Entry("S", "শ", isConsonant = true),
        Entry("s", "স", isConsonant = true),
        Entry("h", "হ", isConsonant = true),
        Entry("y", "য়", isConsonant = true),
        Entry("Y", "য়", isConsonant = true),
        Entry("w", "ও", isConsonant = false),
        Entry("x", "ক্স", isConsonant = true)
    )

    private val extraMap = mapOf(
        '^' to "ঁ",
        ':' to "ঃ",
        '.' to "।",
        '0' to "০",
        '1' to "১",
        '2' to "২",
        '3' to "৩",
        '4' to "৪",
        '5' to "৫",
        '6' to "৬",
        '7' to "৭",
        '8' to "৮",
        '9' to "৯"
    )

    fun transliterate(input: String, customRules: JSONArray? = null): String {
        if (input.isEmpty()) return ""
        val customEntries = mutableListOf<Entry>()
        if (customRules != null) {
            for (i in 0 until customRules.length()) {
                val obj = customRules.optJSONObject(i) ?: continue
                if (!obj.optBoolean("enabled", true)) continue
                if (obj.optString("category") == "custom") {
                    val pat = obj.optString("pattern", "").trim()
                    val bn = obj.optString("bangla", "").trim()
                    if (pat.isNotEmpty() && bn.isNotEmpty() && !pat.contains("/")) {
                        customEntries.add(Entry(pat, bn, isConsonant = false))
                    }
                }
            }
        }
        val allEntries = (customEntries + baseVowels + baseConsonants)
            .sortedByDescending { it.latin.length }

        val sb = StringBuilder()
        var i = 0
        var prevConsonant = false
        var prevVowel = false

        while (i < input.length) {
            if (i + 1 < input.length && input.substring(i, i + 2) == ",,") {
                sb.append("্")
                prevConsonant = false
                prevVowel = false
                i += 2
                continue
            }

            var matched: Entry? = null
            for (e in allEntries) {
                if (input.startsWith(e.latin, i)) {
                    matched = e
                    break
                }
            }

            if (matched != null) {
                if (matched.isVowel) {
                    if (prevConsonant) {
                        sb.append(matched.kar)
                    } else if (prevVowel && matched.latin == "o") {
                        sb.append("ও")
                    } else {
                        sb.append(matched.bangla)
                    }
                    prevConsonant = false
                    prevVowel = true
                } else if (matched.isConsonant) {
                    if (prevConsonant) {
                        sb.append("্").append(matched.bangla)
                    } else {
                        sb.append(matched.bangla)
                    }
                    prevConsonant = true
                    prevVowel = false
                } else {
                    sb.append(matched.bangla)
                    prevConsonant = false
                    prevVowel = false
                }
                i += matched.latin.length
                continue
            }

            val ch = input[i]
            sb.append(extraMap[ch] ?: ch.toString())
            prevConsonant = false
            prevVowel = false
            i += 1
        }
        return sb.toString()
    }
}
