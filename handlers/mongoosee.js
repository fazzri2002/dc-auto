let mongoose = require("mongoose");
let { MongoURL, TOKEN } = require("../config/config.json");

let connectDB = async (client) => {
    const isMongoString = typeof MongoURL === "string" && (MongoURL.startsWith("mongodb://") || MongoURL.startsWith("mongodb+srv://"));
    if (!isMongoString) {
        console.log("[DATABASE MONGO DB]".yellow, "MongoURL not provided or invalid — skipping DB connect.".yellow);
        if (!TOKEN || TOKEN === 'TOKEN') {
            console.log('[SYSTEM]'.yellow, 'TOKEN not configured — skipping client login.'.yellow);
            return;
        }
        return client.login(TOKEN);
    }

    try {
        const res = await mongoose.connect(MongoURL);
        console.log(`[DATABASE MONGO DB]`.bgCyan.bold, `${res.connection.host}`.green.bold);
        if (!TOKEN || TOKEN === 'TOKEN') {
            console.log('[SYSTEM]'.yellow, 'TOKEN not configured — skipping client login.'.yellow);
            return;
        }
        return client.login(TOKEN);
    } catch (err) {
        console.log(`[SYSTEM ERROR]`.bgRed.bold, `Already Error In MongoDB!\n${err}`.red);
        process.exit(1);
    }
};

module.exports = connectDB;