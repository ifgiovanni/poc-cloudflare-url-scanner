const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const BASE_URL = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/urlscanner/v2`;

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  console.log(`Bearer ${CLOUDFLARE_API_TOKEN}`);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

/**
 * Submit a URL for scanning.
 * @param {{ url: string, visibility?: string, screenshotsResolutions?: string[] }} body
 * @returns {Promise<{ status: number, data: object }>}
 */
async function submitScan(body) {
  return request("/scan", {
    method: "POST",
    body: JSON.stringify({
      url: body.url,
      visibility: body.visibility || "Unlisted",
      screenshotsResolutions: body.screenshotsResolutions || ["desktop"],
    }),
  });
}

/**
 * Get scan result by UUID. Returns 404 while scan is in progress.
 * @param {string} uuid
 * @returns {Promise<{ status: number, data?: object }>}
 */
async function getScanResult(uuid) {
  return request(`/result/${uuid}`);
}

module.exports = {
  submitScan,
  getScanResult,
};
