require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("storia")
    .setDescription("Pubblica una storia Instagram RP")
    .addStringOption(opt =>
      opt.setName("testo")
        .setDescription("Testo della storia")
        .setRequired(true))
    .addAttachmentOption(opt =>
      opt.setName("immagine")
        .setDescription("Immagine della storia")
        .setRequired(false))
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands }
  );
  console.log("✅ Comando /storia registrato");
})();

client.once("ready", () => {
  console.log(`🤖 Bot online come ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "storia") return;

  const testo = interaction.options.getString("testo");
  const immagine = interaction.options.getAttachment("immagine");

  const embed = new EmbedBuilder()
    .setAuthor({
      name: interaction.user.username,
      iconURL: interaction.user.displayAvatarURL()
    })
    .setDescription(testo)
    .setColor("#ff4d6d")
    .setTimestamp();

  if (immagine) embed.setImage(immagine.url);

  const channel = await client.channels.fetch(process.env.STORIES_CHANNEL_ID);
  const msg = await channel.send({ embeds: [embed] });

  await msg.react("❤️");
  await msg.react("👍");
  await msg.react("😂");

  setTimeout(async () => {
    try { await msg.delete(); } catch {}
  }, 24 * 60 * 60 * 1000);

  await interaction.reply({
    content: "📸 Storia pubblicata!",
    ephemeral: true
  });
});

client.login(process.env.TOKEN);
