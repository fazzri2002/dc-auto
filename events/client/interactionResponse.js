let { ModalBuilder, TextInputBuilder, ActionRowBuilder, TextInputStyle, ButtonBuilder, ButtonStyle } = require("discord.js");
let client = require('../../index');
let list = require("../../Schema/list.js");
let { Salah, Benar, Loading } = require("../../config/configEmoji.json");
let ctesti = require("../../Schema/Channel.js");
let getCode = require("../../Schema/getCode.js");
let shop = require("../../Schema/shop.js");
let cd = new Map();
let axios = require('axios');
let { ApiKey, Slug } = require("../../config/configQris.json");

module.exports = {
    name: "Button Menu"
};

client.on("interactionCreate", async (interaction) => {
    if (interaction.customId === "select_produk") {
        if (!interaction.isStringSelectMenu()) return;
        try {
            console.log(`[SYSTEM]`.bgRed.bold, `${interaction.user.username}`.bgCyan.bold, `Using Button BUY`.bgBlue.bold);
            let getCodes = await list.findOne({ code: interaction.values[0] }).catch(console.error());
            let chaneltesti = await ctesti.findOne({}).catch((e) => console.error(e));
            let stock = await shop.find({ code: interaction.values[0] }).catch((err) => console.error(err));
            let lcd = cd.get(interaction.user.id);
            if (lcd && Date.now() < lcd) {
                let rt = Math.ceil((lcd - Date.now()) / 1000);
                return interaction.reply({
                    content: `*Harap Tunggu **${rt} Detik** Sebelum Menggunakan Tombol Lagi! ${Salah}*`,
                    ephemeral: true
                });
            }
            cd.set(interaction.user.id, Date.now() + 20000)
            if (interaction.guild.channels.cache.find(channel => channel.name === `qris-${interaction.user.username}`)) {
                let tures = interaction.guild.channels.cache.find(channel => channel.name === `qris-${interaction.user.username}`);
                return interaction.reply({ content: `***${Salah} Hey!, Kamu masih memiliki tiket yang kebuka ${tures}***`, ephemeral: true });
            }
            if (stock.length == 0) return interaction.reply({ content: `***${Salah} Stock Habis!***`, ephemeral: true });
            if (!chaneltesti.ChanelTesti) return interaction.reply({ content: `*Owner belum setting channel testimoni! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
            let buy = new ModalBuilder().setCustomId("buys").setTitle(getCodes.name);
            let amount = new TextInputBuilder()
                .setCustomId("jumlah")
                .setLabel(`Jumlah Pembelian [maks: ${stock.length}]`)
                .setStyle(TextInputStyle.Short)
                .setMaxLength(4)
                .setMinLength(1)
                .setPlaceholder(`Berapa barang yang ingin di beli? [maks: ${stock.length}]`)
                .setRequired(true);
            let row2 = new ActionRowBuilder().addComponents(amount);
            buy.addComponents(row2);
            await getCode.updateOne({ DiscordID: interaction.user.id }, { SelectedProduct: interaction.values[0] }, { upsert: true }).catch((err) => console.error(err));
            await interaction.showModal(buy);
        } catch (error) {
            console.error(error);
        }
    }

    if (interaction.customId === "product_buy") {
        try {
            console.log(`[SYSTEM]`.bgRed.bold, `${interaction.user.username}`.bgCyan.bold, `Using Button BUY`.bgBlue.bold);
            let chaneltesti = await ctesti.findOne({}).catch((e) => console.error(e));
            let lcd = cd.get(interaction.user.id);
            if (lcd && Date.now() < lcd) {
                let rt = Math.ceil((lcd - Date.now()) / 1000);
                return interaction.reply({
                    content: `*Harap Tunggu **${rt} Detik** Sebelum Menggunakan Tombol Lagi! ${Salah}*`,
                    ephemeral: true
                }).then((msg) => {
                    setTimeout(() => {
                        msg.delete().catch(console.error);
                    }, 30 * 1000); // 30 menit
                });
            }
            cd.set(interaction.user.id, Date.now() + 20000)
            if (interaction.guild.channels.cache.find(channel => channel.name === `qris-${interaction.user.username}`)) {
                let tures = interaction.guild.channels.cache.find(channel => channel.name === `qris-${interaction.user.username}`);
                return interaction.reply({ content: `***${Salah} Hey! , Kamu masih memiliki tiket yang kebuka ${tures}***`, ephemeral: true }).then((msg) => {
                    setTimeout(() => {
                        msg.delete().catch(console.error);
                    }, 30 * 1000); // 30 menit
                });


            }
            if (!chaneltesti.ChanelTesti) return interaction.reply({ content: `*Owner belum setting channel testimoni! ${Salah}*`, ephemeral: true }).catch((err) => console.error(err));
            let buy = new ModalBuilder().setCustomId("buying").setTitle("MEMBELI PRODUK");
            let code = new TextInputBuilder()
                .setCustomId("code")
                .setLabel("Code Produk")
                .setStyle(TextInputStyle.Short)
                .setMaxLength(10)
                .setMinLength(1)
                .setPlaceholder("Masukan Code Produk yang ingin di beli!")
                .setRequired(true);

            let amount = new TextInputBuilder()
                .setCustomId("jumlah")
                .setLabel(`Jumlah Pembelian`)
                .setStyle(TextInputStyle.Short)
                .setMaxLength(4)
                .setMinLength(1)
                .setPlaceholder("Berapa barang yang ingin di beli?")
                .setRequired(true);
            let row2 = new ActionRowBuilder().addComponents(amount);
            let row1 = new ActionRowBuilder().addComponents(code);
            buy.addComponents(row1, row2);
            await interaction.showModal(buy);
        } catch (error) {
            console.error(error);
        }
    }

    if (interaction.isButton() && interaction.customId.startsWith("btn-")) {
        let parts = interaction.customId.split("-");
        // Format: [ "btn", "KODE", "AMOUNT", "ORDERID" ]
        let order_id = parts[2];
        let amount = parts[1];
        try {
            let response = await axios.get(`https://app.pakasir.com/api/transactiondetail?project=${Slug}&amount=${amount}&order_id=${order_id}&api_key=${ApiKey}`);
            let transaksi = response.data.transaction;
            if (transaksi?.status === 'completed') {
                await interaction.update({ content: `***${Benar} Pembayaran Berhasil...**\nHarap menunggu sebentar hingga pesanan selesai*`, embeds: [], components: [], files: [] });
            } else if (transaksi?.status === 'canceled') {
                await interaction.update({ content: `*${Salah} Pembayaran Telah Dibatalkan*`, embeds: [], components: [], files: [] });
            } else {
                await interaction.reply({ content: `*${Loading} Menunggu Pembayaran...*`, ephemeral: true });
            }
        } catch (err) {
            console.error(err);
        }
    }

    if (interaction.isButton() && interaction.customId.startsWith("cancel-")) {
        let parts = interaction.customId.split("-");
        // Format: [ "btn", "KODE", "AMOUNT", "ORDERID" ]
        let order_id = parts[2];
        let amount = parts[1];
        let lcd = cd.get(interaction.user.id);
        try {
            await axios.post("https://app.pakasir.com/api/transactioncancel", {
                project: `${Slug}`,
                order_id: `${order_id}`,
                amount: parseInt(amount),
                api_key: `${ApiKey}`
            }, { headers: { "Content-Type": "application/json" } });
            await interaction.update({ content: `***${Benar} Berhasil Membatalkan Pembayaran**\nHarap tunggu hingga channel ini terhapus dengan sendirinya*`, embeds: [], components: [], files: [] });
        } catch (err) {
            await interaction.reply({ content: `*${Salah} Gagal Membatalkan Pembayaran*`, ephemeral: true });
            console.error(err);
        }
    }
})