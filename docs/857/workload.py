"""857 STUDIO 月8本プラン（ドラマ4・疑問2・事例/案内2）の工数と受入上限の試算。
前提を変えたら `python3 docs/857/workload.py` で表を出し直す。数字はすべて仮置き。"""

# 1本あたりの工数（時間）。初期値。習熟後は SKILL 倍率を掛ける。
# 制作 = 企画・脚本 / 生成 / 音声 / 編集 / 投稿準備、確認 = 社内QA / 顧客確認 / 修正、分析 = 投稿後の数字の記録と所見
POST = {
    "ドラマ": dict(n=4, plan=1.0, gen=1.5, audio=0.3, edit=1.0, post=0.2, qa=0.3, client=0.3, fix=0.5, anl=0.4),
    "疑問":   dict(n=2, plan=0.6, gen=0.6, audio=0.2, edit=0.7, post=0.2, qa=0.3, client=0.3, fix=0.4, anl=0.3),
    "事例・案内": dict(n=2, plan=0.5, gen=0.5, audio=0.2, edit=0.8, post=0.2, qa=0.2, client=0.4, fix=0.4, anl=0.3),
}
MAKE = ["plan", "gen", "audio", "edit", "post"]
CHECK = ["qa", "client", "fix"]
# 顧客1社あたりの毎月の固定工数
MONTHLY = {"月次の企画すり合わせ（30分の打合せ＋準備）": ("制作", 1.0),
           "連絡・素材のやり取り": ("確認", 1.0),
           "月次レポートと翌月の方針": ("分析", 2.0)}
ONBOARD = {"ヒアリング": 1.5, "トーンと型の設計（業種の規制表現の確認を含む）": 2.0, "キャラクターバンク作成": 3.0}  # 初月のみ
SKILL = 0.75  # 習熟後（2〜3ヶ月目以降）、1本あたりの工数を25%減とみる。固定工数は減らさない
OP_SHARE = ["gen", "audio", "edit", "post"]  # 業務委託オペレーターに渡せる作業
PRICE = 240_000  # 月8本プラン（1本3万円換算、仮置き）
GEN_COST = {"ドラマ": 2_500, "疑問": 1_000, "事例・案内": 1_000}  # 生成クレジット（1本）
TOOLS_PER_CLIENT = 5_000  # ツール月額の按分
OP_RATE = 4_000  # 業務委託の時給

def per_post(k, f=1.0):
    p = POST[k]
    m = sum(p[x] for x in MAKE) * f; c = sum(p[x] for x in CHECK) * f; a = p["anl"] * f
    return m, c, a

def client_month(f=1.0):
    rows = []; tot = {"制作": 0, "確認": 0, "分析": 0}
    for k, p in POST.items():
        m, c, a = per_post(k, f)
        rows.append((k, p["n"], m, c, a, m + c + a, (m + c + a) * p["n"]))
        tot["制作"] += m * p["n"]; tot["確認"] += c * p["n"]; tot["分析"] += a * p["n"]
    for _, (b, h) in MONTHLY.items():
        tot[b] += h
    return rows, tot

def op_hours(f=1.0):
    return sum(sum(p[x] for x in OP_SHARE) * f * p["n"] for p in POST.values())

def capacity(avail, per_client, buffer=0.15, onboard=0.0):
    eff = avail * (1 - buffer)
    return int((eff - onboard) // per_client) if eff > onboard else 0, eff

if __name__ == "__main__":
    for label, f in [("初期（1〜2ヶ月目）", 1.0), ("習熟後（3ヶ月目〜）", SKILL)]:
        rows, tot = client_month(f)
        print(f"\n### 1社・1ヶ月の工数：{label}\n")
        print("| 種類 | 本数 | 制作 | 確認 | 分析 | 1本計 | 月計 |\n|---|---|---|---|---|---|---|")
        for k, n, m, c, a, s, ms in rows:
            print(f"| {k} | {n} | {m:.2f}h | {c:.2f}h | {a:.2f}h | {s:.2f}h | {ms:.1f}h |")
        fixed = sum(h for _, h in MONTHLY.values())
        print(f"| 毎月の固定（打合せ・連絡・月次レポート） | – | {MONTHLY['月次の企画すり合わせ（30分の打合せ＋準備）'][1]:.1f}h | 1.0h | 2.0h | – | {fixed:.1f}h |")
        T = sum(tot.values())
        print(f"| **合計** | 8 | **{tot['制作']:.1f}h** | **{tot['確認']:.1f}h** | **{tot['分析']:.1f}h** | – | **{T:.1f}h** |")
        cost = sum(GEN_COST[k] * POST[k]['n'] for k in POST) + TOOLS_PER_CLIENT
        print(f"\n売上 {PRICE:,}円 − 生成・ツール {cost:,}円 = {PRICE-cost:,}円 → 1時間あたり {(PRICE-cost)/T:,.0f}円")
    onb = sum(ONBOARD.values())
    print(f"\n初月だけ追加：{onb:.1f}h（" + "、".join(f'{k} {v}h' for k, v in ONBOARD.items()) + "）")

    print("\n### 受入上限\n")
    T0 = sum(client_month(1.0)[1].values()); T1 = sum(client_month(SKILL)[1].values())
    solo = 160 - 30 - 20 - 10
    print(f"一人体制：月160h − 自社IP 30h − 営業・無料診断 20h − 事務・学習 10h = 顧客向け {solo}h、うち15%を修正・トラブルの予備に残す\n")
    print("| 体制 | 顧客向けに使える時間 | 1社あたり | 上限 | 新規を1社入れる月の合計 | 月の売上 | 生成・ツール・委託を引いた残り |\n|---|---|---|---|---|---|---|")
    for label, per in [("一人・初期", T0), ("一人・習熟後", T1)]:
        cap, eff = capacity(solo, per)
        cap_new, _ = capacity(solo, per, onboard=onb + (T0 - per))
        cost = sum(GEN_COST[k] * POST[k]['n'] for k in POST) + TOOLS_PER_CLIENT
        print(f"| {label} | {eff:.0f}h | {per:.1f}h | **{cap}社** | {cap_new}社（うち新規1） | {cap*PRICE:,}円 | {cap*(PRICE-cost):,}円 |")
    # 業務委託オペ1名（月100h）に生成〜投稿を渡す
    for label, f in [("一人＋委託オペ（月100h）・習熟後", SKILL)]:
        per = sum(client_month(f)[1].values()); op = op_hours(f); own = per - op
        cap_own, eff = capacity(solo, own); cap_op, eff_op = capacity(100, op)
        cap = min(cap_own, cap_op)
        cost = sum(GEN_COST[k] * POST[k]['n'] for k in POST) + TOOLS_PER_CLIENT + op * OP_RATE
        print(f"| {label} | 本人{eff:.0f}h／委託{eff_op:.0f}h | 本人{own:.1f}h＋委託{op:.1f}h | **{cap}社**（本人側{cap_own}・委託側{cap_op}） | – | {cap*PRICE:,}円 | {cap*(PRICE-cost):,.0f}円 |")
        print(f"\n委託費：1社あたり {op:.1f}h × {OP_RATE:,}円 = {op*OP_RATE:,.0f}円")
