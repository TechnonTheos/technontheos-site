"""Builds ../../bible/reading/index.html from page.html and plan.json (make-plan.py writes plan.json),
and copies plan.json to ../../bible/reading/plan.json for the home page door."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'bible', 'reading')
HEBREW = 'כִּי אִם בְּתוֹרַת יְהוָה חֶפְצוֹ וּבְתוֹרָתוֹ יֶהְגֶּה יוֹמָם וָלָיְלָה'   # Ps 1:2 (OSHB, without accents)
plan = json.load(open(os.path.join(HERE, 'plan.json'), encoding='utf-8'))
page = open(os.path.join(HERE, 'page.html'), encoding='utf-8').read()
page = page.replace('/*__PLAN__*/', json.dumps(plan, ensure_ascii=False, separators=(',', ':'))).replace('__HEBREW__', HEBREW)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
# the home page's Daily Reading door reads today's readings from this copy
open(os.path.join(OUT, 'plan.json'), 'w', encoding='utf-8', newline='\n').write(json.dumps(plan, ensure_ascii=False, separators=(',', ':')))
print('wrote', os.path.join(OUT, 'index.html'), len(page), 'bytes')
