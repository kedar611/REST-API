# Postman collection test results

The Books REST API was tested against a local MongoDB database using Newman, the Postman collection runner.

| Runtime | Version |
| --- | --- |
| Node.js | 24.13.0 |
| Express | 5.3.0 |
| Mongoose | 9.13.2 |
| MongoDB | 8.3.11 |
| Newman | 6.2.3 |

**Result**   1 iteration, 26 requests, 53 assertions, and zero failures.

| Request | Endpoint | HTTP status | Passed assertions |
| --- | --- | --- | --- |
| Check service health | `GET /health` | 200 | 2 |
| Create a book | `POST /api/books` | 201 | 3 |
| List books | `GET /api/books` | 200 | 2 |
| Read the created book | `GET /api/books/:id` | 200 | 2 |
| Update availability | `PATCH /api/books/:id` | 200 | 2 |
| Read the book after update | `GET /api/books/:id` | 200 | 2 |
| Reject missing title | `POST /api/books` | 400 | 2 |
| Reject blank title | `POST /api/books` | 400 | 2 |
| Reject publication year sent as text | `POST /api/books` | 400 | 2 |
| Reject year outside the schema range | `POST /api/books` | 400 | 2 |
| Reject fractional year in update | `PATCH /api/books/:id` | 400 | 2 |
| Reject an empty update | `PATCH /api/books/:id` | 400 | 2 |
| Reject an unknown update field | `PATCH /api/books/:id` | 400 | 2 |
| Reject a non-boolean availability value | `PATCH /api/books/:id` | 400 | 2 |
| Reject malformed JSON | `POST /api/books` | 400 | 2 |
| Reject an unsupported content type | `POST /api/books` | 415 | 2 |
| Reject an oversized JSON body | `POST /api/books` | 413 | 2 |
| Reject a malformed ID on read | `GET /api/books/invalid-id` | 400 | 2 |
| Reject a malformed ID on update | `PATCH /api/books/invalid-id` | 400 | 2 |
| Reject a malformed ID on delete | `DELETE /api/books/invalid-id` | 400 | 2 |
| Return JSON for an unknown route | `GET /unknown-route` | 404 | 2 |
| Delete the created book | `DELETE /api/books/:id` | 204 | 2 |
| Read a deleted book | `GET /api/books/:id` | 404 | 2 |
| Update a deleted book | `PATCH /api/books/:id` | 404 | 2 |
| Delete a missing book | `DELETE /api/books/:id` | 404 | 2 |
| List books after deletion | `GET /api/books` | 200 | 2 |

The collection confirmed that the updated availability was stored in MongoDB and that the deleted book was absent from both lookup and list responses.

Run `npm test` while the local API is running on port 3000 to repeat the checks.
