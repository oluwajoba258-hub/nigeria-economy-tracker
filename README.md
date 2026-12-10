# Nigeria Economy Tracker

A single-page dashboard of Nigeria's key macro indicators — inflation, GDP growth,
unemployment, FX reserves, population, current account and the naira — with a live
NGN/USD market rate.

- **Data:** [World Bank Open Data](https://data.worldbank.org/country/nigeria) (CC BY 4.0)
  and [ExchangeRate-API](https://www.exchangerate-api.com) for the live rate.
- **How it works:** `index.html` paints instantly from `snapshot.js`, then refreshes
  every series live from the World Bank API and the FX API.
- **Refresh the fallback snapshot:** `node scripts/fetch-data.mjs`

Annual averages; latest years may be preliminary. Not financial advice.
