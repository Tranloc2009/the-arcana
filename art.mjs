import sharp from "sharp";
let gold = "#efd197";
let rays = (n, r, R) =>
  Array.from(
    { length: n },
    (_, i) =>
      '<path transform="rotate(' +
      (360 * i) / n +
      ')" d="M0 ' +
      r +
      "L0 " +
      (i % 2 ? R : R * 0.88) +
      '"/>',
  ).join("");
let star =
  '<path fill="' +
  gold +
  '" d="M0 -31 Q3 -3 19 0 Q3 3 0 31 Q-3 3 -19 0 Q-3 -3 0 -31"/>';
let center =
  '<g stroke="' +
  gold +
  '" fill="none" stroke-width="1.6">' +
  rays(72, 79, 142) +
  '<circle r="72"/><circle r="64"/><path fill="' +
  gold +
  '" d="M25 -42A49 49 0 1 0 25 42 A47 47 0 0 1 25 -42"/><g transform="translate(22 0) scale(.65)">' +
  star +
  "</g></g>";
let half =
  '<g stroke="' +
  gold +
  '" stroke-width="2" fill="none"><path d="M-154 0V-255Q-110 -255 -110 -299H110Q110 -255 154 -255V0 M-144 0Q-144 -212 0 -272Q144 -212 144 0 M-150 -150L0 -279L150 -150 M-150 -110L0 -220L150 -110"/><circle cy="-162" r="26"/><circle cy="-162" r="18"/><path d="M0 -280V-188"/>' +
  [-1, 1]
    .map(
      (t) =>
        '<g transform="scale(' +
        t +
        ' 1)"><g transform="translate(133 -278) scale(.64)">' +
        star +
        '</g><circle cx="122" cy="-63" r="11"/><path d="M90 -216 Q22 -100 145 -85 M125 -235 Q44 -121 145 -100"/><g transform="translate(61 -168) scale(.4)">' +
        star +
        "</g></g>",
    )
    .join("") +
  "</g>";
let seed = 12;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
half += Array.from(
  { length: 195 },
  () =>
    '<circle fill="' +
    gold +
    '" cx="' +
    (rand() * 280 - 140) +
    '" cy="-' +
    rand() * 265 +
    '" r="' +
    (rand() * 1.7 + 0.3) +
    '"/>',
).join("");
const svg = (w, h, inner) =>
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
      [-w / 2, -h / 2, w, h].join(" ") +
      '" width="' +
      w * 2 +
      '" height="' +
      h * 2 +
      '"><defs><radialGradient id="b"><stop stop-color="#493567"/><stop offset="1" stop-color="#16142e"/></radialGradient></defs><rect x="-50%" y="-50%" width="100%" height="100%" fill="url(#b)"/>' +
      inner +
      "</svg>",
  );
for (let n of [192, 512])
  await sharp(svg(340, 340, center))
    .resize(n)
    .png()
    .toFile("public/" + n + ".png");
await sharp(
  svg(
    360,
    650,
    '<rect x="-173" y="-318" width="346" height="636" rx="14" fill="none" stroke="' +
      gold +
      '" stroke-width="6"/><rect x="-163" y="-308" width="326" height="616" rx="8" fill="none" stroke="' +
      gold +
      '" stroke-width="2"/>' +
      half +
      '<g transform="rotate(180)">' +
      half +
      "</g>" +
      center.replace(/<path fill=.*$/, "<g>" + star + "</g></g>"),
  ),
)
  .png()
  .toFile("public/back.png");
