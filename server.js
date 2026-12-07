
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.json({
    app: "SUPER AI STUDIO",
    status: "Backend is running"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

app.post("/api/generate", async (req, res) => {
  try {
    const accessToken = process.env.APP_ACCESS_TOKEN;

    if (!accessToken ||
        req.headers["x-app-token"] !== accessToken) {
      return res.status(401).json({
        error: "Invalid app access token"
      });
    }

    const {
      prompt,
      duration = 10,
      quality = "1080p",
      ratio = "9:16",
      style = "3D Animation"
    } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Video prompt is required"
      });
    }

    if (prompt.length > 5000) {
      return res.status(400).json({
        error: "Prompt is too long"
      });
    }

    const videoURL = process.env.VIDEO_API_URL;
    const apiKey = process.env.VIDEO_API_KEY;

    if (!videoURL || !apiKey) {
      return res.status(503).json({
        error: "Video provider API is not configured yet"
      });
    }

    const videoResponse = await fetch(videoURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.VIDEO_MODEL,
        prompt,
        duration: Number(duration),
        resolution: quality,
        aspect_ratio: ratio,
        style
      })
    });

    const result = await videoResponse.text();

    res.status(videoResponse.status).json({
      provider_status: videoResponse.status,
      result: (() => {
        try {
          return JSON.parse(result);
        } catch {
          return result;
        }
      })()
    });

  } catch (error) {
    res.status(500).json({
      error: "Backend request failed",
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`SUPER AI STUDIO running on port ${PORT}`);
});
    
