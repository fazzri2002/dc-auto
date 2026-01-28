let { EmbedBuilder, ApplicationCommandOptionType } = require("discord.js");
let { Owner } = require("../config/config.json");
let { Warning, ARROW, Loading, Benar, Salah, imageUrl, COLOR } = require("../config/configEmoji.json");
let shop = require("../Schema/shop.js");
let list = require("../Schema/list.js");
let order = require("../Schema/order.js");
let ctesti = require("../Schema/Channel.js");

module.exports = {
    name: 'send',
    description: "Sending Item Product to User!",
    accessableby: "admin",
    options: [
        {
            name: "user",
            description: "Tag User Do You Want To Send Product!",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "code",
            description: "Code Of Product",
            type: ApplicationCommandOptionType.String,
            required: true,
            autocomplete: true
        },
        {
            name: "amount",
            description: "Amount Do You Want To Give?",
            type: ApplicationCommandOptionType.Number,
            required: true
        }
    ],
    run: async (client, interaction) => {
        let itemCode = interaction.options.getString("code");
        let amount = interaction.options.getNumber("amount");
        let targetUser = interaction.options.getUser("user");
        let sender = interaction.user;
        let [ownerUser, channelData, productList, productInfo] = await Promise.all([
            client.users.fetch(Owner),
            ctesti.findOne({}),
            shop.find({ code: itemCode }),
            list.findOne({ code: itemCode })
        ]);

        if (amount < 1) return interaction.reply({ content: `*Use a Valid Number! ${Salah}*`, ephemeral: true });
        if (!channelData?.ChanelTesti) return interaction.reply({ content: `Channel Testimoni Not Set Now! ${Salah}`, ephemeral: true });
        if (!productInfo) return interaction.reply({ content: `*Code Not Found! ${Salah}*`, ephemeral: true });
        if (productList.length === 0) return interaction.reply({ content: `*No Stock Yet! ${Salah}*`, ephemeral: true });
        if (productList.length < amount) return interaction.reply({ content: `*Not That Much Stock ${Salah}*`, ephemeral: true });

        let member = interaction.guild.members.cache.get(targetUser.id);
        let testiChannel = interaction.guild.channels.cache.get(channelData.ChanelTesti);

        let orderData = await order.findOneAndUpdate({}, { $inc: { Order: 1 } }, { upsert: true, new: true }).catch(console.error);
        let orderNumber = orderData?.Order || 1;

        await interaction.reply({ content: `***Processing To Send Product To Your Customer ${Loading}***`, ephemeral: true });

        let sending = "";
        try {
            if (!productInfo.type.includes("script")) {
                let items = await Promise.all(
                    Array.from({ length: amount }, () => shop.findOneAndDelete({ code: itemCode }))
                );
                sending = items.map(i => i?.data).join("\n");
            } else {
                let item = await shop.findOne({ code: itemCode });
                sending = item?.data || "";
            }

            if (!member.roles.cache.has(productInfo.role)) {
                await member.roles.add(productInfo.role).catch(console.error);
            }

            let embed = new EmbedBuilder()
                .setTitle(`${Warning} Sending Item Successfully ${Warning}`)
                .setDescription(`${ARROW} Sender: <@${sender.id}>\n${ARROW} Buyer: <@${targetUser.id}>\n${ARROW} Product: **${productInfo.name}**\n${ARROW} Code: **${itemCode}**\n${ARROW} Total: **${amount}**`)
                .setImage(imageUrl)
                .setColor(COLOR);

            let file = {
                attachment: Buffer.from(sending),
                name: `${targetUser.username} Order.txt`
            };

            await Promise.all([
                targetUser.send({ content: `This Is ${targetUser} Order\n# NO REPS NO WARRANTY`, files: [file], embeds: [embed] }),
                ownerUser.send({ content: `This Is <@${targetUser.id}> Order`, files: [file] })
            ]);

            await interaction.followUp({ content: `**Successfully Sent The Product To ${targetUser} ${Benar}**`, ephemeral: true });

            let testiEmbed = new EmbedBuilder()
                .setTitle(`#Order Number: ${orderNumber}`)
                .setDescription(`${ARROW} Sender: **<@${sender.id}>**\n${ARROW} Buyer: **<@${targetUser.id}>**\n${ARROW} Product: **${productInfo.name}**\n${ARROW} Amount: **${amount}**\n\n**Thank You For Purchasing Our Product** ${Benar}`)
                .setColor(COLOR)
                .setTimestamp()
                .setImage(imageUrl);

            await testiChannel.send({ embeds: [testiEmbed] });
            await list.findOneAndUpdate({ code: itemCode }, { $inc: { sold: amount } });
        } catch (error) {
            console.error(error);
            await interaction.followUp({ content: `*ADA ERROR! ${Salah}*`, ephemeral: true });
            await ownerUser.send({
                content: `This Is <@${targetUser.id}> Order`,
                files: [{ attachment: Buffer.from(sending), name: `${targetUser.username} Order.txt` }]
            });
        }
    }
};