import { fitDescription } from "../lib/seo-text.js";

export default {
  eleventyComputed: {
    title(data) {
      const city = data.city;
      if (!city) return "City sales tax rate";
      return `${city.name} sales tax rate`;
    },
    seoTitle(data) {
      const city = data.city;
      if (!city) return undefined;
      const rate = city.combinedDisplay || city.combinedRate;
      return `${city.name} Sales Tax Rate: ${rate}`;
    },
    description(data) {
      const city = data.city;
      if (!city) return "";
      const rate = city.combinedDisplay || city.combinedRate;
      return `The combined sales tax rate FiscalHour verified for ${city.name}, ${city.state}, is ${rate}, from ${city.source.publisher}.`;
    },
    seoDescription(data) {
      const city = data.city;
      if (!city) return undefined;
      const rate = city.combinedDisplay || city.combinedRate;
      return fitDescription(
        `${city.name} combined sales tax rate ${rate}, sourced from ${city.source.publisher}. Not tax advice.`,
      );
    },
    summary(data) {
      return data.description || "";
    },
  },
};
