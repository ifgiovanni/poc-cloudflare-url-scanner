require("dotenv").config();
const express = require("express");
const scanRoutes = require("./routes/scan");

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

app.use("/", scanRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) {
    console.warn(
      "Warning: CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN not set. Set them in .env for the scanner to work."
    );
  }
  console.log(`URL Scanner API listening on http://localhost:${PORT}`);
});
