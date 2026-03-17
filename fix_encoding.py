# fix_encoding.py
import os

fp = r"e:\aklesh\GS SYSTEM SCANNER INPUT LATEST\NEW PROJECT\public\app.js"
with open(fp, "r", encoding="utf-8") as f:
    text = f.read()

fixes = [
    ("ðŸ\"ˆ", "📈"), 
    ("ðŸ\"‰", "📉"), 
    ("ðŸš¨", "🚨"), 
    ("ðŸ'°", "💰"),
    ("ðŸ'¡", "💡"), 
    ("ðŸ\"¦", "📦"), 
    ("ðŸ¤–", "🤖"), 
    ("ðŸŽ¯", "🎯"),
    ("ðŸ\"Š", "📊"), 
    ("ðŸ†", "🏆"), 
    ("ðŸ\"", "🔍"), 
    ("ðŸ\"", "📝"),
    ("ðŸ\"‹", "📋"), 
    ("ðŸ\"Œ", "📌"), 
    ("ðŸ•", "🕐"), 
    ("✅", "✅"),
    ("âœ…", "✅"), 
    ("â°", "⏰"), 
    ("â—", "❗"), 
    ("â€\"", "—"),
    ("â€\"", "–"), 
    ("â€˜", "‘"), 
    ("â€™", "’"),
    ("â€œ", "“"), 
    ("â€", "”"), 
    ("â†'", "→"),
    ("Â·", "·"), 
    ("â‚¹", "₹"), 
    ("â€¦", "…"), 
    ("Â", ""),
    ("âŒ›", "⌛"), 
    ("âž•", "➕"), 
    ("â–¶ï¸", "▶️"), 
    ("âŒ¨ï¸", "⌨️"),
    ("âš ï¸", "⚠️"), 
    ("â Œ", "❌"), 
    ("â†’", "→"),
    # Add new ones found in the grep
    ("ðŸ“ˆ", "📈"),
    ("ðŸ“‰", "📉"),
    ("ðŸ’°", "💰"),
    ("ðŸ“¦", "📦"),
    ("ðŸ’¡", "💡"),
    ("””", "—"),  # Sometimes em-dash became two right quotes
]

count = 0
for bad, good in fixes:
    if bad in text:
        count += text.count(bad)
        text = text.replace(bad, good)

with open(fp, "w", encoding="utf-8", newline="\n") as f:
    f.write(text)

print(f"Fixed {count} corrupted sequences in app.js")
