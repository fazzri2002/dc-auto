let {
    ActivityType,
    ButtonStyle,
    ActionRowBuilder,
    EmbedBuilder,
    MessageEmbed,
    ButtonBuilder,
    StringSelectMenuBuilder,
    ApplicationCommandOptionType
} = require("discord.js");
let shop = require("../Schema/shop.js");
let channelo = require("../Schema/Channel.js");
let mt = require("../Schema/mt.js");
let Price = require("../Schema/price.js");
let list = require("../Schema/list.js");
let { Benar, ARROW, Salah, Megaphone, WL, DL, BGL, CROWN, Box, Clock, Faq, imageUrl, COLOR, Watermark } = require("../config/configEmoji.json");
let Discount = require('../Schema/discount.js');

module.exports = {
    name: 'run',
    description: "Sending Realtime Product!",
    accessableby: "admin",
    options: [
        {
            name: "channel",
            description: "Select Your Server To Send Realtime!",
            type: ApplicationCommandOptionType.Channel,
            required: true
        },
        {
            name: "delay",
            description: "Delay For Seconds/Detik",
            type: ApplicationCommandOptionType.Number,
            required: true
        },
        {
            name: "type",
            description: "Choose 1 Options Above This!",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                {
                    name: "Using Button 📍",
                    value: "button"
                },
                {
                    name: "Using Slide 📌",
                    value: "slide"
                }
            ]
        },
    ],
    /** 
     * @param {Client} client 
     * @param {CommandInteraction} interaction
     * @param {String[]} args 
     */
    run: async (client, interaction, args) => {
        let delay = interaction.options.getNumber("delay");
        let channel = interaction.options.getChannel("channel");
        let typeName = interaction.options.getString("type");
        let ChanelID = interaction.guild.channels.cache.get(`${channel.id}`);
        if (!ChanelID.viewable) return interaction.reply({ content: `*The provided channel is not visible to me! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        if (delay < 30 || delay > 120) return interaction.reply({ content: `*Minimum Delay For Realtime Is 30 Seconds And Max Delay 120 Seconds/2 Minutes ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        let chanel = await channelo.findOne({}).catch(console.error());
        let getCodesa = await list.find({}).catch(console.error);
        if (getCodesa.length < 1) return interaction.reply({ content: `*/addproduct first before use this commands! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
        await interaction.reply({ content: `*Started Editing The Realtime Stock Delay **${delay}s ${Benar}***`, ephemeral: true }).catch((err) => console.error(err));

        let embed = new EmbedBuilder()
            .setTitle(`${Megaphone} PRODUCT LIST ${Megaphone}`)
            .setDescription(`*Started Editing The Realtime Stock Delay **${delay}s ${Benar}***`)
            .setColor(COLOR)
            .setImage(imageUrl);

        let messageid = await channel.send({ embeds: [embed] }).catch((err) => console.error(err));
        await channelo.findOneAndUpdate({}, { $set: { ChannelStock: ChanelID, MessageID: messageid.id, Delay: delay, type: typeName } }, { upsert: true, new: true }).catch((err) => console.error(err));
        try {
            if (!chanel?.ChannelStock) {
                let activities = [`type /help To See How To Buy`, `Using Slide Option To Order Product`], i = 0;
                setInterval(async () => {
                    client.user.setPresence({
                        activities: [{ name: `${activities[i++ % activities.length]}`, type: ActivityType.Custom }],
                        status: "dnd"
                    });
                    let MT = await mt.findOne({}).catch(console.error);
                    let getCodes = await list.find({}).catch(console.error);
                    if (getCodes.length < 1) return;
                    let format = `<t:${Math.floor(new Date().getTime() / 1000)}:R>`;
                    let checkstock = 0;
                    let menu = new StringSelectMenuBuilder().setCustomId("select_produk").setPlaceholder("🛒 Klik untuk membeli...");
                    for (let code of getCodes) {
                        let stock = await shop.find({ code: code.code }).catch(console.error);
                        let price = await Price.findOne({ code: code.code }).catch(console.error);
                        let discount = await Discount.findOne({ code: code.code }).catch(console.error);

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
                        let haveStock = stock.length > 0;
                        let emojis = haveStock ? Benar : Salah;
                        let stockMessage = haveStock ? `${stock.length}` : "";
                        checkstock += Number(stock.length);
                        if (typeName && typeName.includes("slide")) {
                            embed.addFields({ name: `**--------------------------------------------**\n${CROWN} ${code.name} ${CROWN}`, value: `${code?.desc != "Not Set" ? `${Faq} Description: **${code?.desc}**\n` : ""}${ARROW} Stock: **${stockMessage} ${emojis}**\n${ARROW} Harga: **${discount ? `${price ? `Rp ${new Intl.NumberFormat().format(discount.price)} *(${((price.price - discount.price) / price.price) * 100}%)*` : "Not Set Yet"}` : `${price ? `Rp ${new Intl.NumberFormat().format(price.price)}` : "Not Set Yet"}`}**\n${Box} Produk Terjual: **${code.sold}**`, inline: false});
                        } else {
                            embed.addFields({ name: `**--------------------------------------------**\n${CROWN} ${code.name} ${CROWN}`, value: `${code?.desc != "Not Set" ? `${Faq} Description: **${code?.desc}**\n` : ""}${ARROW} Code: **${code.code}**\n${ARROW} Stock: **${stockMessage} ${emojis}**\n${ARROW} Harga: **${discount ? `${price ? `Rp ${new Intl.NumberFormat().format(discount.price)} *(${((price.price - discount.price) / price.price) * 100}%)*` : "Not Set Yet"}` : `${price ? `Rp ${new Intl.NumberFormat().format(price.price)}` : "Not Set Yet"}`}**\n${Box} Produk Terjual: **${code.sold}**`, inline: false});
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

                    let embed = new EmbedBuilder()
                        .setTitle(`${Megaphone} Daftar Produk ${Megaphone}`)
                        .setColor(COLOR)
                        .setImage(imageUrl);

                    if (typeName && typeName.includes("slide")) {
                        if (MT?.mt) {
                            menu.setPlaceholder("🛒 Sedang perbaikan...").setDisabled(true);
                            await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [rows] }).catch((err) => console.error(err));
                        } else {
                           if (checkstock == 0) {
                            menu.addOptions([{ label: `Not Have Stock`, value: `NoStock`, emoji: Box, description: `Nothing Have Stock!`}]).setPlaceholder("🛒 Stock sedang habis...").setDisabled(true);
                        } else {
                            menu.setPlaceholder("🛒 Klik untuk membeli...").setDisabled(false);
                        }
                        await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [rows] }).catch((err) => console.error(err));
                        }
                    } else if (typeName && typeName.includes("button")) {
                        if (MT?.mt) {
                            await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***}`)], components: [rowmt] }).catch((err) => console.error(err));
                        } else {
                            await messageid.edit({ content: `**${Watermark}**`, embeds: [embed.setDescription(`***[${Clock}] Produk Update: ${format}***`)], components: [row] }).catch((err) => console.error(err));
                        }
                    }
                }, delay * 1000);
            }
        } catch (err) {
            console.error(err);
        }
    }
}