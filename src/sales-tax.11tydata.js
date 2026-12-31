export default {
  eleventyComputed: {
    faq(data) {
      return data.salesTax?.faq || [];
    },
  },
};
