"""python3 compare.py。可将内置数据替换为 cases.jsonl，每行与下面的字典同结构。"""
import json
from pathlib import Path
from collections import defaultdict

path = Path('cases.jsonl')
cases = [
    dict(id='A', group='事实', expected='7天', old='7天', new='14天'),
    dict(id='B', group='无答案', expected='未知', old='包邮', new='未知'),
    dict(id='C', group='格式', expected='A17', old='A-17', new='A17'),
]
if path.exists():
    cases = [json.loads(line) for line in path.read_text(encoding='utf-8').splitlines() if line.strip()]

assert cases and len({x['id'] for x in cases}) == len(cases)
counts = defaultdict(lambda: [0, 0, 0])
for case in cases:
    before, after = [case[v] == case['expected'] for v in ('old', 'new')]
    row = counts[case['group']]
    row[0] += before
    row[1] += after
    row[2] += 1
    if before and not after:
        print('退步，请复核', case)
for group, (old, new, total) in counts.items():
    print(group, total, '旧版 %.1f%% 新版 %.1f%%' % (100 * old/total, 100 * new/total))
# 练习：加入人工盲评结果，单独统计与机器规则不一致的样本。
