import { readFileSync, writeFileSync } from "node:fs";

const columns = 7;
const capacity = 14;
const nameLimit = 10;

const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");

const blooms = {
  tulip: `<path d="M-14 -56Q-9 -53 -7 -48Q-4 -57 0 -60Q4 -57 7 -48Q9 -53 14 -56V-42Q14 -29 0 -29Q-14 -29 -14 -42Z" fill="#ff94b4"/><path d="M-7 -48Q-6 -36 0 -30Q6 -36 7 -48" fill="none" stroke="#e36c92" stroke-width="2"/>`,
  daisy: `${repeat(9, (i) => `<ellipse cy="-54" rx="4.8" ry="8" transform="rotate(${i * 40} 0 -43)" fill="#fff6e3"/>`)}<circle cy="-43" r="6" fill="#ffc94d"/>`,
  rose: `<circle cy="-43" r="14" fill="#f26d7d"/><path d="M-9 -44Q0 -57 9 -45Q10 -34 0 -33Q-7 -35 -4 -42Q0 -46 4 -41" fill="none" stroke="#b83f59" stroke-width="2.4" stroke-linecap="round"/>`,
  lavender: `${repeat(4, (i) => `<circle cx="-5" cy="${-30 - i * 8}" r="5" fill="#a184e3"/><circle cx="5" cy="${-31 - i * 8}" r="5" fill="#c3aef5"/>`)}<circle cy="-63" r="4.5" fill="#c3aef5"/>`,
};
const stem = `<path d="M0 0V-34" stroke="#4f9665" stroke-width="3.5"/><path d="M0 -3Q-16 -6 -17 -21Q-3 -18 0 -3ZM0 -3Q16 -6 17 -21Q3 -18 0 -3Z" fill="#79bd80"/>`;
const sprout = `<path d="M0 0V-11" stroke="#4f9665" stroke-width="3"/><path d="M0 -9Q-14 -10 -15 -20Q-3 -20 0 -9ZM0 -9Q14 -10 15 -20Q3 -20 0 -9Z" fill="#79bd80"/>`;

const readFlowers = (issues) => {
  const flowers = new Map();
  for (const { title, author } of issues.toSorted((a, b) => a.number - b.number)) {
    const type = title.trim().toLowerCase().match(/^plant: (\w+)$/)?.[1];
    if (!author?.login || !Object.hasOwn(blooms, type)) continue;
    flowers.delete(author.login);
    flowers.set(author.login, type);
  }
  return [...flowers].slice(-capacity);
};

const shorten = (name) => (name.length > nameLimit ? `${name.slice(0, nameLimit - 1)}…` : name);

const drawPlot = (flower, i) => {
  const x = 46 + (i % columns) * 74;
  const y = i < columns ? 131 : 217;
  const plant = flower ? stem + blooms[flower[1]] : sprout;
  const name = flower
    ? `<text y="17" text-anchor="middle" font-family="'Avenir Next', 'Segoe UI', Roboto, sans-serif" font-weight="600" font-size="12" fill="#f3ead9">${shorten(flower[0])}</text>`
    : "";
  return `<g transform="translate(${x} ${y})"><g class="grow" style="animation-delay:${(i * 0.12).toFixed(2)}s"><g class="sway" style="animation-delay:-${(i * 0.37).toFixed(2)}s"><g transform="scale(.86)">${plant}</g></g></g>${name}</g>`;
};

const flowers = readFlowers(JSON.parse(readFileSync(process.argv[2], "utf8")));
const scene = readFileSync(new URL("scene.svg", import.meta.url), "utf8");
writeFileSync(
  new URL("../assets/garden.svg", import.meta.url),
  scene.replace("{{flowers}}", () => repeat(capacity, (i) => drawPlot(flowers[i], i))),
);
