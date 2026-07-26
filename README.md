# POC: URL Scanner with Cloudflare API

URL scanning API using [Cloudflare URL Scanner](https://developers.cloudflare.com/radar/investigate/url-scanner/). It allows you to submit URLs to be scanned and retrieve results (verdicts, metadata, contacted domains, etc.).

---

## Requirements

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- Cloudflare account with [API Token](https://dash.cloudflare.com/profile/api-tokens) (permission **Account > URL Scanner > Edit**)
- `account_id` of your Cloudflare account (visible in the dashboard)

## Configuration

1. Clone/copy the repo and create `.env`:

```bash
cp .env.example .env
```

2. Edit `.env` with your credentials:

```env
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_api_token
PORT=3000
```

## Run with Docker

```bash
docker compose up --build
```

The API will be available at `http://localhost:3000`.

## Run locally (without Docker)

```bash
npm install
npm run dev
```

---

## API

### Health check

```http
GET /health
```

Response: `{ "status": "ok" }`

### Submit URL to scan

```http
POST /scan
Content-Type: application/json

{
  "url": "https://example.com"
}
```

Optional:

```json
{
  "url": "https://example.com",
  "visibility": "Unlisted",
  "screenshotsResolutions": ["desktop", "mobile"]
}
```

Response (200):

```json
{
  "uuid": "095be615-a8ad-4c33-8e9c-c7612fbf6c9f",
  "url": "https://example.com",
  "message": "Submission successful",
  "resultUrl": "https://api.cloudflare.com/.../result/095be615-..."
}
```

### Get scan result

The scan is asynchronous. Poll every 10–30 s until it returns 200.

```http
GET /scan/:uuid
```

- **200**: scan finished; body = full Cloudflare result (verdicts, lists, meta, page, task, etc.).
- **202**: scan in progress (Queued / InProgress).
- **404**: UUID not found or scan not yet available.

### Example with curl

```bash
# Submit scan
SCAN=$(curl -s -X POST http://localhost:3000/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}' | jq -r '.uuid')

# Get result (repeat until 200)
curl -s "http://localhost:3000/scan/$SCAN" | jq .
```

---

## Project structure

```
.
├── README.md
├── .env.example
├── Dockerfile
├── docker-compose.yml
├── package.json
└── src/
    ├── index.js          # Entry point and routes
    ├── cloudflare.js     # Cloudflare URL Scanner client
    └── routes/
        └── scan.js       # /scan and /scan/:uuid routes
```

## License

MIT
