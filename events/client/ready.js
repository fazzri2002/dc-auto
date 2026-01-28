let client = require('../../index.js');
let {
    ActivityType,
    ButtonStyle,
    ActionRowBuilder,
    EmbedBuilder,
    MessageEmbed,
    ButtonBuilder,
    StringSelectMenuBuilder,
} = require("discord.js");
let shop = require("../../Schema/shop.js");
let channelo = require("../../Schema/Channel.js");
let mt = require("../../Schema/mt.js");
let Price = require("../../Schema/price.js");
let list = require("../../Schema/list.js");
let Bal = require("../../Schema/balance.js");
let { Benar, ARROW, Salah, Megaphone, WL, DL, BGL, CROWN, Box, Clock, Faq, imageUrl, COLOR, Watermark, Kotak } = require("../../config/configEmoji.json");
let Discount = require('../../Schema/discount.js');

module.exports = {
    name: "ready"
}

client.once("ready", async (client) => {
    try {
        let activities = [`type /help To See How To Buy`, `Using Slide Option To Order Product`], i = 0;
        let chanel = await channelo.findOne({}).catch((err) => console.error(err));
        let checkdelay = chanel?.Delay ? chanel?.Delay : "60";
        let delayleader = chanel?.DelayLeaderboard ? chanel?.DelayLeaderboard : "60";
        setInterval(async () => {
            client.user.setPresence({
                activities: [{ name: `${activities[i++ % activities.length]}`, type: ActivityType.Custom }],
                status: "dnd",
            });

            let MT = await mt.findOne({}).catch((err) => console.error(err));
            let getCodes = await list.find({}).catch((err) => console.error(err));
            let chanelas = await channelo.findOne({}).catch((err) => console.error(err));
            if (getCodes.length < 1) return;
            let format = `<t:${Math.floor(new Date().getTime() / 1000)}:R>`;
            let checkstock = 0;
            let menu = new StringSelectMenuBuilder().setCustomId("select_produk");
            let embed = new EmbedBuilder()
                .setTitle(`${Megaphone} Daftar Produk ${Megaphone}`)
                .setColor(COLOR)
                .setImage(imageUrl);

            for (let code of getCodes) {
                let stock = await shop.find({ code: code.code }).catch((err) => console.error(err));
                let price = await Price.findOne({ code: code.code }).catch((err) => console.error(err));
                let discount = await Discount.findOne({ code: code.code }).catch((err) => console.error(err));

                if (stock.length != 0) {
                    menu.addOptions([
                        {
                            label: code.name,
                            value: code.code,
                            emoji: Box,
                            description: `Stock: ${stock.length} | ${discount ? `${price ? `Rp ${new Intl.NumberFormat().format(discount.price)}` : "Not Set Yet"}` : `${price ? `Rp ${new Intl.NumberFormat().format(price.price)}` : "Not Set Yet"}`}`
                        }
                    ]);
                };
                let haveStock = Number(stock.length) > 0;
                let emojis = haveStock ? Benar : Salah;
                let stockMessage = haveStock ? Number(stock.length) : "";
                checkstock += Number(stock.length);
                if (chanelas?.type == "slide") {
                    embed.addFields({ name: `**--------------------------------------------**\n${CROWN} ${code.name} ${CROWN}`, value: `${code?.desc != "Not Set" ? `${Faq} Description: **${code?.desc}**\n` : ""}${ARROW} Stock: **${stockMessage} ${emojis}**\n${ARROW} Harga: **${discount ? `${price ? `Rp ${new Intl.NumberFormat().format(discount.price)} *(${((price.price - discount.price) / price.price) * 100}%)*` : "Not Set Yet"}` : `${price ? `Rp ${new Intl.NumberFormat().format(price.price)}` : "Not Set Yet"}`}**\n${Box} Produk Terjual: **${code.sold}**`, inline: false });
                } else {
                    embed.addFields({ name: `**--------------------------------------------**\n${CROWN} ${code.name} ${CROWN}`, value: `${code?.desc != "Not Set" ? `${Faq} Description: **${code?.desc}**\n` : ""}${ARROW} Code: **${code.code}**\n${ARROW} Stock: **${stockMessage} ${emojis}**\n${ARROW} Harga: **${discount ? `${price ? `Rp ${new Intl.NumberFormat().format(discount.price)} *(${((price.price - discount.price) / price.price) * 100}%)*` : "Not Set Yet"}` : `${price ? `Rp ${new Intl.NumberFormat().format(price.price)}` : "Not Set Yet"}`}**\n${Box} Produk Terjual: **${code.sold}**`, inline: false });
                }
            }

            let rows = new ActionRowBuilder().addComponents(menu);
            let row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setLabel("Membeli Produk")
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("<:emoji_72:1210797404731740181>")
                    .setCustomId("product_buy")
            );

            let rowmt = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setLabel("Membeli Produk")
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("<:emoji_72:1210797404731740181>")
                    .setDisabled(true)
                    .setCustomId("product_buy")
            );

            if (chanel?.ChannelStock) {
                let channel = await client.channels.fetch(chanelas?.ChannelStock);
                let messageid = await channel.messages.fetch(chanelas?.MessageID);
                if (chanelas?.type == "slide") {
                    if (MT?.mt) {
                        menu.setPlaceholder("🛒 Sedang perbaikan...").setDisabled(true);
                        await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [rows] }).catch((err) => console.error(err));
                    } else {
                        if (checkstock == 0) {
                            menu.addOptions([{ label: `Not Have Stock`, value: `NoStock`, emoji: Box, description: `Nothing Have Stock!` }]).setPlaceholder("🛒 Stock sedang habis...").setDisabled(true);
                        } else {
                            menu.setPlaceholder("🛒 Klik untuk membeli...").setDisabled(false);
                        }
                        await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [rows] }).catch((err) => console.error(err));
                    }
                } else if (chanelas?.type == "button") {
                    if (MT?.mt) {
                        await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [rowmt] }).catch((err) => console.error(err));
                    } else {
                        await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [row] }).catch((err) => console.error(err));
                    }
                }
            }
        }, checkdelay * 1000);
        setInterval(async () => {
            let Data = "";
            let format = `<t:${Math.floor(new Date().getTime() / 1000)}:R>`;
            let chanelas = await channelo.findOne({}).catch(console.error);
            await Bal.find({})
                .sort({ TotalBuying: -1 })
                .limit(5)
                .then(async (data) => {
                    data.forEach((d, index) => {
                        Data += `*${index + 1}. Discord User: **<@${d.DiscordID}>** ${ARROW} Total Membeli: **${d.TotalBuying}** ${Kotak}***\n\n`;
                    });
                });

            let embed = new EmbedBuilder()
                .setTitle(`${CROWN} Leaderboard Top 5 Player ${CROWN}`)
                .setDescription(`**Terakhir Update: ${format}**\n\n${Data}`)
                .setColor(COLOR)
                .setImage(imageUrl);

            if (chanel?.ChannelLeaderboard) {
                let channel = await client.channels.fetch(chanelas?.ChannelLeaderboard);
                let messageid = await channel.messages.fetch(chanelas?.MessagIDLeaderboard);
                await messageid.edit({ content: `**${Watermark}**`, embeds: [embed] }).catch((err) => console.error(err));
            }
        }, delayleader * 1000);
        console.log(`[BOT DISCORD]`.bgBlue.bold, `${client.user.tag} is up and ready to start.`.green.bold);
    } catch (err) {
        console.error(err);
    }
})