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
let { Benar, Salah } = require("../config/configEmoji.json");
module.exports = {
    name: 'removestock',
    description: "Remove Stock Of Product",
    accessableby: "admin",
    options: [
        {
            name: "code",
            description: "Code Of Product",
            type: ApplicationCommandOptionType.String,
            required: true,
            autocomplete: true
        },
        {
            name: "amount",
            description: "Amount For The Remove Stock?",
            type: ApplicationCommandOptionType.Number,
            required: true
        }
    ],
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let code = interaction.options.getString("code");
        let amount = interaction.options.getNumber("amount");
        let getCodes = await list.findOne({ code: code }).catch(console.error);
        if (!getCodes) return interaction.reply({ content: `*Product With That Code Doesn't Exist ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        let getCode = await shop.find({ code: code }).catch(console.error);
        if (getCode.length < 1) return interaction.reply({ content: `*Not Have Stock Right Now! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        let text = "";
        for (let i = 0; i < amount; i++) {
            let data = await shop.findOneAndDelete({ code: code }).catch(console.error);
            text += data.data + "\n";
        }
        let sam = '```\n' + text + '\n```';
        let embed = new EmbedBuilder()
            .setTitle("REMOVE STOCK")
            .setDescription(`- Removed Stock In **${code}**\n- Stock Has Been Removed:\n${sam}`)
            .setTimestamp();
        
        await interaction.reply({ embeds:[embed], ephemeral: true }).catch((err) => console.error(err));
    }
}