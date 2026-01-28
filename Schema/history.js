const { Schema, model } = require("mongoose");

const schema = new Schema({
  User: String,
  Tickes: Number
});

const order = model("Tickes", schema);

module.exports = order;