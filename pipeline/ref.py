"""Reference: pandas rolling(N).corr on simple daily returns. Prints one matrix for the page's JS to be checked against."""
import json, sys, pandas as pd
from pathlib import Path
def matrix(end, n=30):
    p = json.loads((Path(__file__).resolve().parents[1] / "docs/data/prices.json").read_text())
    df = pd.DataFrame({k: v for k, v in p.items() if k not in ("source", "fetched", "dates")}, index=p["dates"]).pct_change().dropna()
    df = df.loc[:end]; w = df.iloc[-n:]
    return w.corr().round(6), df.index[-1]
if __name__ == "__main__":
    m, d = matrix(sys.argv[1] if len(sys.argv) > 1 else "9999", int(sys.argv[2]) if len(sys.argv) > 2 else 30); print(d); print(m.loc["XLK", ["XLF", "XLE"]].to_dict())
