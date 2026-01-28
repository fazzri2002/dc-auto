let {
    EmbedBuilder,
    Client,
    CommandInteraction,
    ChannelType,
    AttachmentBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ApplicationCommandOptionType,
} = require("discord.js");
let { Benar, Salah, ARROW, CROWN, COLOR, imageUrl } = require("../config/configEmoji.json");
module.exports = {
    name: 'uptime',
    description: "Sending Informasi Uptime Bot",
    accessableby: "admin",
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        try {
            let Ct = Date.now();
            let UIS = Math.floor((Ct - client.startTime) / 1000);
            let day = Math.floor(UIS / 86400);
            let hours = Math.floor((UIS % 86400) / 3600);
            let minutes = Math.floor((UIS % 3600) / 60);
            let seconds = UIS % 60;
            let serverInfo = (
                `${ARROW} *Uptime: **${day} Days ${hours} Hours, ${minutes} Minutes, ${seconds} Seconds***\n` +
                `${ARROW} *Ping: **${client.ws.ping} Ms***`
            );
            let embeds = new EmbedBuilder()
                .setTitle(`${CROWN} INFORMASI SERVER ${CROWN}`)
                .setDescription(serverInfo)
                .setColor(COLOR)
                .setImage(imageUrl)
                .setTimestamp();
            await interaction.reply({ embeds: [embeds], ephemeral: true }).catch((err) => console.error(err));
        } catch (error) {
            console.error('Error fetching server information:', error);
            await interaction.reply({
                content: `An error occurred while fetching server information.`,
                ephemeral: true
            }).catch((err) => console.error(err));
        }
    }
}