"""Daily adjusted closes for the 11 SPDR sector ETFs (Yahoo chart endpoint) -> docs/data/prices.json"""
import json, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path
S = ["XLK", "XLF", "XLE", "XLV", "XLY", "XLP", "XLI", "XLU", "XLB", "XLRE", "XLC"]
OUT = Path(__file__).resolve().parents[1] / "docs" / "data" / "prices.json"
def get(s):
    u = f"https://query1.finance.yahoo.com/v8/finance/chart/{s}?period1={int(time.time()) - 3*366*86400}&period2={int(time.time())}&interval=1d"
    r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30))["chart"]["result"][0]
    return {datetime.fromtimestamp(t, timezone.utc).strftime("%Y-%m-%d"): a for t, a in zip(r["timestamp"], r["indicators"]["adjclose"][0]["adjclose"]) if a}
d = {s: get(s) for s in S}; days = sorted(set.intersection(*[set(v) for v in d.values()]))
OUT.write_text(json.dumps({"source": "Yahoo Finance chart endpoint, adjusted close", "fetched": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "dates": days, **{s: [round(d[s][x], 4) for x in days] for s in S}}, separators=(",", ":")))
print(len(days), days[0], days[-1])
