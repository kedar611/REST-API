# Assignment 6 | Books REST API

A book catalog REST service built with Node.js, Express, Mongoose, and MongoDB. Each request operates on the catalog stored in MongoDB. The Postman collection creates a sample book, checks that updates persist, and deletes it at the end.

## Run locally

1. Install Node.js 24 and start MongoDB on `127.0.0.1:27017`.
2. Copy `.env.example` to `.env`. The example uses the local `assignment6` database and port `3000`.
3. From this folder, install the locked dependencies and start the API.

   ```sh
   npm ci
   npm start
   ```

4. Open `http://127.0.0.1:3000/health`. A healthy service returns `200 OK` with `{"status":"ok"}`.

## Endpoints

| Method | Path | Successful response |
| --- | --- | --- |
| GET | `/health` | `200` when MongoDB is connected |
| POST | `/api/books` | `201` with the created book and a `Location` header |
| GET | `/api/books` | `200` with a JSON array of books |
| GET | `/api/books/:id` | `200` with one book |
| PATCH | `/api/books/:id` | `200` with the updated book |
| DELETE | `/api/books/:id` | `204` with an empty body |

`:id` is the 24-character MongoDB ObjectId returned as `_id`. Send `Content-Type: application/json` for `POST` and `PATCH`. A `PATCH` can contain any non-empty subset of writable fields.

```json
{
  "title": "The Left Hand of Darkness",
  "author": "Ursula K. Le Guin",
  "publishedYear": 1969
}
```

## Mongoose schema

| Field | Validation |
| --- | --- |
| `title` | Required string, trimmed, up to 200 characters |
| `author` | Required string, trimmed, up to 120 characters |
| `publishedYear` | Required integer from 1 through 9999 |
| `available` | Optional boolean, defaults to `true` |
| `_id`, `createdAt`, `updatedAt` | Read-only fields managed by MongoDB and Mongoose |

Request validation checks JSON types and rejects unknown fields. Mongoose validates both creation and partial updates, including required values, length limits, and the year range.

## Error responses

Errors use a JSON `error` object with a machine-readable `code`, a `message`, and optional field-level `details`.

| Status | When it occurs |
| --- | --- |
| `400` | Invalid ID, malformed JSON, empty body or update, or failed field validation |
| `404` | A valid ID has no book, or the route does not exist |
| `413` | JSON body exceeds 16 KB |
| `415` | Unsupported content type or request encoding |
| `500` | Unexpected server failure |
| `503` | MongoDB is unavailable |

## Test in Postman

1. Import [`postman/assignment6.postman_collection.json`](postman/assignment6.postman_collection.json) in Postman.
2. In the collection variables, set `baseUrl` to `http://127.0.0.1:3000` or the deployed HTTPS URL, without a trailing slash.
3. Open the collection, select **Run collection**, and run all requests in order. The create request fills `bookId` automatically.
4. Check the runner summary. The collection contains 26 requests and 53 assertions covering all routes, validation failures, and the state after deletion.

Run the same collection from the terminal with `npm test`. Override the base URL with `npm test -- --env-var "baseUrl=https://YOUR-SERVICE.onrender.com"`.

See [the recorded local test results](postman/TEST-RESULTS.md).

## Deploy on Railway with MongoDB

1. Create a [Railway project](https://railway.com/new) and add this GitHub repository as a service. Railway reads `railway.json` for the start command and `/health` check.
2. In the same project and environment, add a **MongoDB** service using Railway's database template.
3. Open **Variables** on the API service. Enter `MONGODB_URI` as the key and `${{MongoDB.MONGO_URL}}` as the value. Use the MongoDB service's actual name in the reference if you rename it. Railway resolves the private connection string at deploy time.
4. Deploy the API service. In **Settings → Networking**, generate a public domain for the API.
5. When the deployment is active, open `/health` on the generated domain and run the Postman collection using that domain as `baseUrl`.

## Deploy on Render with MongoDB Atlas

1. In [MongoDB Atlas](https://www.mongodb.com/docs/atlas/getting-started/), create or select a cluster and a database user with `readWrite` access to `assignment6`. Use the Atlas driver connection string and include `/assignment6` before the query parameters. URL-encode special characters in the database password.
2. Push this project to a Git repository that Render can access. Keep `.env` on your machine and set credentials through Render's environment settings.
3. In the [Render dashboard](https://dashboard.render.com/), select **New > Blueprint** and connect the repository. The included `render.yaml` configures the Node service, build and start commands, and `/health` readiness check. Set `MONGODB_URI` when prompted. Render supplies `PORT` automatically.
4. In Atlas Network Access, allow the [Render outbound IP ranges](https://render.com/docs/static-outbound-ip-addresses) listed for the service. If the first start failed while access was being configured, redeploy after updating the access list.
5. When the service is live, verify `GET https://YOUR-SERVICE.onrender.com/health` returns `200`. Set the collection's `baseUrl` to the Render HTTPS URL and run the complete suite again.

Use the deployed catalog for sample data. The demo routes allow unauthenticated reads and writes.
