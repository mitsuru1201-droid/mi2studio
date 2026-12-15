"""857 STUDIO 月8本プラン（ドラマ4・疑問2・事例/案内2）の工数と受入上限の試算。
前提を変えたら `python3 docs/857/workload.py` で表を出し直す。

単位はすべて「分」。
- 制作（構成→絵コンテ→動画化 20〜30分、編集 5分）は本人の実作業時間（2026-12-15 聞き取り）。多めの値で計算する。
- それ以外（投稿準備・確認・分析・毎月の固定・初月の準備）は実測がないため仮置き。実測したら置き換える。
"""

MAKE_LOW, MAKE_HIGH = 20, 30   # 構成→絵コンテ→動画化（実測）
EDIT = 5                        # 編集（実測）
USE = MAKE_HIGH                 # 計算は多めの値で

POSTS = {"ドラマ": 4, "疑問": 2, "事例・案内": 2}
# 1本あたりの仮置き（分）
PER_POST = {
    "投稿準備（キャプション・予約）": ("制作", 5),
    "社内チェック（不自然な映像・権利・規制表現）": ("確認", 5),
    "顧客確認のやり取り": ("確認", 10),
    "修正（1回）": ("確認", 10),
    "分析（24時間・7日・14日の数字の記録と所見）": ("分析", 10),
}
# 顧客1社あたりの毎月の固定（分、仮置き）
MONTHLY = {
    "月次の企画すり合わせ（打合せ30分＋準備）": ("制作", 60),
    "連絡・素材のやり取り": ("確認", 60),
    "月次レポートと翌月の方針": ("分析", 120),
}
ONBOARD = {"ヒアリング": 90, "トーンと型の設計（規制表現の確認を含む）": 60, "キャラクター設定": 30}  # 初月のみ（仮置き）

# 本人の月の時間（仮置き）
WORK = 160 * 60
OWN_IP = 30 * (USE + EDIT + 10)    # 自社IPを毎日1本：制作＋編集＋分析10分
SALES = 20 * 60                     # 営業・無料アカウント診断
ADMIN = 10 * 60                     # 事務・学習
BUFFER = 0.15                       # 修正・トラブルの予備

PRICE = 240_000
GEN_COST = {"ドラマ": 2_500, "疑問": 1_000, "事例・案内": 1_000}
TOOLS_PER_CLIENT = 5_000

def h(m): return m / 60

def client_month(make=USE):
    n = sum(POSTS.values())
    b = {"制作": n * (make + EDIT), "確認": 0, "分析": 0}
    for _, (k, m) in PER_POST.items(): b[k] += m * n
    for _, (k, m) in MONTHLY.items(): b[k] += m
    return b

if __name__ == "__main__":
    n = sum(POSTS.values())
    per = USE + EDIT + sum(m for _, m in PER_POST.values())
    print(f"1本あたり：制作{USE}分＋編集{EDIT}分＋その他{per-USE-EDIT}分 = {per}分")
    b = client_month(); T = sum(b.values())
    print(f"1社・1ヶ月：制作{h(b['制作']):.1f}h 確認{h(b['確認']):.1f}h 分析{h(b['分析']):.1f}h 合計{h(T):.1f}h（制作を{MAKE_LOW}分で見ると {h(sum(client_month(MAKE_LOW).values())):.1f}h）")
    onb = sum(ONBOARD.values())
    avail = WORK - OWN_IP - SALES - ADMIN; eff = avail * (1 - BUFFER)
    print(f"顧客向け：160h − 自社IP{h(OWN_IP):.1f}h − 営業{h(SALES):.0f}h − 事務{h(ADMIN):.0f}h = {h(avail):.1f}h、予備15%を引いて{h(eff):.1f}h")
    cap = int(eff // T); cap_new = int((eff - onb) // T)
    cost = sum(GEN_COST[k] * v for k, v in POSTS.items()) + TOOLS_PER_CLIENT
    print(f"上限 {cap}社（新規を入れる月は初月準備{h(onb):.1f}hが加わり {cap_new}社）売上{cap*PRICE:,}円 残り{cap*(PRICE-cost):,}円 1時間あたり{(PRICE-cost)/h(T):,.0f}円")
    # 時間以外の制約：投稿本数
    print(f"制作だけの時間：1社 {h(n*(USE+EDIT)):.1f}h／月")
    # 感度：確認が2倍
    b2 = client_month(); b2["確認"] *= 2; T2 = sum(b2.values())
    print(f"確認が2倍になった場合：1社{h(T2):.1f}h → 上限{int(eff // T2)}社")
