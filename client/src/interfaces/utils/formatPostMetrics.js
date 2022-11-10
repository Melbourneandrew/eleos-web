export default function formatPostMetrics(number) {
    const formatter = Intl.NumberFormat("en", {
      notation: "compact",
    });
    return formatter.format(number);
  }