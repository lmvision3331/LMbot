const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const cheerio = require("cheerio");
const cron = require("node-cron");

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

const SEARCH = "https://www.vinted.fr/vetements?search_text=nike";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

async function fetchDeals() {
  try {
    const res = await axios.get(SEARCH);
    const $ = cheerio.load(res.data);
    const deals = [];

    $(".catalog-grid__item").each((i, el) => {
      const title = $(el).find(".ItemBox_title").text().trim();
      const price = $(el).find(".ItemBox_price").text().trim();
      const link = "https://www.vinted.fr" + $(el).find("a").attr("href");

      if (title && price && link) {
        deals.push({ title, price, link });
      }
    });

    return deals.slice(0, 5);
  } catch (err) {
    console.error("Erreur fetch:", err);
    return [];
  }
}

client.once("ready", () => {
  console.log("Bot prêt !");
});

cron.schedule("*/10 * * * *", async () => {
  const deals = await fetchDeals();
  const channel = await client.channels.fetch(CHANNEL_ID);

  deals.forEach(item => {
    channel.send(`**${item.title}**\n${item.price}\n${item.link}`);
  });
});

client.login(TOKEN);
