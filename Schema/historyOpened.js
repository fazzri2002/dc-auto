const { Schema, model } = require("mongoose");

const schema = new Schema({
  Tickesa: Number,
  category: Number
});

const order = model("Tickesa", schema);

module.exports = order;