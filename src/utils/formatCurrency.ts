const currencyFormatter = new Intl.NumberFormat("es-NI", {
  style: "currency",
  currency: "NIO",
});

export const formatCurrency = (amount: number): string => currencyFormatter.format(amount);
