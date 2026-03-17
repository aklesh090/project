# fix_all.py
import os
import glob

files = glob.glob(r"e:\aklesh\GS SYSTEM SCANNER INPUT LATEST\NEW PROJECT\public\*.js") + \
        glob.glob(r"e:\aklesh\GS SYSTEM SCANNER INPUT LATEST\NEW PROJECT\public\*.html")

fixes = [
    ("ðŸ\"ˆ", "📈"), ("ðŸ\"‰", "📉"), ("ðŸš¨", "🚨"), ("ðŸ'°", "💰"),
    ("ðŸ'¡", "💡"), ("ðŸ\"¦", "📦"), ("ðŸ¤–", "🤖"), ("ðŸŽ¯", "🎯"),
    ("ðŸ\"Š", "📊"), ("ðŸ†", "🏆"), ("ðŸ\"", "🔍"), ("ðŸ\"", "📝"),
    ("ðŸ\"‹", "📋"), ("ðŸ\"Œ", "📌"), ("ðŸ•", "🕐"), ("✅", "✅"),
    ("âœ…", "✅"), ("â°", "⏰"), ("â—", "❗"), ("â€\"", "—"),
    ("â€\"", "–"), ("â€˜", "‘"), ("â€™", "’"),
    ("â€œ", "“"), ("â€", "”"), ("â†'", "→"),
    ("Â·", "·"), ("â‚¹", "₹"), ("â€¦", "…"), ("Â", ""),
    ("âŒ›", "⌛"), ("âž•", "➕"), ("â–¶ï¸", "▶️"), ("âŒ¨ï¸", "⌨️"),
    ("âš ï¸", "⚠️"), ("â Œ", "❌"), ("â†’", "→"),
    ("ðŸ“ˆ", "📈"), ("ðŸ“‰", "📉"), ("ðŸ’°", "💰"), ("ðŸ“¦", "📦"),
    ("ðŸ’¡", "💡"), ("””", "—"), ("”", '"'), ("“", '"')
]

for fp in files:
    try:
        with open(fp, "r", encoding="utf-8") as f:
            text = f.read()
            
        count = 0
        for bad, good in fixes:
            if bad in text:
                count += text.count(bad)
                text = text.replace(bad, good)
                
        text = text.replace("â Œ No product found", "❌ No product found")
        text = text.replace("âš ï¸  <strong>", "⚠️ <strong>")
        text = text.replace("âœ… Found:", "✅ Found:")

        if count > 0:
            with open(fp, "w", encoding="utf-8", newline="\n") as f:
                f.write(text)
            print(f"Fixed {count} corrupted sequences in {os.path.basename(fp)}")
    except Exception as e:
        pass
