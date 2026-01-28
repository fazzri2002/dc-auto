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
let list = require("../Schema/list.js");
let shop = require("../Schema/shop.js");
let { Loading, Benar, Salah, CROWN, ARROW, COLOR, imageUrl } = require("../config/configEmoji.json");
module.exports = {
    name: 'checkcode',
    description: "Check All Code Of Product",
    accessableby: "admin",
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let getCode = await list.find({}).catch(console.error);
        if (getCode.length == 0) return interaction.reply({ content: `*Already Not Having Stock Rigth Now! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await interaction.reply({ content: `*Proccesssing Getting Your Data In Database! ${Loading}*`, ephemeral: true }).catch((err) => console.error(err));
        let text = "";
        for (let i = 0; i < getCode.length; i++) {
            let code = getCode[i];
            text += `*${CROWN} Code: **${code.code}**\n${ARROW} With Name: **${code.name}***\n\n`
            console.log(`[COMMANDS]`.bgMagenta.bold, `Getting Data: ${code.code}`.bgGreen.bold);
        }
        let embed = new EmbedBuilder()
            .setTitle(`${CROWN} Checking All Code ${CROWN}`)
            .setDescription(text)
            .setColor(COLOR)
            .setImage(imageUrl);
        await interaction.followUp({ embeds: [embed], ephemeral: true }).catch((err) => console.error(err));
        console.log(`[COMMANDS]`.bgMagenta.bold, `Successfully Scanning Stock`.bgBlue.bold);
    }
}