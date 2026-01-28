let { PermissionsBitField, EmbedBuilder } = require('discord.js');
let client = require('../../index');
let list = require("../../Schema/list.js");
let { Owner, Admin } = require("../../config/config.json");
let { Salah } = require("../../config/configEmoji.json");
let cooldown = new Map();

module.exports = {
    name: "interactionCreate"
};

client.on("interactionCreate", async (interaction) => {
    // AUTOCOMPLETE HANDLER
    if (interaction.isAutocomplete()) {
        let { commandName, options } = interaction;
        let name = ["addstock", "changecode", "changedescription", "changeminimum", "changename", "changeprice", "changerole", "changetype", "checkstock", "removediscount", "removeproduct", "removestock", "setdiscount", "send"];
        if (name.includes(commandName)) {
            let focusedValue = options.getFocused();
            let codes = await list.find({}).limit(25).exec();
            let filtered = codes
                .filter(c => c.name.toLowerCase().includes(focusedValue.toLowerCase()))
                .slice(0, 25);

            await interaction.respond(
                filtered.map(c => ({ name: c.name, value: c.code }))
            ).catch(console.error);
        }
        return;
    }

    // COMMAND HANDLER
    if (!interaction.isChatInputCommand()) return;
    let command = client.slash.get(interaction.commandName);
    if (!command) return;
    try {
        console.log(`[SYSTEM]`.bgRed.bold, `${interaction.user.username}`.bgYellow.bold, `Using Commands /${command.name}`.bgCyan.bold);
        let lcd = cooldown.get(interaction.user.id);
        if (lcd && Date.now() < lcd) {
            let rt = Math.ceil((lcd - Date.now()) / 1000);
            return interaction.reply({
                embeds: [{ description: `*Commands can be used again in **${rt} Seconds ${Salah}***` }],
                ephemeral: true
            }).catch((err) => console.error(err));
        }

        cooldown.set(interaction.user.id, Date.now() + 10000)
        if (!interaction.guild) return interaction.reply({
            embeds: [{ description: `*Only can use in the server! ${Salah}*` }],
            ephemeral: true
        }).catch(console.error);


        if (command.accessableby === "admin") {
            if (!Admin.includes(interaction.user.id) && interaction.user.id !== Owner) return interaction.reply({
                embeds: [{ description: `*You are not allowed to use this command! ${Salah}*` }],
                ephemeral: true
            }).catch(console.error);
        }

        await command.run(client, interaction, interaction.options);
    } catch (err) {
        console.log(err.stack);
    }
});
