export default {
  eleventyComputed: {
    faq(data) {
      return data.revisionTracker?.faq || [];
    },
  },
};
