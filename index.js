const { Client, GatewayIntentBits } = require('discord.js');
const db = require('./database');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.on('ready', () => {
  console.log(`Bot sudah online sebagai ${client.user.tag}`);

  db.query("SELECT * FROM cards", (err, result) => {
    if (err) return console.log("Query error");
    console.log("Jumlah kartu:", result.length);
  });
});

let activeDrop = {};
client.on('messageCreate', (message) => {
  if (message.author.bot) return;

  console.log("Pesan masuk:", message.content); // DEBUG

if (message.content === '!drop') {
  db.query(
    "SELECT * FROM cards ORDER BY RAND() LIMIT 3",
    (err, cards) => {
      if (err) return message.reply("Error ambil kartu 😭");

      activeDrop[message.channel.id] = cards;

      let text = "🎴 **DROP KARTU** 🎴\n\n";
      cards.forEach((c, i) => {
        text += `${i + 1}️⃣ **${c.name}** (${c.anime})\n`;
      });
      text += "\nKetik: **1 / 2 / 3**";

      message.channel.send(text);
    }
  );
}

if (['1', '2', '3'].includes(message.content)) {
  const drop = activeDrop[message.channel.id];
  if (!drop) return;

  const chosen = drop[parseInt(message.content) - 1];

  db.query(
    "INSERT INTO user_cards (user_id, card_id) VALUES (?, ?)",
    [message.author.id, chosen.id]
  );

  message.reply(`🎉 Kamu dapet **${chosen.name}**!`);
  delete activeDrop[message.channel.id];
}

if (message.content === '!collection') {
  db.query(
    `SELECT cards.name, cards.anime
     FROM user_cards
     JOIN cards ON user_cards.card_id = cards.id
     WHERE user_cards.user_id = ?`,
    [message.author.id],
    (err, results) => {
      if (err) {
        console.log(err); // ⬅️ INI PENTING
        return message.reply("Error ambil koleksi 😭");
      }

      if (results.length === 0) {
        return message.reply("Koleksi kamu masih kosong 🗿");
      }

      let text = "📚 **KOLEKSI KAMU** 📚\n\n";
      results.forEach((c, i) => {
        text += `${i + 1}. ${c.name} (${c.anime})\n`;
      });

      message.channel.send(text);
    }
  );
}


});

client.login("cihuy");