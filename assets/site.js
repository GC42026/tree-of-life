"use strict";

const studies = new Map(window.TREE_STUDIES.map(study => [study.slug, study]));
const nodes = document.querySelector("#nodes");
const map = document.querySelector("#map");
const mode = document.querySelector("#mode");
const canvas = document.querySelector("#paths");
const entry = document.querySelector("#entry");
const search = document.querySelector("#search");
const results = document.querySelector("#search-results");
const coords = {
  keter: [50, 9], chokhmah: [79, 23], binah: [21, 23],
  chesed: [79, 44], gevurah: [21, 44], tiferet: [50, 49],
  netzach: [79, 66], hod: [21, 66], yesod: [50, 74], malkhut: [50, 91],
};
const paths = [
  ["keter", "chokhmah"], ["keter", "binah"], ["keter", "tiferet"],
  ["chokhmah", "binah"], ["chokhmah", "chesed"], ["chokhmah", "tiferet"],
  ["binah", "gevurah"], ["binah", "tiferet"], ["chesed", "gevurah"],
  ["chesed", "tiferet"], ["gevurah", "tiferet"], ["chesed", "netzach"],
  ["gevurah", "hod"], ["tiferet", "netzach"], ["tiferet", "hod"],
  ["tiferet", "yesod"], ["netzach", "hod"], ["netzach", "yesod"],
  ["hod", "yesod"], ["netzach", "malkhut"], ["hod", "malkhut"], ["yesod", "malkhut"],
];

function make(tag, content) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  return node;
}

function hebrewLabel(text) {
  const label = make("span", text);
  label.className = "hebrew";
  label.lang = "he";
  label.dir = "rtl";
  return label;
}

for (const [slug, [x, y]] of Object.entries(coords)) {
  const study = studies.get(slug);
  const link = make("a");
  link.className = "node";
  link.href = "#" + slug;
  link.append(hebrewLabel(study.hebrew), make("span", study.title));
  link.style.setProperty("--x", x + "%");
  link.style.setProperty("--y", y + "%");
  nodes.append(link);
}

function drawTree() {
  const {width, height} = map.getBoundingClientRect();
  if (!width || !height || map.classList.contains("list")) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#87927266";
  ctx.lineWidth = 1;
  for (const [from, to] of paths) {
    const [x1, y1] = coords[from];
    const [x2, y2] = coords[to];
    ctx.beginPath();
    ctx.moveTo(x1 * width / 100, y1 * height / 100);
    ctx.lineTo(x2 * width / 100, y2 * height / 100);
    ctx.stroke();
  }
}

function addInline(parent, markdown) {
  const pattern = /\[([^\]]+)\]\(((?:[^()]+|\([^()]*\))+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let offset = 0;
  for (const token of markdown.matchAll(pattern)) {
    parent.append(markdown.slice(offset, token.index));
    const [source, label, href, strong, italic] = token;
    if (href && /^(?:https:\/\/|#[a-z0-9-]+$|\.\/assets\/[a-z0-9.-]+$)/i.test(href)) {
      const link = make("a");
      link.href = href;
      addInline(link, label);
      parent.append(link);
    } else if (strong || italic) {
      parent.append(make(strong ? "strong" : "em", strong || italic));
    } else {
      parent.append(source);
    }
    offset = token.index + source.length;
  }
  parent.append(markdown.slice(offset));
}

function appendBlocks(container, blocks) {
  let list;
  for (const block of blocks) {
    if (block.startsWith("- ")) {
      if (!list) {
        list = make("ul");
        container.append(list);
      }
      const item = make("li");
      addInline(item, block.slice(2));
      list.append(item);
    } else {
      list = undefined;
      const heading = block.match(/^#+\s+(.+)$/);
      const text = make(heading ? "h3" : "p");
      addInline(text, heading ? heading[1] : block);
      container.append(text);
    }
  }
}

const illustrations = {
  gevurah: ["planetary-orbit-patterns.png", "Continuous paths and alignment diagrams for seven planets relative to Earth."],
  chokhmah: ["limb-range-of-motion.png", "The human pentagram as a reference for limb motion."],
};

function renderStudy() {
  const id = location.hash.slice(1);
  if (["tree", "method", "reading"].includes(id) && entry.childNodes.length) return;
  const study = studies.get(id) || studies.get("gevurah");
  const home = study.parent || study.slug;
  for (const link of nodes.children) {
    if (link.hash === "#" + home) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  entry.replaceChildren();
  if (study.parent) {
    const backlink = make("a", "← " + studies.get(home).title);
    backlink.className = "eyebrow";
    backlink.href = "#" + home;
    entry.append(backlink);
  }
  const title = make("h2", study.title);
  if (study.hebrew) title.append(" ", hebrewLabel(study.hebrew));
  title.tabIndex = -1;
  entry.append(title);
  appendBlocks(entry, study.blocks);
  if (illustrations[study.slug]) {
    const [file, description] = illustrations[study.slug];
    const figure = make("figure");
    const image = make("img");
    image.src = "./assets/" + file;
    image.alt = description;
    image.loading = "lazy";
    figure.append(image, make("figcaption", description));
    entry.append(figure);
  }
  document.title = study.title + " · Tree of Life Study Libraries";
}

function showResults() {
  const query = search.value.trim().toLocaleLowerCase();
  results.hidden = !query;
  results.replaceChildren();
  if (!query) return;
  const matches = [...studies.values()].filter(study =>
    [study.title, study.hebrew, ...study.blocks].join(" ").toLocaleLowerCase().includes(query)
  );
  const heading = make("h3", matches.length ? "Search results (" + matches.length + ")" : "No matching studies");
  const list = make("ul");
  for (const study of matches) {
    const item = make("li");
    const link = make("a", study.title);
    link.href = "#" + study.slug;
    item.append(link);
    list.append(item);
  }
  results.append(heading);
  if (matches.length) results.append(list);
}

mode.addEventListener("click", () => {
  const isList = map.classList.toggle("list");
  mode.setAttribute("aria-pressed", String(isList));
  mode.textContent = isList ? "Tree view" : "List view";
  drawTree();
});

search.addEventListener("input", showResults);
window.addEventListener("hashchange", renderStudy);
window.addEventListener("resize", drawTree);
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !studies.has(link.hash.slice(1)) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (results.contains(link)) {
    search.value = "";
    showResults();
  }
  if (window.matchMedia("(max-width: 850px)").matches || !nodes.contains(link) || event.detail === 0) {
    requestAnimationFrame(() => {
      entry.querySelector("h2")?.focus({preventScroll: true});
      document.querySelector("#reading").scrollIntoView({block: "start"});
    });
  }
});

renderStudy();
drawTree();
