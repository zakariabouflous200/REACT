require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// Load settings from .env
const ALLOWED_CHANNELS = process.env.CHANNEL_IDS.split(',');
const EMOJIS = process.env.EMOJIS.split(',');

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  // Ignore bot messages and DMs
  if (message.author.bot || !message.guild) return;

  // Check if in allowed channels
  if (!ALLOWED_CHANNELS.includes(message.channelId)) return;

  // Check for attachments with image or video content type
  const hasMedia = message.attachments.some(att =>
    att.contentType?.startsWith('image') || att.contentType?.startsWith('video')
  );

  if (!hasMedia) return;

  // React with custom emojis
  for (const emojiRaw of EMOJIS) {
    try {
      await message.react(emojiRaw);
    } catch (err) {
      console.error(`❌ Failed to react with ${emojiRaw}:`, err.message);
    }
  }

  // Reply with @here
  try {
    await message.reply({
      content: '@here',
      allowedMentions: { parse: ['everyone', 'roles'] }
    });
  } catch (err) {
    console.error('❌ Failed to send @here reply:', err.message);
  }
});

client.login(process.env.DISCORD_TOKEN);
