let { MessageEmbed, EmbedBuilder } = require('discord.js');
let client = require('../../index');
let list = require("../../Schema/list.js");
let fs = require('fs');
let shop = require("../../Schema/shop.js");
let ctesti = require("../../Schema/Channel.js");
let request = require("request");
let watcher = {};
let { Benar, Salah, CROWN, imageUrl, COLOR, ARROW, Warning } = require("../../config/configEmoji.json");
let { AutoStockChannel, Owner, Admin } = require("../../config/config.json");

module.exports = {
    name: "AutoStock"
};

client.on("messageCreate", async (message) => {
    if (message.channel.id === AutoStockChannel) {
        if (message.content.startsWith('!addstock')) {
            if (!Admin.includes(message.author.id) && message.author.id !== Owner) return message.reply({ content: `***You do not allowed to use this commands! ${Salah}***` }).catch((err) => console.error(err));
            let args = message.content.slice(1).trim().split(/ +/);
            if (args.length < 2) return message.reply('Usage: !addstock <code> <stock1> <stock2> <stock3> <more unlimited>');
            let code = args[1];
            let items = args.slice(2).join(' ').split(/\s+/);

            let channelstock = await ctesti
                .findOne({})
                .then((d) => {
                    return d.ChannelAutoStock;
                })
                .catch((e) => console.error(e));

            let getCode = await list
                .findOne({ code: code })
                .then((d) => {
                    return d;
                })
                .catch(console.error);

            try {
                if (!channelstock) return message.reply({ content: `***Auto Channel Logs Doesn't Set Please Using Commands /setchannel for setting!***` }).catch((err) => console.error(err));
                if (!getCode) return message.reply({ content: `*Product With That Code Doesn't Exist ${Salah}*` }).catch((err) => console.error(err));
                let channel = client.channels.cache.get(channelstock);
                for (let item of items) {
                    let getdata = await shop
                        .findOne({ data: item })
                        .then((res) => {
                            return res;
                        })
                        .catch(console.error);

                    if (!getdata) {
                        await new shop({
                            code: code,
                            data: item,
                        })
                            .save()
                            .then(async (d) => {
                                console.log(`[COMMANDS]`.bgMagenta.bold, `Adding Your Data: ${item}`.green.bold);
                                await message.channel.send({
                                    content: `*Successffully Adding Your Data: **${item}** ${Benar}*`
                                }).catch((err) => console.error(err));
                            })
                            .catch(console.error);
                    } else {
                        await message.channel.send({
                            content: `*This Item Already Has Exis't In MongoDB: **${item}** ${Salah}*`
                        }).catch((err) => console.error(err));
                        console.log(`[COMMANDS]`.bgMagenta.bold, `Your Data Already Have In Mongodb: ${item}`.red.bold);
                    }
                };
                let stock = await shop
                    .find({ code: code })
                    .then((res) => {
                        return res;
                    })
                    .catch(console.error);

                let embed = new EmbedBuilder()
                    .setTitle(`${CROWN} RESTOCK NOTIFICATION ${CROWN}`)
                    .setDescription(`*${ARROW} Product Name: **${getCode.name}**\n${ARROW} Product Code: **${code}**\n${ARROW} New Stock: **${stock.length}**\n\n${Warning} HAS BEEN RESTOCKED WITH **${items.length}** NEW STOCK! ${Warning}*`)
                    .setImage(imageUrl)
                    .setColor(COLOR)
                    .setTimestamp()
                    .setFooter({
                        text: `Auto Store by Tama Store`,
                        iconURL: message.author.displayAvatarURL({ dynamic: true }),
                    });
                await channel.send({ embeds: [embed] }).catch((err) => console.error(err));
            } catch (error) {
                console.error("erorr", error);
            }
        } else if (message.content.startsWith('!addfile')) {
            if (!Admin.includes(message.author.id) && message.author.id !== Owner) return message.reply({ content: `***You do not allowed to use this commands! ${Salah}***` }).catch((err) => console.error(err));
            let args = message.content.slice(1).trim().split(/ +/);
            if (args.length < 2) return message.reply('Usage: !addstock <code> <file>');
            let code = args[1];
            let attachments = message.attachments;
            if (attachments.size === 0) return message.reply('Please attach a file with this command.');

            let channelstock = await ctesti
                .findOne({})
                .then((d) => {
                    return d.ChannelAutoStock;
                })
                .catch((e) => console.error(e));

            let getCode = await list
                .findOne({ code: code })
                .then((d) => {
                    return d;
                })
                .catch(console.error);

            try {
                if (!channelstock) return message.reply({ content: `***Auto Channel Logs Doesn't Set Please Using Commands /setchannel for setting!***` }).catch((err) => console.error(err));
                if (!getCode) return message.reply({ content: `*Product With That Code Doesn't Exist ${Salah}*` }).catch((err) => console.error(err));
                let attachment = attachments.first();
                let channel = client.channels.cache.get(channelstock);
                request(attachment.url, async (err, res, body) => {
                    if (err) return console.error(err);
                    let items = body.split(/[\n\r\s]+/);
                    if (items.length == 0) return message.reply({ content: `*No Item In This File!*`, ephemeral: true })
                    for (let item of items) {
                        let getdata = await shop
                            .findOne({ data: item })
                            .then((res) => {
                                return res;
                            })
                            .catch(console.error);

                        if (!getdata) {
                            await new shop({
                                code: code,
                                data: item,
                            })
                                .save()
                                .then(async (d) => {
                                    console.log(`[COMMANDS]`.bgMagenta.bold, `Adding Your Data: ${item}`.green.bold);
                                    await message.channel.send({
                                        content: `*Write File Succesffully and Added Into the MongoDB: **${item}** ${Benar}*`,
                                        ephemeral: true
                                    }).catch((err) => console.error(err));
                                })
                                .catch(console.error);
                        } else {
                            await message.channel.send({
                                content: `*This Item Already Has Exis't In MongoDB: **${item}** ${Salah}*`,
                                ephemeral: true
                            }).catch((err) => console.error(err));
                            console.log(`[COMMANDS]`.bgMagenta.bold, `Your Data Already Have In Mongodb: ${item}`.red.bold);
                        }
                    }
                    let stock = await shop
                        .find({ code: code })
                        .then((res) => {
                            return res;
                        })
                        .catch(console.error);

                    let embed = new EmbedBuilder()
                        .setTitle(`${CROWN} RESTOCK NOTIFICATION ${CROWN}`)
                        .setDescription(`*${ARROW} Product Name: **${getCode.name}**\n${ARROW} Product Code: **${code}**\n${ARROW} New Stock: **${stock.length}**\n\n${Warning} HAS BEEN RESTOCKED WITH **${items.length}** NEW STOCK! ${Warning}*`)
                        .setImage(imageUrl)
                        .setColor(COLOR)
                        .setTimestamp()
                        .setFooter({
                            text: `Auto Store by Tama Store`,
                            iconURL: message.author.displayAvatarURL({ dynamic: true }),
                        });
                    await channel.send({ embeds: [embed] }).catch((err) => console.error(err));
                });
            } catch (error) {
                console.error("erorr", error);
            }
        } else if (message.content.startsWith('!autostock')) {
            if (!Admin.includes(message.author.id) && message.author.id !== Owner) return message.reply({ content: `***You do not allowed to use this commands! ${Salah}***` }).catch((err) => console.error(err));
            let args = message.content.slice(1).trim().split(/ +/);
            if (args.length < 3 || args.length > 3) return message.reply('Usage: !autostock <code> <locating file>').catch((err) => console.error(err));
            let code = args[1];
            if (!code) return message.reply(`***Silakan berikan path file untuk dihentikan Auto Stocknya. Contoh: !autostock <code> <locating file> ${Salah}***`);
            let filePath = args[2];
            if (!filePath) return message.reply(`***Silakan berikan path file untuk dihentikan Auto Stocknya. Contoh: !autostock <code> D:\\FOLDER\\HAHO.txt ${Salah}***`);

            let channelstock = await ctesti
                .findOne({})
                .then((d) => {
                    return d.ChannelAutoStock;
                })
                .catch((e) => console.error(e));

            let getCode = await list
                .findOne({ code: code })
                .then((d) => {
                    return d;
                })
                .catch(console.error);

            try {
                if (!channelstock) return message.reply({ content: `***Auto Channel Logs Doesn't Set Please Using Commands /setchannel for setting!***` }).catch((err) => console.error(err));
                if (!getCode) return message.reply({ content: `*Product With That Code Doesn't Exist ${Salah}*` }).catch((err) => console.error(err));
                if (!fs.existsSync(filePath)) return message.reply(`***File Tidak Di Temukan ${Salah}***`).catch((err) => console.error(err));
                if (watcher[filePath]) return message.reply(`***Auto Stock Telah Berjalan... ${Benar}***`).catch((err) => console.error(err));
                message.reply(`***Memulai Auto Stock... ${Benar}***`).catch((err) => console.error(err));
                watcher[filePath] = fs.watch(filePath, (eventType) => {
                    if (eventType === 'change') {
                        console.log(`[AUTOSTOCK]`.bgMagenta.bold, `FILE TELAH DI UBAH!`.green.bold);
                        fs.readFile(filePath, 'utf8', async (err, data) => {
                            if (err) return console.log(`[AUTOSTOCK]`.bgMagenta.bold, `Terjadi kesalahan saat membaca file: ${err}`.red.bold);
                            if (data.trim() === '') return console.log(`[AUTOSTOCK]`.bgMagenta.bold, `File Kosong Tidak Ada Data Yang Di Ambil`.red.bold);
                            let channel = client.channels.cache.get(AutoStockChannel);
                            let channels = client.channels.cache.get(channelstock);
                            if (channel) {
                                let items = data.split(/[\n\r\s]+/);
                                if (items.length == 0) return channel.send({ content: `*No Item In This File! ${Salah}*` }).catch((err) => console.error(err));
                                for (let item of items) {
                                    let getdata = await shop
                                        .findOne({ data: item })
                                        .then((res) => {
                                            return res;
                                        })
                                        .catch(console.error);

                                    if (!getdata) {
                                        await new shop({
                                            code: code,
                                            data: item,
                                        })
                                            .save()
                                            .then(async (d) => {
                                                console.log(`[AUTOSTOCK]`.bgMagenta.bold, `Adding Your Data: ${item}`.green.bold);
                                                await channel.send({ content: `*Write File Succesffully and Added Into the MongoDB: **${item}** ${Benar}*` }).catch((err) => console.error(err));
                                            })
                                            .catch(console.error);
                                    } else {
                                        await channel.send({ content: `*This Item Already Has Exis't In MongoDB: **${item}** ${Salah}*` }).catch((err) => console.error(err));
                                        console.log(`[AUTOSTOCK]`.bgMagenta.bold, `Your Data Already Have In Mongodb: ${item}`.red.bold);
                                    }
                                }
                                let stock = await shop
                                    .find({ code: code })
                                    .then((res) => {
                                        return res;
                                    })
                                    .catch(console.error);

                                let embed = new EmbedBuilder()
                                    .setTitle(`${CROWN} RESTOCK NOTIFICATION ${CROWN}`)
                                    .setDescription(`*${ARROW} Product Name: **${getCode.name}**\n${ARROW} Product Code: **${code}**\n${ARROW} New Stock: **${stock.length}**\n\n${Warning} HAS BEEN RESTOCKED WITH **${items.length}** NEW STOCK! ${Warning}*`)
                                    .setImage(imageUrl)
                                    .setColor(COLOR)
                                    .setTimestamp()
                                    .setFooter({
                                        text: `Auto Store by Tama Store`,
                                        iconURL: message.author.displayAvatarURL({ dynamic: true }),
                                    });
                                await channels.send({ embeds: [embed] }).catch((err) => console.error(err));
                            } else {
                                console.log(`[AUTOSTOCK]`.bgMagenta.bold, `ChannelID Tidak DI Temukan Please Correct This!!`.red.bold);
                            }
                            fs.writeFile(filePath, '', (err) => {
                                if (err) {
                                    console.log(`[AUTOSTOCK]`.bgMagenta.bold, `Terjadi kesalahan saat mengosongkan file: ${err}`.red.bold);
                                } else {
                                    console.log(`[AUTOSTOCK]`.bgMagenta.bold, `Isi File Berhasil Di Kosongkan!`.green.bold);
                                }
                            });
                        });
                    }
                });
            } catch (error) {
                console.error("erorr", error);
            }
        } else if (message.content.startsWith('!removeautostock')) {
            if (!Admin.includes(message.author.id) && message.author.id !== Owner) return message.reply({ content: `***You do not allowed to use this commands! ${Salah}***` }).catch((err) => console.error(err));
            let args = message.content.split(' ');
            let filePath = args[1];
            if (!filePath) return message.reply(`***Silakan berikan path file untuk dihentikan Auto Stocknya. Contoh: !removeautostock D:\\FOLDER\\HAHO.txt ${Salah}***`);
            if (!watcher[filePath]) return message.reply(`*File ini tidak sedang dipantau: **${filePath}** ${Salah}*`);

            watcher[filePath].close();
            delete watcher[filePath];
            message.reply(`*Auto Stock Telah Di Hentikan: **${filePath}** ${Benar}*`).catch((err) => console.error(err));
            console.log(`[AUTOSTOCK]`.bgMagenta.bold, `Auto Stock Di Hentikan: ${filePath}`.green.bold);
        } else if (message.content.startsWith('!listautostock')) {
            if (!Admin.includes(message.author.id) && message.author.id !== Owner) return message.reply({ content: `***You do not allowed to use this commands! ${Salah}***` }).catch((err) => console.error(err));
            let watchedFiles = Object.keys(watcher);
            if (watchedFiles.length === 0) {
                message.reply(`***Tidak ada file yang sedang dipantau. ${Salah}***`);
            } else {
                message.reply(`*File yang sedang dipantau:\n**${watchedFiles.join('\n')}***`);
            }
        }
    }
})