// Lets the app import the sign-in and profile logic the web already uses, from ../src.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '../src')];
module.exports = config;
