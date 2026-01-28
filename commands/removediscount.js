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
let discount = require("../Schema/discount.js");
let { Benar, Salah } = require("../config/configEmoji.json");
module.exports = {
    name: 'removediscount',
    description: "Remove Discount From Product",
    accessableby: "admin",
    options: [
        {
            name: "code",
            description: "Code Of Product",
            type: ApplicationCommandOptionType.String,
            required: true,
            autocomplete: true
        }
    ],
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let code = interaction.options.getString("code");
        let getCode = await list.findOne({ code: code }).catch(console.error);
        if (!getCode) return interaction.reply({ content: `*Product With That Code Doesn't Exist ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        let solve = await discount.findOne({ code: code }).catch(console.error);
        if (!solve) return interaction.reply({ content: `*Not have discount from code **${code}** ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await discount.deleteOne({ code: code })
            .then(async (d) => {
                await interaction.reply({ content: `*Discount Removed From Code **${code}** ${Benar}*`, ephemeral: true}).catch((err) => console.error(err));
            })
            .catch(console.error);
    }
}