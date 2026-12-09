const baseApi = "https://api.frankfurter.dev";

export const frankfurterApi = {
  async rate(fromCurrency, toCurrency) {
    const response = await fetch(
      `${baseApi}/v2/rate/${encodeURIComponent(fromCurrency)}/${encodeURIComponent(toCurrency)}`,
    );

    const result = await response.json();

    if (!response.ok) {
      const error = new Error(result.message ?? "Frankfurter API request failed");
      error.status = response.status;
      error.currency = result.message?.match(/invalid currency:\s*(\S+)/i)?.[1];
      throw error;
    }

    return result;
  },
};
