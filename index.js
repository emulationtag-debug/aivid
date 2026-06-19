// index.js
const { Client, GatewayIntentBits, Events } = require('discord.js');
const { handleVideoRequest } = require('./handler'); // Orchestrator for the workflow
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once(Events.ClientReady, (c) => {
    console.log(`Ready! Logged in as ${c.user.tag}`);
});

client.on(Events.MessageCreate, async (message) => {
    // Ignore bots
    if (message.author.bot) return;

    // Check if the message contains a supported link or attachment
    const hasVideo = message.attachments.size > 0 || /https?:\/\/\S+/.test(message.content);
    
    if (hasVideo) {
        try {
            // Typing indicator provides immediate feedback to the user
            await message.channel.sendTyping();
            
            // Execute the full pipeline: Download -> Upload -> Analyze -> Embed
            await handleVideoRequest(message);
            
        } catch (error) {
            console.error('Pipeline Error:', error);
            message.reply('❌ An error occurred while processing your video. Please try again later.');
        }
    }
});

client.login(process.env.DISCORD_TOKEN);
