// Verdicts and money formatting. One job: turn a deal's numbers into the
// words and figures the pages show, and say what each verdict means.

export const VERDICTS = {
  "new-low": { label: "NEW LOW", note: "Lowest price reported for this product this season." },
  strong: { label: "STRONG DEAL", note: "A deep, genuine cut — well below the usual price." },
  routine: { label: "ROUTINE SALE", note: "A real discount, but small — no rush to buy." },
};

export const usd = (n) => {
  const v = Math.round(n * 100) / 100;
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }) + " UTC";
