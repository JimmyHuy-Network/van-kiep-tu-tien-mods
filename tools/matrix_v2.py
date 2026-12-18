"""Offline comparison of schools and combo cores with pinned 0.3.4 assets.
Run python3 matrix_v2.py GAME_JS REACT_JS CONTENT_JSON OLD_V2 NEW_V2 OUTPUT_DIR [STAGE ...].
Requires Python Playwright and Chromium. No downloads or persistent profile.
"""
import hashlib
import sys
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


def read(path, digest):
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected SHA256 for {path}")
    return data.decode()


game = read(sys.argv[1], '581c801d8d39f9b5cb6e95cd6deaa6bdb7e6706f555d17185812e0e393e4f7d8')
react = read(sys.argv[2], '3670321a3c86944504f864256fcdedf11f5d526eb37a3b0e1a724db2e28a8521')
content = read(sys.argv[3], '2aae82b85747796cffecc673f13e9afdcccc7e50724ee772c7f804a8fd865fdb')
game = game.split('Hoi();feo();Teo();NFt();iei();Ati();Cti();VZt();const Seo=')[0] + (
    'Object.assign(window,{Yg:Am,yx:OB,__:e_,tvn:AMn,n2:NO,se:ce});'
)

def handle(route):
    path = route.request.url.split('/')[-1]
    if path == '':
        route.fulfill(content_type='text/html', body='<div id="hud"></div><script type=module src="game.js"></script>')
    elif path in ['react-dnKALbU0.js', 'game.js']:
        route.fulfill(content_type='application/javascript', body=game if path == 'game.js' else react)
    elif path == 'data':
        route.fulfill(content_type='application/json', body=content)
    else:
        route.abort()


# Observe the native termination flag before wS maps both timeout and escape to boChay.
hook = 'function Ow(e,n){'
assert game.count(hook) == 1
game = game.replace(hook, hook+'window.endState=e.ketThuc;')
old, current = [json.loads(Path(path).read_bytes()) for path in sys.argv[4:6]]
out = Path(sys.argv[6])
out.mkdir(parents=True, exist_ok=True)


def core(data, key, stage):
    level = str(max(1, stage))
    if key in data['mau']:
        return data['mau'][key].get(level, [])
    return data['combos'].get(key, {}).get('giaiDoan', {}).get(level, {}).get('core', [])


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(service_workers='block')
    page.route('**/*', handle)
    page.goto('https://offline.invalid/')
    page.evaluate(Path(__file__).with_suffix('.js').read_text())
    for stage in map(int, sys.argv[7:] or range(6)):
        for key in [*current['mau'], *current['combos']]:
            target = out / f'{stage}-{key}.json'
            args = dict(stage=stage, key=key, old=core(old,key,stage), current=core(current,key,stage))
            if target.exists():
                row = json.loads(target.read_bytes())
                expected = [list(dict.fromkeys(x[0] for x in args[k])) for k in ('old', 'current', 'current')]
                if row['stage'] != stage or row['key'] != key or [v['ids'] for v in row['variants']] != expected:
                    raise ValueError(f'Mismatched checkpoint: {target}')
                continue
            row = page.evaluate('args=>runCell(args)',args)
            tmp = target.with_suffix('.partial')
            tmp.write_text(json.dumps(row, separators=(',',':')))
            tmp.replace(target)
            print(stage,key,len(row['foes']),[v['outcomes'].count('W') for v in row['variants']],flush=True)
    browser.close()
