/* Fix corrupted emoji/characters in app.js caused by PowerShell double-encoding */
'use strict';
const fs = require('fs');
const path = require('path');

const FILES = [
    'public/app.js',
    'public/analysis.js',
    'public/index.html',
    'public/login.html',
];

// These are the corrupted UTF-8 sequences as they appear in a Latin-1 re-read file
// Format: [corrupted, correct]
const FIXES = [
    // Emojis -- appear as mojibake when UTF-8 bytes read as Latin-1 then re-encoded as UTF-8
    ['\u00f0\u009f\u0094\u0088', '\ud83d\udcc8'],  // 📈
    ['\u00f0\u009f\u0094\u0089', '\ud83d\udcc9'],  // 📉
    ['\u00f0\u009f\u009a\u00a8', '\ud83d\udea8'],  // 🚨
    ['\u00f0\u009f\u0092\u00b0', '\ud83d\udcb0'],  // 💰
    ['\u00f0\u009f\u0092\u00a1', '\ud83d\udca1'],  // 💡
    ['\u00f0\u009f\u0094\u00a6', '\ud83d\udca6'],  // 💦
    ['\u00f0\u009f\u0093\u00a6', '\ud83d\udce6'],  // 📦
    ['\u00f0\u009f\u0093\u0088', '\ud83d\udcc8'],  // 📈 alt
    ['\u00f0\u009f\u0094\u008e', '\ud83d\udd0e'],  // 🔎
    ['\u00f0\u009f\u008e\u00af', '\ud83c\udfaf'],  // 🎯
    ['\u00f0\u009f\u00a4\u0096', '\ud83e\udd16'],  // 🤖
    ['\u00f0\u009f\u0097\u00a1', '\ud83d\udde1'],  // 🗡
    // Punctuation
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u00e2\u0080\u009c', '\u2013'],   // en dash
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u00e2\u0080\u009d', '\u2014'],   // em dash
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u009d', '\u201d'],                // right "
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u0153', '\u201c'],                // left "
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u02dc', '\u2018'],                // left '
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u2122', '\u2019'],                // right '
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u00a6', '\u2026'],                // ellipsis
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u201c', '\u2014'],                // em dash alt
    ['\u00c3\u00a2\u00e2\u0082\u00ac\u0090', '\u2190'],                // ←
    ['\u00c3\u00a2\u0086\u2019', '\u2192'],                            // →
    ['\u00c3\u00a2\u20ac\u00b9', '\u20b9'],                            // ₹ rupee
    ['\u00c3\u00a2\u201a\u00ac\u00a2', '\u20ac'],                      // €
    ['\u00c3\u0082\u00c2\u00b7', '\u00b7'],                            // ·
    ['\u00c3\u0082\u00c2\u00b0', '\u00b0'],                            // °
    // Simple double-encoding: UTF-8 bytes read as Latin-1, then that string encoded again as UTF-8
    // The pattern: original byte 0xE2 0x80 0x94 (em dash) becomes Ã¢â‚¬â€œ
    ['\u00c3\u00a2\u00c2\u00b9', '\u20b9'],   // ₹ cheapo
    ['\u00e2\u20ac\u009d', '\u20b9'],
    ['\u00e2\u0082\u00b9', '\u20b9'],
    // The actual corrupted emoji strings that appear in the browser
    ['ðŸ"ˆ', '📈'],
    ['ðŸ"‰', '📉'],
    ['ðŸš¨', '🚨'],
    ['ðŸ'°', '💰'],
    ['ðŸ'¡', '💡'],
    ['ðŸ"¦', '📦'],
    ['ðŸ¤–', '🤖'],
    ['ðŸŽ¯', '🎯'],
    ['ðŸ"', '🔍'],
    ['ðŸ"Š', '📊'],
    ['ðŸ† ', '🏆'],
    ['âœ…', '✅'],
    ['â ¸ï¸', '⚸️'],
    ['â€"', '\u2014'],   // em dash
    ['â€"', '\u2013'],   // en dash
    ['â€˜', '\u2018'],
    ['â€™', '\u2019'],
    ['â€œ', '\u201C'],
    ['â€', '\u201D'],
    ['â†'', '\u2192'],
    ['Â·', '\u00b7'],
    ['â‚¹', '\u20b9'],
    ['â€¦', '\u2026'],
    ['â—', '\u2756'],
    ['\u200b', ''],   // zero-width space cleanup
    // Fix the backslash-underscore artifact introduced in comments
    ['\\u2500\u2500 Gemini AI Enhancement \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\\_prediction',
     '// \u2500\u2500 Gemini AI Enhancement \u2500\u2500 prediction window'],
    ['\\"—\\"', '"\u2014"'],    // in JS code
];

let total = 0;

FILES.forEach(rel => {
    const fp = path.join(__dirname, rel);
    if (!fs.existsSync(fp)) { console.log('Skip (not found):', rel); return; }

    let text = fs.readFileSync(fp, 'utf8');
    const orig = text;
    let n = 0;

    FIXES.forEach(([bad, good]) => {
        while (text.includes(bad)) {
            text = text.split(bad).join(good);
            n++;
        }
    });

    if (text !== orig) {
        fs.writeFileSync(fp, text, 'utf8');
        console.log('FIXED', n, 'occurrences in', rel);
        total += n;
    } else {
        console.log('clean:', rel);
    }
});

console.log('\nTotal fixes:', total);
