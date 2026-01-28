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
let client = require('../index.js');
let Price = require("../Schema/price.js");
let { Owner } = require("../config/config.json");
let { Loading, Benar, Salah, WL, DL, BGL } = require("../config/configEmoji.json");
module.exports = {
    name: 'addproduct',
    description: "Adding Product To Database",
    accessableby: "admin",
    options: [
        {
            name: "code",
            description: "Code of products",
            type: ApplicationCommandOptionType.String,
            required: true,
            autocomplete: true
        },
        {
            name: "name",
            description: "Name of products",
            type: ApplicationCommandOptionType.String,
            required: true
        },
        {
            name: "price",
            description: "Price of products",
            type: ApplicationCommandOptionType.Number,
            required: true
        },
        {
            name: "minimum",
            description: "Minimum buy of products",
            type: ApplicationCommandOptionType.Number,
            required: true
        },
        {
            name: "role",
            description: "Role Buyer For Costumers",
            type: ApplicationCommandOptionType.Role,
            required: true
        },
        {
            name: "type",
            description: "Choose 1 Options Above This!",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                {
                    name: "For Sell CID/RDP/SHOCK5/VPN/ETC 💻",
                    value: "yes"
                },
                {
                    name: "For Sell Script Only 📜",
                    value: "script"
                },
                {
                    name: "For Sell DF Only 🌲",
                    value: "df"
                }
            ]
        },
        {
            name: "description",
            description: "Description of products",
            type: ApplicationCommandOptionType.String,
            required: false
        },
    ],
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let code = interaction.options.getString("code");
        let productName = interaction.options.getString("name");
        let price = interaction.options.getNumber("price");
        let description = interaction.options.getString("description");
        let minimum = interaction.options.getNumber("minimum");
        let typeName = interaction.options.getString("type");
        let role = interaction.options.getRole("role");
        let descriptions = description ? description : "Not Set";
        let userars = await client.users.fetch(Owner);
        let prices = parseFloat(price);
        let getCode = await list.findOne({ code: code }).catch(console.error);
        if (getCode) return interaction.reply({ content: `*Code Has Been Used! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        if (!/^[a-zA-Z]+$/.test(code)) return interaction.reply({ content: `*Nama produk hanya boleh **berisi huruf (tanpa angka/simbol). ${Salah}***`, ephemeral: true });
        if (code.length > 10) return interaction.reply({ content: `*Nama produk maksimal **10 huruf. ${Salah}***`, ephemeral: true });

        if (typeName && typeName.includes("script") || typeName.includes("yes")) {
            await Price.findOneAndUpdate({ code: code }, { price: prices }, { upsert: true, new: true }).catch((err) => console.error(err));
            await new list({ code: code, name: productName, desc: descriptions, minimum: minimum, type: typeName, role: role.id })
                .save()
                .then(async (d) => {
                    await interaction.reply({ content: `*Product Was Added ${Benar}*`, ephemeral: true }).catch((err) => console.error(err));
                    let sendToOwner = new EmbedBuilder()
                        .setTitle("Adding Product History")
                        .setDescription(`- Code: **${code}**\n- Name: **${productName}**\n- Description: **${descriptions}**\n- Type: **${typeName}**\n- Role: **${role.id}**\n- Price: **Rp ${new Intl.NumberFormat().format(prices)}**`)
                        .setTimestamp();
                    userars.send({ embeds: [sendToOwner] }).catch((err) => console.error(err));
                })
                .catch((e) => console.error(e));
        } else {
            await interaction.reply({ content: `*Choice 1 Options In Type! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        }
    }
}