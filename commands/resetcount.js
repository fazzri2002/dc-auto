let {
    Client,
    CommandInteraction,
} = require("discord.js");
let order = require("../Schema/order.js");
let { Benar, Salah } = require("../config/configEmoji.json");
module.exports = {
    name: 'resetcount',
    description: "Reset Count Of Testimoni!",
    accessableby: "admin",
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let ort = await order.findOne({})
            .then((d) => {
                return d?.Order;
            })
            .catch((e) => console.error(e));

        if (ort < 1) return interaction.reply({ content: `*Testimoni Already Reset ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await order.findOneAndUpdate({}, { $set: { Order: 0 } }, { upsert: true, new: true })
            .then(async (d) => {
                await interaction.reply({ content:`*Testimoni Has Been Reset! ${Benar}*`, ephemeral: true }).catch((err) => console.error(err));
            })
            .catch(console.error);
    }
}