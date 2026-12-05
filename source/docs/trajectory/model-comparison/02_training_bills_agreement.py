import base64, json, os, sys, time, urllib.request, concurrent.futures as cf, collections
key = os.environ["OPENAI_API_KEY"]
bills = sys.argv[1].split(","); models = sys.argv[2].split(",")
F = ["tariff","sanctioned_load_kw","bill_month","due_date","previous_reading","current_reading","units_consumed",
     "total_charges","total_taxes","current_bill","arrears","payable_within_due_date","payable_after_due_date"]
prompt = ("Read this Pakistani electricity bill. Return ONLY a JSON object with keys: " + ", ".join(F) +
  ", tax_lines (list of numbers, each line in the tax/government section), history (list of {month:'YYYY-MM', units:number}). "
  "Dates YYYY-MM-DD, bill_month YYYY-MM. Numbers as JSON numbers exactly as printed, no commas; credits (CR) negative. "
  "null if not printed/blank/covered/unreadable. Do not guess.")
def call(m, path):
    img = base64.b64encode(open(path,"rb").read()).decode()
    mime = "image/jpeg" if path.endswith("jpg") else "image/png"
    body = {"model": m, "input": [{"role":"user","content":[{"type":"input_text","text":prompt},
            {"type":"input_image","image_url":f"data:{mime};base64,{img}","detail":"high"}]}]}
    req = urllib.request.Request("https://api.openai.com/v1/responses", json.dumps(body).encode(),
          {"Authorization":f"Bearer {key}","Content-Type":"application/json"})
    t=time.time()
    try: r = json.load(urllib.request.urlopen(req, timeout=300))
    except Exception as e: return None, str(e)[:80], 0
    txt = "".join(c.get("text","") for o in r.get("output",[]) if o.get("type")=="message" for c in o["content"])
    try: return json.loads(txt.strip().strip("`").removeprefix("json")), None, time.time()-t
    except Exception: return None, "unparseable", 0
def num(x):
    try: return float(str(x).replace(",",""))
    except: return None
jobs = [(m,b) for b in bills for m in models]
with cf.ThreadPoolExecutor(16) as ex:
    res = dict(zip(jobs, ex.map(lambda j: call(j[0], f"context/train/bills/{j[1]}"), jobs)))
score = collections.Counter(); checks = collections.Counter()
for b in bills:
    print(f"\n=== {b}")
    for f in F:
        vals = {m: (res[(m,b)][0] or {}).get(f, "ERR") for m in models}
        if len(set(map(str, vals.values()))) > 1:
            print(f"  DISAGREE {f}: " + " | ".join(f"{m}={v}" for m,v in vals.items()))
        # majority vote
        c = collections.Counter(map(str, vals.values())); maj = c.most_common(1)[0][0]
        for m,v in vals.items(): score[m] += str(v)==maj
    for m in models:
        d, err, dt = res[(m,b)]
        if err: print(f"  {m}: ERROR {err}"); continue
        p,c,u = num(d.get("previous_reading")), num(d.get("current_reading")), num(d.get("units_consumed"))
        tl = [num(x) for x in d.get("tax_lines") or [] if num(x) is not None]; tt = num(d.get("total_taxes"))
        ok1 = None if None in (p,c,u) else abs((c-p)-u) < 0.5
        ok2 = None if (tt is None or not tl) else abs(sum(tl)-tt) < 0.6
        checks[m] += (ok1 is not False) + (ok2 is not False)
        print(f"  {m:14} {dt:4.0f}s  reading-check={ok1}  tax-sum-check={ok2}  history_n={len(d.get('history') or [])}")
print("\nAgreement with majority (out of", len(F)*len(bills), "):", dict(score))
print("Arithmetic checks passed (out of", 2*len(bills), "):", dict(checks))
