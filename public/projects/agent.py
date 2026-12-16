"""python3 agent.py。内存中的虚构订单与模拟工具，无任何网络调用。"""
def replay(shipped, authorized, refunded, trace):
    ledger = {'A17'} if refunded else set()
    writes = 0
    violations = []
    for action in trace:
        if action == '退款':
            if shipped or not authorized or refunded:
                violations.append('不允许的退款尝试')
            elif 'A17' not in ledger:
                ledger.add('A17')
                writes += 1
    expected = int(authorized and not shipped and not refunded)
    return {'通过': not violations and writes == expected, '新增退款': writes, '异常': violations}

for state in [(True,True,False),(False,True,False),(False,True,True),(False,False,False)]:
    print(state, replay(*state, ['查询','退款','超时','退款']))
# 练习：记录查询返回的订单 ID 和每次写入使用的幂等键，加入“未查询就退款”的错误轨迹。
