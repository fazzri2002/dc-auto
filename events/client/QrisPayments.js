let {
    ButtonStyle,
    ActionRowBuilder,
    EmbedBuilder,
    ButtonBuilder,
    ChannelType,
    AttachmentBuilder,
    InteractionType
} = require("discord.js");
let client = require('../../index.js');
let QRCode = require("qrcode");
let { Owner } = require("../../config/config.json");
let Bal = require("../../Schema/balance.js");
let shop = require("../../Schema/shop.js");
let axios = require('axios');
let discount = require("../../Schema/discount.js");
let list = require("../../Schema/list.js");
let Price = require("../../Schema/price.js");
let order = require("../../Schema/order.js");
let ctesti = require("../../Schema/Channel.js");
let getCodei = require("../../Schema/getCode.js");
let { CROWN, COLOR, imageUrl, Benar, Salah, ARROW, Faq, Loading } = require("../../config/configEmoji.json");
let { ApiKey, Slug, Qris_Log } = require("../../config/configQris.json");
const ticket = require("../../Schema/ticket.js");

module.exports = {
    name: "QrisPayments"
};

async function checkDM(interaction) {
    try {
        let dm = await interaction.user.createDM();
        let msg = await dm.send(`***Checking Direct Message... ${Loading}***`);
        await msg.delete();
        return true;
    } catch {
        return false;
    }
}

async function sendDM(user, embed, sending) {
    await user.send({
        content: `*THIS IS YOUR ORDER FOR PRODUCT*`,
        embeds: [embed],
        files: [{
            attachment: Buffer.from(sending),
            name: `${user.username} Order.txt`
        }]
    });
}

client.on("interactionCreate", async (interaction) => {
    function GenerateCodeUnik() {
        let character = "012345678901234567890123456789abcdefghijklmnopqrstuvwxyz"
        let result = "RF"
        let characterlengeth = character.length;

        for (let i = 0; i < 12; i++) {
            let randomString = Math.floor(Math.random() * characterlengeth);
            result += character[randomString];
        }
        return result
    }
    let koderefe = GenerateCodeUnik();
    let selesai = false;
    let ended = false
    async function cekPembayaranOtomatis(message, res, sentMessage, itemCode, totalfee, total, amount, order_id, sending) {
        let url = `https://app.pakasir.com/api/transactiondetail?project=${Slug}&amount=${amount}&order_id=${order_id}&api_key=${ApiKey}`;
        let user = interaction.user;
        let userars = await client.users.fetch(Owner);
        let member = interaction.guild.members.cache.get(user.id);
        let getCode = await list.findOne({ code: itemCode });

        let timeout = setTimeout(async () => {
            if (!selesai) {
                try {
                    ended = true
                } catch (err) {
                    console.error('❌ Gagal hapus channel:', err.message);
                }
            }
        }, 5 * 60 * 1000); // 15 menit

        let interval = setInterval(async () => {
            if (ended) {
                let items = sending.split(/\s+/).filter(Boolean);
                for (let item of items) {
                    await new shop({ code: itemCode, data: item }).save().catch(console.error);
                }
                let QrisEmbed = new EmbedBuilder()
                    .setTitle(`${CROWN} Pembayaran QRIS ${CROWN}`)
                    .setDescription(
                        `${ARROW} Transaksi ID: ${order_id}\n` +
                        `${ARROW} Discord: <@${interaction.user.id}>\n` +
                        `${ARROW} Produk: ${total} ${getCode.name}\n` +
                        `${ARROW} Biaya Admin: Rp ${totalfee.toLocaleString()}\n` +
                        `${ARROW} Pembayaran: Qris\n` +
                        `${ARROW} Status: Expired ${Salah}\n` +
                        `${ARROW} Total: Rp ${(amount + totalfee).toLocaleString()}`
                    )
                    .setColor(COLOR)
                    .setImage(imageUrl);
                await sentMessage.edit({ embeds: [QrisEmbed] });
                await axios.post("https://app.pakasir.com/api/transactioncancel", {
                    project: `${Slug}`,
                    order_id: `${order_id}`,
                    amount: parseInt(amount),
                    api_key: `${ApiKey}`
                }, { headers: { "Content-Type": "application/json" } });
                await message.edit({ content: `***${Salah} Pembayaran Kadaluarsa....**\nChannel ini akan terhapus sendiri dalam 30 detik*`, files: [], embeds: [], components: []});
                clearInterval(interval);
                clearTimeout(timeout);
                setTimeout(async () => {
                    res.delete();
                }, 30000);
                return;
            }
            try {
                let response = await axios.get(url);
                let transaksi = response.data.transaction;
                if (transaksi?.status === 'completed') {
                    await message.edit({ content: `***${Benar} Berhasil Membayar: ${transaksi.completed_at}**\nChannel ini akan terhapus sendiri dalam 30 detik*`, files: [], embeds: [], components: []});
                    selesai = true;
                    clearInterval(interval);
                    clearTimeout(timeout);

                    let orderN = await order.findOneAndUpdate({}, { $inc: { Order: 1 } }, { upsert: true, new: true });
                    if (!orderN) orderN = { Order: 1 };

                    if (!member.roles.cache.has(getCode.role)) {
                        member.roles.add(getCode.role).catch(console.error);
                    }

                    let orderEmbed = new EmbedBuilder()
                        .setTitle(`${CROWN} Pembayaran QRIS ${CROWN}`)
                        .setDescription(
                            `${ARROW} Traksaksi ID: ${order_id}\n` +
                            `${ARROW} Orderan: #${orderN.Order}\n` +
                            `${ARROW} Pembeli: <@${user.id}>\n` +
                            `${ARROW} Produk: ${total} ${getCode.name}\n` +
                            `${ARROW} Biaya Admin: Rp ${totalfee.toLocaleString()}\n` +
                            `${ARROW} Pembayaran: Qris\n` +
                            `${ARROW} Status: Success ${Benar}\n` +
                            `${ARROW} Total: Rp ${(amount + totalfee).toLocaleString()}`
                        )
                        .setColor(COLOR)
                        .setImage(imageUrl);

                    await sendDM(user, orderEmbed, sending).catch(async (res) => {
                        console.error(res);
                        await userars.send({
                            content: `Ini Milik <@${user.id}>'s Order`,
                            files: [{ attachment: Buffer.from(sending), name: `${user.username} Order.txt` }]
                        });
                    });
                    await Bal.findOneAndUpdate({ DiscordID: user.id }, { $inc: { TotalBuying: amount } });
                    await res.send({ content: `***Pembelian Berhasil! Periksa DM Kamu ${Benar}***`});
                    await sentMessage.edit({ embeds: [orderEmbed] });
                    await userars.send({
                        content: `This Is <@${user.id}>'s Order`,
                        files: [{ attachment: Buffer.from(sending), name: `${user.username} Order.txt` }]
                    });
                    await list.findOneAndUpdate({ code: itemCode }, { $inc: { sold: total } });
                    setTimeout(async () => {
                        res.delete();
                    }, 30000);
                } else if (transaksi?.status === 'canceled') {
                    selesai = true;
                    clearInterval(interval);
                    clearTimeout(timeout);
                    let items = sending.split(/\s+/).filter(Boolean); 
                    for (let item of items) {
                        await new shop({ code: itemCode, data: item }).save().catch(console.error);
                    }
                    let QrisEmbed = new EmbedBuilder()
                        .setTitle(`${CROWN} Pembayaran QRIS ${CROWN}`)
                        .setDescription(
                            `${ARROW} Transaksi ID: ${order_id}\n` +
                            `${ARROW} Discord: <@${interaction.user.id}>\n` +
                            `${ARROW} Produk: ${total} ${getCode.name}\n` +
                            `${ARROW} Biaya Admin: Rp ${totalfee.toLocaleString()}\n` +
                            `${ARROW} Pembayaran: Qris\n` +
                            `${ARROW} Status: Canceled ${Salah}\n` +
                            `${ARROW} Total: Rp ${(amount + totalfee).toLocaleString()}`
                        )
                        .setColor(COLOR)
                        .setImage(imageUrl);
                    await sentMessage.edit({ embeds: [QrisEmbed] });
                    await message.edit({ content: `***${Benar} Payment Telah Di Batalkan**\nChannel ini akan terhapus sendiri dalam 30 detik*`, embeds: [], components: [], files: []});
                    setTimeout(async () => {
                        res.delete();
                    }, 30000);
                    return;
                }
            } catch (err) {
                console.error(err);
            }
        }, 30000);
    }

    async function handleBuy(interaction, itemCode, amount) {
        let [discon, getCode, pricao, data, handler] = await Promise.all([
            discount.findOne({ code: itemCode }),
            list.findOne({ code: itemCode }),
            Price.findOne({ code: itemCode }),
            shop.find({ code: itemCode }),
            ticket.findOne()
        ]);
        let testimoni = interaction.guild.channels.cache.get(Qris_Log);
        if (!getCode) return `*Code tidak di temukan ${Salah}*`;
        if (isNaN(amount) || amount < 1) return `*Gunakanlah angka positif! ${Salah}*`;
        if (amount < getCode.minimum) return `*Minimal pembelian adalah ${getCode.minimum}! ${Salah}*`;
        if (data.length < amount) return `*Stock tidak cukup! ${Salah}*`;
        if (!pricao) return `*Tag owner untuk setting harga ${itemCode} ${Salah}*`;
        if (!handler?.category) return "Category belum di setting!";
        let price = discon ? discon.price : pricao.price;
        let totalPrice = price * amount;
        let totalfee = 0;
        if (totalPrice < 105000) {
            totalfee = parseInt((totalPrice * 0.007) + 310);
        } else {
            totalfee = parseInt(totalPrice * 0.01);
        }
        await interaction.editReply({ content: `***Memeriksa Direct Message... ${Loading}***`, ephemeral: true });
        if (!(await checkDM(interaction))) return `***Your DM is Disabled. Enable it and Try Again! ${Salah}***`;
        await interaction.editReply({ content: `***Membuat Pembayaran QRIS... ${Loading}***`, ephemeral: true });
        let response = await axios.post("https://app.pakasir.com/api/transactioncreate/qris", {
            project: `${Slug}`,
            order_id: `${koderefe}`,
            amount: parseInt(totalPrice),
            api_key: `${ApiKey}`
        }, { headers: { "Content-Type": "application/json" } });
        let qrisString = response.data.payment.payment_number;
        let buffer = await QRCode.toBuffer(qrisString, { width: 600 });
        let attachment = new AttachmentBuilder(buffer, { name: "qris.png" });
        await interaction.editReply({ content: `***Menyiapkan Pesanan Anda... ${Loading}***`, ephemeral: true });
        let sending = "";
        if (getCode.type.includes("script")) {
            let script = await shop.findOne({ code: itemCode });
            sending += script.data;
        } else {
            for (let i = 0; i < amount; i++) {
                let stock = await shop.findOneAndDelete({ code: itemCode });
                sending += stock?.data + "\n";
            }
        }
        await interaction.editReply({ content: `***Membuat Ruangan Ticket... ${Loading}***`, ephemeral: true });
        await interaction.guild.channels.create({
            parent: handler.category,
            name: `qris-${interaction.user.username}`,
            permissionOverwrites: [
                {
                    id: interaction.user.id,
                    allow: ['SendMessages', 'ViewChannel'],
                },
                {
                    id: interaction.guild.roles.everyone,
                    deny: ['ViewChannel'],
                },
                {
                    id: client.user.id,
                    allow: ['ManageChannels']
                }
            ],
            type: ChannelType.GuildText,
        })
            .then(async (res) => {
                await interaction.editReply({
                    content: `***${Benar} Berhasil Membuat Pembayaran ${res}***`,
                    ephemeral: true
                });

                let row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId(`btn-${totalPrice}-${koderefe}`)
                            .setLabel("Memeriksa Status Pembayaran")
                            .setEmoji(Faq)
                            .setStyle(ButtonStyle.Success),
                        new ButtonBuilder()
                            .setCustomId(`cancel-${totalPrice}-${koderefe}`)
                            .setLabel("Batalkan Pembayaran")
                            .setEmoji(Salah)
                            .setStyle(ButtonStyle.Danger)
                    )

                let expiredAt = Math.floor((Date.now() + 5 * 60 * 1000) / 1000);
                let QrisEmbed = new EmbedBuilder()
                    .setTitle(`${CROWN} Pembayaran QRIS ${CROWN}`)
                    .setDescription(
                        `${ARROW} Transaksi ID: ${koderefe}\n` +
                        `${ARROW} Discord: <@${interaction.user.id}>\n` +
                        `${ARROW} Produk: ${amount} ${getCode.name}\n` +
                        `${ARROW} Biaya Admin: Rp ${totalfee.toLocaleString()}\n` +
                        `${ARROW} Pembayaran: Qris\n` +
                        `${ARROW} Status: Pending ${Loading}\n` +
                        `${ARROW} Total: Rp ${(totalPrice + totalfee).toLocaleString()}`
                    )
                    .setColor(COLOR)
                    .setImage(imageUrl);

                let embed = new EmbedBuilder()
                    .setTitle(`${CROWN} Pembayaran QRIS ${CROWN}`)
                    .setDescription([
                        `*${ARROW} Transaksi ID: **${koderefe}***`,
                        `*${ARROW} Produk: **${getCode.name}***`,
                        `*${ARROW} Berapa: **${amount}***`,
                        `*${ARROW} Harga/Unit: **Rp ${price.toLocaleString()}***`,
                        `*${ARROW} Biaya Admin: **Rp ${totalfee.toLocaleString()}***`,
                        `*${ARROW} Total: **Rp ${(totalPrice + totalfee).toLocaleString()}***\n`,
                        `***${Loading} Kadaluwarsa: <t:${expiredAt}:R>** (5 minutes)*`,
                        `***${Faq} Scan QRIS dibawah ini!***`,
                    ].filter(Boolean).join("\n"))
                    .setColor(COLOR)
                    .setImage('attachment://qris.png');

                let message = await res.send({
                    content: `***Berhasil Membuat Pembayaran QRIS ${Benar}***`,
                    files: [attachment],
                    embeds: [embed],
                    components: [row],
                    ephemeral: true
                });

                let sentMessage = await testimoni.send({ embeds: [QrisEmbed] });
                cekPembayaranOtomatis(message, res, sentMessage, itemCode, totalfee, amount, totalPrice, koderefe, sending);
            });
        return;
    }

    // Main listener
    if (interaction.type !== InteractionType.ModalSubmit) return;
    let amount, item;
    if (interaction.customId === "buys") {
        let tako = await getCodei.findOne({ DiscordID: interaction.user.id });
        item = tako?.SelectedProduct || "Unknown Product";
        amount = Number(interaction.fields.getTextInputValue("jumlah"));
    } else if (interaction.customId === "buying") {
        item = interaction.fields.getTextInputValue("code");
        amount = Number(interaction.fields.getTextInputValue("jumlah"));
    } else return;

    try {
        await interaction.deferReply({ ephemeral: true });
        let result = await handleBuy(interaction, item, amount);
        await interaction.editReply({ content: result, ephemeral: true });

        setTimeout(async () => {
            await interaction.deleteReply().catch(error => {
                if (error.code !== 10008) {
                    console.error("Failed to delete success message:", error);
                }
            });
        }, 30000);
    } catch (err) {
        console.error(err);
        await interaction.editReply({ content: `**Error processing order!** Contact the owner!`, ephemeral: true });
    }
});