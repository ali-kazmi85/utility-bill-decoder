import base64, json, os, sys, time, urllib.request, concurrent.futures as cf
key = os.environ["OPENAI_API_KEY"]
img = base64.b64encode(open(sys.argv[1], "rb").read()).decode()
models = sys.argv[2].split(",")
prompt = ("Read this electricity bill. Return ONLY JSON with keys: current_bill, total_taxes, gst, electricity_duty, "
          "municipal_tax, units_consumed, history (list of {month: 'YYYY-MM', units: number} for the consumption history table). "
          "Numbers as printed, no commas. Use null if not visible.")
expected = {"current_bill": 3430.24, "total_taxes": 569.62, "gst": 520.21, "electricity_duty": 29.41,
            "municipal_tax": 20, "units_consumed": 151}
def run(m):
    body = {"model": m, "input": [{"role": "user", "content": [
        {"type": "input_text", "text": prompt},
        {"type": "input_image", "image_url": f"data:image/png;base64,{img}", "detail": "high"}]}]}
    req = urllib.request.Request("https://api.openai.com/v1/responses", json.dumps(body).encode(),
        {"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    t = time.time()
    try:
        r = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        return m, f"HTTP {e.code}: {json.load(e).get('error',{}).get('message','')[:120]}"
    except Exception as e:
        return m, f"ERR {e}"
    dt = time.time() - t
    txt = "".join(c.get("text","") for o in r.get("output",[]) if o.get("type")=="message" for c in o["content"])
    try:
        d = json.loads(txt.strip().strip("`").removeprefix("json"))
    except Exception:
        return m, f"{dt:.0f}s unparseable: {txt[:100]}"
    ok = [k for k,v in expected.items() if d.get(k) is not None and abs(float(d[k])-v) < 0.01]
    h = {x.get("month"): x.get("units") for x in d.get("history") or []}
    hist = f"Jul25={h.get('2025-07')} Aug25={h.get('2025-08')} n={len(h)}"
    u = r.get("usage", {})
    return m, f"{dt:.0f}s  {len(ok)}/{len(expected)} fields ok  miss={[k for k in expected if k not in ok]}  {hist}  tok in/out={u.get('input_tokens')}/{u.get('output_tokens')}"
with cf.ThreadPoolExecutor(10) as ex:
    for m, res in ex.map(run, models):
        print(f"{m:16} {res}")
