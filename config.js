// DPRO ケーキ・洋菓子店 LINE
// STEP CAKE-4 public configuration
window.DPRO_CAKE_CONFIG = Object.freeze({
  version: "CAKE-9-FINAL-PRACTICAL-AUDIT-20260716",
  apiBase: "https://dpro-cake-line-api.dpromstk2000.workers.dev",
  shopCode: "dpro_cake_demo",
  liffId: "",
  demoLineUserId: "cake_demo_line_001",
  memberPage: "member.html",
  theme: Object.freeze({
    ivory: "#fff9f1",
    cocoa: "#4b2e2b",
    berry: "#b33a5b",
    gold: "#b88a3b",
    sage: "#3d7a62",
  }),
});

// R13C: 操作サポートは各画面の既存ナビ末尾に集約。旧自動ランチャーは読み込まない。
