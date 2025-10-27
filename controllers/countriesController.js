const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { generateSummaryImage } = require("../utils/imageGenerator");

const CACHE_DIR = path.join(process.cwd(), "cache");
const CACHE_PATH = path.join(CACHE_DIR, "summary.png");

// Ensure cache folder exists
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

module.exports = {
  refreshCountries: async (req, res) => {
    const prisma = req.app.get("prisma");
    try {
      // Fetch countries
      const responseCountries = await axios.get(
        "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies"
      );

      const countriesData = responseCountries.data.filter(
        (country) => country.name && country.population
      );

      // Fetch exchange rates
      const responseRates = await axios.get(
        "https://open.er-api.com/v6/latest/USD"
      );
      const rates = responseRates.data.rates;

      const now = new Date();

      // Batch processing in chunks of 50
      for (let i = 0; i < countriesData.length; i += 50) {
        const batch = countriesData.slice(i, i + 50);
        await Promise.all(
          batch.map(async (country) => {
            let currency_code = null;
            let exchange_rate = null;
            let estimated_gdp = null;

            if (country.currencies && country.currencies.length > 0) {
              currency_code = country.currencies[0].code;
              if (currency_code && rates[currency_code]) {
                exchange_rate = rates[currency_code];
                const random = Math.random() * (2000 - 1000) + 1000;
                estimated_gdp = Number(
                  (country.population * random) / exchange_rate
                );
              }
            }

            const countryData = {
              capital: country.capital,
              region: country.region,
              population: BigInt(country.population),
              currency_code,
              exchange_rate,
              estimated_gdp,
              flag_url: country.flag,
              last_refreshed_at: now,
            };

            const existing = await prisma.country.findFirst({
              where: { name: country.name },
            });

            if (existing) {
              await prisma.country.update({
                where: { id: existing.id },
                data: countryData,
              });
            } else {
              await prisma.country.create({
                data: { name: country.name, ...countryData },
              });
            }
          })
        );
      }

      // Generate summary image
      const total = await prisma.country.count();
      const top5 = await prisma.country.findMany({
        orderBy: { estimated_gdp: "desc" },
        take: 5,
        select: { name: true, estimated_gdp: true },
      });

      await generateSummaryImage({
        total,
        top5,
        timestamp: now,
        outPath: CACHE_PATH,
      });

      return res.json({ message: "Refresh successful" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  getAllCountries: async (req, res) => {
    try {
      const prisma = req.app.get("prisma");
      const { region, currency, sort } = req.query;
      let where = {};

      if (region !== undefined) where.region = region;
      if (currency !== undefined) where.currency_code = currency;

      let orderBy;
      if (sort === "gdp_desc") orderBy = { estimated_gdp: "desc" };
      if (sort === "gdp_asc") orderBy = { estimated_gdp: "asc" };

      const query = { where };
      if (orderBy) query.orderBy = orderBy;

      const countries = await prisma.country.findMany(query);

      return res.json(
        countries.map((c) => ({
          id: c.id,
          name: c.name,
          capital: c.capital,
          region: c.region,
          population: Number(c.population),
          currency_code: c.currency_code,
          exchange_rate: c.exchange_rate,
          estimated_gdp: c.estimated_gdp,
          flag_url: c.flag_url,
          last_refreshed_at: c.last_refreshed_at.toISOString(),
        }))
      );
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  getCountryByName: async (req, res) => {
    const prisma = req.app.get("prisma");
    try {
      const country = await prisma.country.findFirst({
        where: { name: req.params.name },
      });

      if (!country) {
        return res.status(404).json({ error: "Country not found" });
      }

      return res.json({
        id: country.id,
        name: country.name,
        capital: country.capital,
        region: country.region,
        population: Number(country.population),
        currency_code: country.currency_code,
        exchange_rate: country.exchange_rate,
        estimated_gdp: country.estimated_gdp,
        flag_url: country.flag_url,
        last_refreshed_at: country.last_refreshed_at.toISOString(),
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  deleteCountryByName: async (req, res) => {
    const prisma = req.app.get("prisma");
    try {
      const country = await prisma.country.findFirst({
        where: { name: req.params.name },
      });

      if (!country) {
        return res.status(404).json({ error: "Country not found" });
      }

      await prisma.country.delete({ where: { id: country.id } });
      res.status(204).send();
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  getCountriesStatus: async (req, res) => {
    const prisma = req.app.get("prisma");
    try {
      const total = await prisma.country.count();
      const aggregate = await prisma.country.aggregate({
        _max: { last_refreshed_at: true },
      });
      const last_refreshed_at = aggregate._max.last_refreshed_at
        ? aggregate._max.last_refreshed_at.toISOString()
        : null;

      res.json({
        total_countries: total,
        last_refreshed_at,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  getSummaryImage: (req, res) => {
    try {
      if (!fs.existsSync(CACHE_PATH)) {
        return res.status(404).json({
          error: "Summary image not found. Run /countries/refresh first.",
        });
      }

      return res.sendFile(CACHE_PATH);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
};
