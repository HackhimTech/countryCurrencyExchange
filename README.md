# Country Currency & Exchange API

A RESTful API that fetches country data from external sources, stores it in a MySQL database, and provides CRUD operations, including exchange rates, estimated GDP, and a summary image.

---

## Table of Contents

- [Features](#features)
- [API Endpoints](#api-endpoints)
- [Country Fields](#country-fields)
- [Validation Rules](#validation-rules)
- [Setup Instructions](#setup-instructions)
- [External APIs](#external-apis)
- [Error Handling](#error-handling)

---

## Features

- Fetch all countries and their data (name, capital, region, population, currency, flag).
- Fetch live exchange rates from USD to country currencies.
- Compute `estimated_gdp = population × random(1000–2000) ÷ exchange_rate`.
- Store or update countries in a MySQL database.
- Generate a summary image with total countries, top 5 by GDP, and last refresh timestamp.
- Supports filtering by region or currency and sorting by GDP.

---

## API Endpoints

| Method | Endpoint             | Description                                                          | Query / Params                                    |
| ------ | -------------------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| POST   | `/countries/refresh` | Fetch countries & exchange rates, update DB & generate summary image | -                                                 |
| GET    | `/countries`         | Retrieve all countries                                               | `?region=Africa` `?currency=NGN` `?sort=gdp_desc` |
| GET    | `/countries/:name`   | Retrieve a single country by name                                    | `:name`                                           |
| DELETE | `/countries/:name`   | Delete a country by name                                             | `:name`                                           |
| GET    | `/status`            | Get total countries & last refresh timestamp                         | -                                                 |
| GET    | `/countries/image`   | Serve cached summary image                                           | -                                                 |

### Endpoints

- `POST /countries/refresh`: Refresh data from external APIs.
- `GET /countries`: List countries (filters: `?region=Africa`, `?currency=NGN`, `?sort=gdp_desc`)
- `GET /countries/:name`: Get single country.
- `DELETE /countries/:name`: Delete country.
- `GET /status`: Get status.
- `GET /countries/image`: Serve summary image.

---

## Country Fields

| Field             | Type           | Description               |
| ----------------- | -------------- | ------------------------- |
| id                | Auto-generated | Primary key               |
| name              | String         | Country name (required)   |
| capital           | String         | Capital city              |
| region            | String         | Continent / region        |
| population        | BigInt         | Population (required)     |
| currency_code     | String         | Currency code (required)  |
| exchange_rate     | Float          | USD conversion rate       |
| estimated_gdp     | Float          | Computed GDP              |
| flag_url          | String         | URL to country flag       |
| last_refreshed_at | DateTime       | Timestamp of last refresh |

---

## Validation Rules

- `name`, `population`, and `currency_code` are **required**.
- If validation fails, API returns **400 Bad Request**:

```json
{
  "error": "Validation failed",
  "details": {
    "currency_code": "is required"
  }
}
```

## Setup Instructions

1. Install dependencies: `pnpm install`
2. Generate Prisma client: `pnpm prisma generate`
3. Apply database migrations: `pnpm prisma migrate dev --name init`
4. Start the server: `pnpm start` (or `pnpm dev` for nodemon)

## Environment Variables

- `MYSQL_URL`: MySQL connection string (e.g., `mysql://user:pass@host:port/db`)
- `PORT`: Server port (default 5050 for Railway)

## Dependencies

- `@prisma/client`
- `prisma`
- `express`
- `axios`
- `jimp`
- `dotenv`
- `nodemon` (dev)

## Running Locally

- Set up a local MySQL database or use Railway's MySQL service.
- Update `.env` with `MYSQL_URL`.
- Run the commands above.

## Deployment on Railway

- Push to a GitHub repo.
- Create a Railway project and link the repo.
- Add a MySQL database service.
- Set `MYSQL_URL` and `PORT` in Railway variables.
- Run `pnpm prisma migrate deploy` via Railway CLI to apply migrations.
