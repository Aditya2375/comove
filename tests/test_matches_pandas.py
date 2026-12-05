"""The page's JS correlation must equal pandas rolling(N).corr. Needs node and pandas."""
import json, subprocess, sys, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT / "pipeline"))
import ref
JS = """
const p=JSON.parse(require('fs').readFileSync(process.argv[1]));const S=['XLK','XLF','XLE'];const R={};
S.forEach(s=>R[s]=p[s].map((v,i)=>i?v/p[s][i-1]-1:null));
function corr(a,b,e,n){const s=e-n+1;let ma=0,mb=0;for(let i=s;i<=e;i++){ma+=R[a][i];mb+=R[b][i]}ma/=n;mb/=n;let sab=0,saa=0,sbb=0;for(let i=s;i<=e;i++){const x=R[a][i]-ma,y=R[b][i]-mb;sab+=x*y;saa+=x*x;sbb+=y*y}return sab/Math.sqrt(saa*sbb)}
const e=p.dates.indexOf(process.argv[2]);console.log(JSON.stringify([corr('XLK','XLF',e,+process.argv[3]),corr('XLK','XLE',e,+process.argv[3])]));
"""
class T(unittest.TestCase):
    def test_js_equals_pandas(self):
        d = json.loads((ROOT / "docs/data/prices.json").read_text()); end = d["dates"][-40]
        for n in (30, 60):
            m, last = ref.matrix(end, n); self.assertEqual(last, end)
            out = json.loads(subprocess.check_output(["node", "-e", JS, str(ROOT / "docs/data/prices.json"), end, str(n)]))
            self.assertAlmostEqual(out[0], m.loc["XLK", "XLF"], places=5); self.assertAlmostEqual(out[1], m.loc["XLK", "XLE"], places=5)
if __name__ == "__main__": unittest.main()
