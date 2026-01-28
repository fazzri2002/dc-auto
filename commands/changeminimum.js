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
    name: 'changeminimum',
    description: "Change mimimum buy Of Product",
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
            name: "minimum",
            description: "New minimum buy For Product",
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
        let minimum = interaction.options.getNumber("minimum");
        let getCode = await list.findOne({ code: code }).catch(console.error);
        if (!getCode) return interaction.reply({ content: `*Product With That Code Doesn't Exist ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await list.findOneAndUpdate({ code: code }, { $set: { minimum: minimum }})
            .then(async (d) => {
                await interaction.reply({ content: `*Product Name **${getCode.minimum}** Changed To **${productName} ${Benar}***`, ephemeral: true }).catch((err) => console.error(err));
            })
            .catch(console.error);
    }
}