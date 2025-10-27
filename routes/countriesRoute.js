const {
  refreshCountries,
  getAllCountries,
  getCountryByName,
  deleteCountryByName,
  getCountriesStatus,
  getSummaryImage,
} = require("../controllers/countriesController");

const routes = require("express").Router();

routes.post("/countries/refresh", refreshCountries);
routes.get("/status", getCountriesStatus);
routes.get("/countries", getAllCountries);
routes.get("/countries/:name", getCountryByName);
routes.delete("/countries/:name", deleteCountryByName);
routes.get("/countries/image", getSummaryImage);

module.exports = routes;
