import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";

const css = await fs.readFile(
  new URL("../assets/notion-custom.css", import.meta.url),
  "utf8",
);

test("uses local Source Han Sans TC and Noto Sans TC fallback for all custom CJK stacks", () => {
  assert.match(css, /family=Noto\+Sans\+TC:wght@100\.\.900/);
  assert.doesNotMatch(css, /Noto\+Sans\+SC|Noto Sans SC/);
  assert.match(css, /family=Oxanium:wght@200\.\.800/);
  assert.doesNotMatch(css, /NotionRestyle(?:Body|Heading)CJK/);
  assert.doesNotMatch(css, /LXGWWenKai|LXGW ZhenKai|LXGWZhenKai|TsangerYunHei|STKaiti|PingFang SC/);
  assert.doesNotMatch(css, /@font-face/);
  assert.doesNotMatch(css, /-webkit-text-stroke\s*:/);

  assert.match(
    css,
    /font-family:\s*"Oxanium",\s*"Pridi",\s*"Source Han Sans TC",\s*"Source Han Sans TC VF",\s*"Noto Sans TC",\s*"PingFang TC"/,
  );
  assert.doesNotMatch(css, /\bCaecilia LT Std\b/);
  assert.match(
    css,
    /font-family:\s*"Signika",\s*"Source Han Sans TC",\s*"Source Han Sans TC VF",\s*"Noto Sans TC",\s*"PingFang TC"/,
  );
  assert.match(
    css,
    /font-family:\s*"Pridi1",\s*"Signika",\s*"Oswald",\s*"Space Grotesk",\s*"Source Han Sans TC",\s*"Source Han Sans TC VF",\s*"Noto Sans TC",\s*"PingFang TC"/,
  );
  assert.match(
    css,
    /font-family:\s*"Cascadia Code NF",\s*Consolas,\s*"Source Han Sans TC",\s*"Source Han Sans TC VF",\s*"Noto Sans TC",\s*monospace/,
  );
  assert.doesNotMatch(css, /\bXinFang\b/);
  assert.doesNotMatch(css, /\bYunHei\b/);
  assert.doesNotMatch(css, /local\(["']LXGW WenKai Screen["']\)/);
});

test("styles the Notion AI home screen that has no chat layout classes", () => {
  const homeRule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .find((match) => match[1].includes("data-notion-chat-input-container"));

  assert.ok(homeRule, "missing the Notion AI home font rule");
  assert.match(
    homeRule[1],
    /:where\(\s*div:has\(\[data-notion-chat-input-container\]\):not\(\s*:has\(\.layout-chat,\s*\.chat_sidebar,\s*\.notion-sidebar-container\)\s*\)\s*\)\s*\*/,
  );
  assert.match(
    homeRule[2],
    /font-family:\s*"Oxanium",\s*"Pridi",\s*"Source Han Sans TC",\s*"Source Han Sans TC VF",\s*"Noto Sans TC",\s*"PingFang TC"/,
  );
  assert.match(homeRule[2], /line-height:\s*1\.8em\s*!important\s*;/);
});

test("applies the custom Latin font to the sidebar and keeps CJK fonts untouched", () => {
  const sidebarRule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .find((match) => /:where\(\s*\.notion-sidebar-container\s*\)/.test(match[1]));

  assert.ok(sidebarRule, "missing the sidebar font rule");
  assert.match(
    sidebarRule[1],
    /:where\(\s*\.notion-sidebar-container\s*\)\s*\*/,
  );
  assert.match(
    sidebarRule[2],
    /font-family:\s*"Oxanium",\s*"Pridi",\s*ui-sans-serif/,
  );
  assert.doesNotMatch(
    sidebarRule[2],
    /Source Han Sans TC|Noto Sans TC|PingFang TC|NotionRestyle(?:Body|Heading)CJK|Noto Sans SC|STKaiti|TsangerYunHei|LXGWWenKai/,
  );
  assert.doesNotMatch(
    sidebarRule[2],
    /(?:font-weight|font-size|line-height|letter-spacing)\s*:/,
  );
});

test("keeps collection record icons vertically aligned with card text", () => {
  const iconRule = css.match(
    /div\.notion-collection-item \.notion-record-icon,\s*div\.notion-collection-item \.notion-record-icon \*\s*\{([^}]*)\}/,
  );

  assert.ok(iconRule, "missing the scoped collection record icon reset");
  assert.match(iconRule[1], /line-height:\s*1\s*!important\s*;/);
  assert.doesNotMatch(iconRule[1], /(?:position|transform|margin|top)\s*:/);
});

test("disables AI accessory animation without suppressing loading indicators", () => {
  const accessoryRule = css.match(/\[id\^=["']agent-acc-["']\]\s*\{([^}]*)\}/);

  assert.ok(accessoryRule, "missing the shared Notion AI accessory selector");
  assert.match(
    accessoryRule[1],
    /(?:^|;)\s*animation:\s*none\s*!important\s*;?/,
  );
  assert.doesNotMatch(css, /\[role=["']status["']\]/);
  assert.doesNotMatch(css, /animation(?:-name)?\s*:[^;}]*\bspin\b/i);
  assert.doesNotMatch(
    css,
    /(?:^|})\s*\*\s*\{[^}]*\banimation\s*:\s*none\b/im,
  );
});
