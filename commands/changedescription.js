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
let { Benar, Salah } = require("../config/configEmoji.json");
module.exports = {
    name: 'changedescription',
    description: "Change Description Of Product",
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
            name: "description",
            description: "Description Of Product",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let code = interaction.options.getString("code");
        let description = interaction.options.getString("description");
        let descriptions = description ? description : "Not Set";
        let getCode = await list.findOne({ code: code }).catch(console.error);
        if (!getCode) return interaction.reply({ content: `*Product With That Code Doesnt Exit ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await list.findOneAndUpdate({ code: code }, { $set: { desc: descriptions }})
            .then(async (d) => {
                await interaction.reply({ content: `*Description Has Been Changed **${getCode.desc}** To **${descriptions} ${Benar}***`, ephemeral: true }).catch((err) => console.error(err));
            })
            .catch(console.error);
    }
}