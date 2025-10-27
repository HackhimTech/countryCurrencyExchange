// File: src/utils/imageGenerator.js
const Jimp = require("jimp");

function formatNumber(n) {
  if (typeof n !== "number") return "N/A";
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

module.exports = {
  generateSummaryImage: async ({ total, top5, timestamp, outPath }) => {
    const width = 900;
    const height = 500;
    const bgColor = 0xffffffff;

    const image = new Jimp(width, height, bgColor);

    const fontTitle = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
    const fontNormal = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
    const fontSmall = await Jimp.loadFont(Jimp.FONT_SANS_14_BLACK);

    image.print(fontTitle, 30, 30, "Countries Summary");
    image.print(fontNormal, 30, 80, `Total countries: ${total}`);
    image.print(
      fontNormal,
      30,
      110,
      `Last refresh: ${timestamp.toISOString()}`
    );
    image.print(fontNormal, 30, 150, "Top 5 by estimated GDP:");

    let y = 190;
    if (!top5 || top5.length === 0) {
      image.print(fontSmall, 40, y, "No GDP data available");
    } else {
      for (let i = 0; i < top5.length; i++) {
        const t = top5[i];
        const line = `${i + 1}. ${t.name} - ${formatNumber(t.estimated_gdp)}`;
        image.print(fontSmall, 40, y, line);
        y += 28;
      }
    }

    image.print(
      fontSmall,
      30,
      height - 40,
      `Generated at ${new Date().toISOString()}`
    );
    await image.writeAsync(outPath);
    return outPath;
  },
};
