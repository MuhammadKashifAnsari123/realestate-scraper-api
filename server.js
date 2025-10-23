// server.js
import express from "express";
import cors from "cors";
import puppeteer from "puppeteer";

const PORT = 5000;
const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Website Scraper API is running");
});

app.post("/scrape", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  let formattedUrl = url;
  if (!/^https?:\/\//i.test(url)) {
    formattedUrl = `https://${url}`;
  }

  try {
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36"
    );

    await page.goto(formattedUrl, {
      waitUntil: "networkidle2",
      timeout: 0,
    });

    const data = await page.evaluate(() => {
      const title =
        document.querySelector("h1")?.innerText ||
        document.title ||
        "No title found";

      const description =
        document.querySelector("meta[name='description']")?.content ||
        document.querySelector("p")?.innerText ||
        "No description found";

      const images = Array.from(document.querySelectorAll("img"))
        .map((img) => img.src)
        .filter((src) => src && src.startsWith("http"));

      return { title, description, images };
    });

    await browser.close();
    res.json(data);
  } catch (err) {
    console.error("Scraping failed:", err.message);
    res.status(500).json({ error: "Failed to scrape the page" });
  }
});

app.listen(PORT, () => {
  console.log(`Server Is Running at port: ${PORT}`);
});