let { Schema, model } = require("mongoose");

let schema = new Schema({
    saweria: String,
    Trakteer: String,
    BagiBagi: String,
}, {
    timestamps: true
});

let depo = model("depo", schema);

module.exports = depo;