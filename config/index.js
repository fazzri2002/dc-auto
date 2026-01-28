const fs = require('fs');
const path = require('path');

let raw = {};
try {
  raw = require('./config.json');
} catch (e) {
  raw = {};
}

const env = process.env;

const config = Object.assign({}, raw, {
  TOKEN: env.TOKEN || raw.TOKEN,
  MongoURL: env.MongoURL || env.MONGOURL || raw.MongoURL,
  CLIENTID: env.CLIENTID || env.CLIENT_ID || raw.CLIENTID,
  Owner: env.Owner || env.OWNER || raw.Owner,
  Admin: (() => {
    if (env.Admin) return env.Admin.split(',').map(s => s.trim()).filter(Boolean);
    if (env.ADMIN) return env.ADMIN.split(',').map(s => s.trim()).filter(Boolean);
    return raw.Admin || [];
  })(),
});

module.exports = config;
