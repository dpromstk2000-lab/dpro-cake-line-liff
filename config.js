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

// DPRO TUTORIAL STANDARD V1.1 / CAKE R3
(()=>{
  const STYLE_ID='dpro-tutorial-cake-v11-css';
  const SCRIPT_ID='dpro-tutorial-cake-v11-js';
  if(!document.getElementById(STYLE_ID)){
    const link=document.createElement('link');
    link.id=STYLE_ID; link.rel='stylesheet'; link.href='tutorial.css?v=CAKE-R3-20260828';
    document.head.appendChild(link);
  }
  if(!document.getElementById(SCRIPT_ID)){
    const script=document.createElement('script');
    script.id=SCRIPT_ID; script.src='tutorial.js?v=CAKE-R3-20260828'; script.defer=true;
    document.head.appendChild(script);
  }
})();
