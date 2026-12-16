"""python3 rag.py。每条记录包含问题、正确文档集合、检索排名、引用文档。"""
rows = [
    ('退货运费', {'v2.1','v2.2'}, ['v1.1','v2.1','x','v2.2','y'], 'v1.1'),
    ('退货期限', {'v2.3'}, ['v2.3','x','y','z','v1.3'], 'v2.3'),
    ('折扣政策', set(), ['x','y','z','v1.3','v2.3'], None),
]
for k in [3, 5]:
    scores = []
    for question, gold, hits, citation in rows:
        if not gold:
            print(question, '无答案题，是否未引用', citation is None)
            continue
        found = gold.intersection(hits[:k])
        scores.append(len(found) / len(gold))
        print(question, '漏掉', sorted(gold-found), '引用命中', citation in found)
    print('平均 Recall@', k, sum(scores)/len(scores) if scores else '无可评样本')
# 练习：同一正确文档也可能指向错误段落。加入片段编号和人工判定的断言支持标签。
