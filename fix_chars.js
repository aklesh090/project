// fix_chars.js — fix corrupted UTF-8 emoji sequences in app.js
const fs = require('fs');
const file = 'public/app.js';
let t = fs.readFileSync(file, 'utf8');

const pairs = [
    // mojibake from PowerShell double-encoding: original emoji → corrupted → fix
    ['ðŸ"ˆ', '📈'], ['ðŸ"‰', '📉'], ['ðŸš¨', '🚨'], ['ðŸ'°', '💰'],
    ['ðŸ'¡', '💡'], ['ðŸ"¦', '📦'], ['ðŸ¤–', '🤖'], ['ðŸŽ¯', '🎯'],
    ['ðŸ"Š', '📊'], ['ðŸ†', '🏆'], ['ðŸ"', '🔍'], ['ðŸ"', '📝'],
    ['ðŸ"‹', '📋'], ['ðŸ"Œ', '📌'], ['ðŸ•', '🕐'], ['✅', '✅'],
    ['âœ…', '✅'], ['â°', '⏰'], ['â—', '❗'], ['â€"', '—'],
    ['â€"', '–'], ['â€˜', '\u2018'], ['â€™', '\u2019'],
    ['â€œ', '\u201C'], ['â€', '\u201D'], ['â†'', '→'],
    ['Â·', '·'], ['â‚¹', '₹'], ['â€¦', '…'], ['Â', ''],
];

let count = 0;
for (const [bad, good] of pairs) {
    while (t.includes(bad)) { t = t.split(bad).join(good); count++; }
}

fs.writeFileSync(file, t, 'utf8');
console.log('Done. Replacements:', count);
