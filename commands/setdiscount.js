let {
    EmbedBuilder,
    Client,
    CommandInteraction,
    ApplicationCommandOptionType,
} = require("discord.js");
let list = require("../Schema/list.js");
let Price = require("../Schema/price.js");
let discount = require("../Schema/discount.js");
let { Owner } = require("../config/config.json");
let { Loading, Benar, Salah, WL, DL, BGL } = require("../config/configEmoji.json");
module.exports = {
    name: 'setdiscount',
    description: "Set Discount For Product",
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
            name: "price",
            description: "Amount Price To Discount Into Product?",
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
        let price = interaction.options.getNumber("price");
        let prices = parseFloat(price);
        let user = await client.users.fetch(Owner);
        let solve = await Price.findOne({ code: code })
            .then((res) => {
                return res?.price;
            })
            .catch(console.error);

        let getCode = await list.findOne({ code: code }).catch(console.error);
        if (isNaN(price)) return interaction.reply({ content: `*Only use number for price! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        if (!getCode) return interaction.reply({ content: `*Code Not Found ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        if (!solve) return interaction.reply({ content: `*This code not set price right now! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        if (solve < prices) return interaction.reply({ content: `*The price of code is **Rp ${new Intl.NumberFormat().format(solve)}** set to lower into price! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await discount.findOneAndUpdate({ code: code }, { price: prices }, { upsert: true, new: true })
            .then(async (res) => {
                await interaction.reply({ content: `*Successffully Adeded Discount to **${code}** With Price **Rp ${new Intl.NumberFormat().format(prices)} ${Benar}***`, ephemeral: true }).catch((err) => console.error(err));
                let sendToOwner = new EmbedBuilder()
                    .setTitle("Price History")
                    .setDescription(`- Code: **${code}**\n- New Price: **Rp ${new Intl.NumberFormat().format(prices)}**`)
                    .setTimestamp();
                user.send({ embeds: [sendToOwner] }).catch((err) => console.error(err));
            })
            .catch(console.error);
    }
}