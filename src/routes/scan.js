const express = require("express");
const { submitScan, getScanResult } = require("../cloudflare");

const router = express.Router();

router.get("/", (req, res) => {
  return res.status(200).json({
    message: "Hello World",
  });
});

router.post("/scan", async (req, res) => {
  const url = req.body?.url;
  if (!url || typeof url !== "string") {
    return res.status(400).json({
      error: "Missing or invalid 'url' in body. Example: { \"url\": \"https://example.com\" }",
    });
  }

  try {
    const { status, data } = await submitScan({
      url: url.trim(),
      visibility: req.body.visibility,
      screenshotsResolutions: req.body.screenshotsResolutions,
    });

    if (status !== 200) {
      return res.status(status).json(data);
    }

    return res.status(200).json({
      uuid: data.uuid,
      url: data.url,
      message: data.message || "Submission successful",
      resultUrl: data.api,
    });
  } catch (err) {
    console.error("Submit scan error:", err);
    return res.status(502).json({
      error: "Failed to submit scan",
      message: err.message,
    });
  }
});

router.get("/scan/:uuid", async (req, res) => {
  const { uuid } = req.params;
  if (!uuid) {
    return res.status(400).json({ error: "Missing scan uuid" });
  }

  try {
    const { status, data } = await getScanResult(uuid);

    if (status === 404) {
      return res.status(202).json({
        status: "pending",
        message: "Scan in progress. Poll again in 10-30 seconds.",
        uuid,
      });
    }

    if (status !== 200) {
      return res.status(status).json(data);
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error("Get scan result error:", err);
    return res.status(502).json({
      error: "Failed to fetch scan result",
      message: err.message,
    });
  }
});

module.exports = router;
