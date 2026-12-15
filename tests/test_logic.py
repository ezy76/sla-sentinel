# incident counting rule from the contract: count transitions into bad
def incidents(statuses):
    n, prev = 0, ""
    for s in statuses:
        if s != "ok" and prev in ("", "ok"):
            n += 1
        prev = s
    return n

assert incidents(["ok", "ok"]) == 0
assert incidents(["down", "down", "ok", "degraded"]) == 2
assert incidents(["ok", "down", "degraded", "ok", "down"]) == 2
print("ok")
