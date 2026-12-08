"""GEO test: stesse domande a Perplexity, Google AI Mode e ChatGPT; fonti citate e quota di citazione.
Gavriel La Stella, gavriellastella.com. MIT."""
import argparse, json, re, time, urllib.parse
from playwright.sync_api import sync_playwright

SEL = {
    'perplexity': {'url': 'https://www.perplexity.ai/search?q={q}', 'wait': 22, 'sources_btn': r'^\d+ sources$', 'answer': 'main'},
    'aimode': {'url': 'https://www.google.com/search?udm=50&hl=it&q={q}', 'wait': 14, 'answer': 'main'},
    'chatgpt': {'url': 'https://chatgpt.com/?temporary-chat=true&q={q}', 'wait': 30, 'send': 'button[data-testid="send-button"]', 'answer': 'main'},
}

def domains(page):
    hrefs = page.eval_on_selector_all('a[href^="http"]', 'els => els.map(a => a.href)')
    out = set()
    for h in hrefs:
        d = urllib.parse.urlparse(h).netloc.lower().replace('www.', '')
        if d and not any(x in d for x in ('google.', 'perplexity.ai', 'chatgpt.com', 'openai.com', 'gstatic', 'googleusercontent')):
            out.add(d)
    return sorted(out)

def ask(page, engine, q):
    s = SEL[engine]
    page.goto(s['url'].format(q=urllib.parse.quote(q)))
    if s.get('send'):
        try:
            page.wait_for_selector(s['send'], timeout=15000); page.click(s['send'])
        except Exception:
            pass
    time.sleep(s['wait'])
    if s.get('sources_btn'):
        for b in page.query_selector_all('button, a, div[role=button]'):
            if re.match(s['sources_btn'], (b.inner_text() or '').strip()):
                b.click(); time.sleep(2); break
    text = page.inner_text(s['answer'])[:4000]
    return text, domains(page)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--questions', required=True); ap.add_argument('--domain', required=True)
    ap.add_argument('--profile', required=True); ap.add_argument('--out', default='risultati.json')
    ap.add_argument('--engines', default='perplexity,aimode,chatgpt')
    a = ap.parse_args()
    qs = [l.strip() for l in open(a.questions, encoding='utf-8') if l.strip()]
    res = {'domain': a.domain, 'date': time.strftime('%Y-%m-%d'), 'engines': {}}
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(a.profile, headless=False, viewport={'width': 1366, 'height': 900})
        page = ctx.new_page()
        for e in a.engines.split(','):
            rows = []
            for q in qs:
                try:
                    text, ds = ask(page, e, q)
                except Exception as ex:
                    text, ds = 'ERRORE: %s' % ex, []
                rows.append({'q': q, 'answer': text, 'domains': ds, 'cited': any(a.domain in d for d in ds)})
                print(e, '|', q[:60], '|', 'CITATO' if rows[-1]['cited'] else '-', '|', ', '.join(ds[:6]))
            res['engines'][e] = {'rows': rows, 'share': round(sum(r['cited'] for r in rows) / max(1, len(rows)), 2)}
        ctx.close()
    json.dump(res, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({e: v['share'] for e, v in res['engines'].items()})

if __name__ == '__main__':
    main()
