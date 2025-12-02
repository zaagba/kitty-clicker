
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// change this if you ever rename the frontend folder
const STATIC_DIR = path.join(__dirname, "fullstack");

main().catch((err) => {
  console.error("Fatal error starting server:", err);
  process.exit(1);
});

async function main() {
  // Connect to MongoDB
  await mongoose.connect("mongodb://127.0.0.1/catshitpost");

  // Cat schema/model
  const catSchema = new mongoose.Schema({
    name: { type: String, required: true },
    imageUrl: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  });

  const Cat = mongoose.model("Cat", catSchema);

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(express.static(STATIC_DIR));


  // Get recent cats
  app.get("/api/cats", async (req, res) => {
    try {
      const cats = await Cat.find().sort({ createdAt: -1 }).limit(50);
      res.json(cats);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch cats" });
    }
  });

  app.post("/api/cats", async (req, res) => {
    try {
      let { name } = req.body;
      if (!name || !name.trim()) {
        name = randomCatName();
      }

      const headers = {};
      if (process.env.CAT_API_KEY) {
        headers["x-api-key"] = process.env.CAT_API_KEY;
      }

      const response = await fetch("https://api.thecatapi.com/v1/images/search", {
        headers,
      });

      if (!response.ok) {
        console.error("Cat API error:", response.status, await response.text());
        return res.status(502).json({ error: "TheCatAPI failed" });
      }

      const data = await response.json();
      if (!Array.isArray(data) || !data[0] || !data[0].url) {
        return res.status(502).json({ error: "Unexpected Cat API response" });
      }

      const imageUrl = data[0].url;

      const cat = await Cat.create({ name, imageUrl });

      res.status(201).json(cat);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to spawn cat" });
    }
  });

  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`We are SO in at: http://localhost:${PORT}`);
  });


  function randomCatName() {
    const prefixes = ["Mister", "The", "Yummy Yumster", "bbowers", "Sahba"];
    const middles = ["urngh!", "Kitty :)", "Cattington"];
    const suffixes = ["Senior", "Please, please God I need a job", "Cammy Camster", "Esq.", "Job? Job?"];

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    return `${pick(prefixes)} ${pick(middles)} ${pick(suffixes)}`;
  }
}
