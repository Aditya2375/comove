# comove

**Live: https://aditya2375.github.io/comove/**

Rolling correlation of simple daily returns across the 11 SPDR sector ETFs (XLK, XLF, XLE, XLV, XLY, XLP, XLI, XLU, XLB, XLRE, XLC). Pick an end date and lookback (default 30 returns). Every value is printed in its cell; the colour scale is fixed at -1 to +1. Click a cell to see that pair's rolling correlation over time.

Checked against pandas: `tests/test_matches_pandas.py` compares the page's JS with `rolling(N).corr()` equivalent output (needs node and pandas). With the shipped data, XLK/XLF over the last 30 returns ending 2026-12-04 is 0.44 and XLK/XLE is 0.16.

Short windows are noisy, correlation is not causation. Data: Yahoo Finance adjusted closes (about 3 years), `pipeline/fetch.py`. Not investment advice. MIT OR Apache-2.0.
