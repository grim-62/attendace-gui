const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');
 
const config = getDefaultConfig(__dirname)
 
module.exports = withNativeWind(config, { input: './global.css' })

// Ensure Metro prefers `react-native` and `module` entry points so packages
// like `lucide-react-native` resolve to their React Native build instead of
// causing "Unable to resolve" errors.
// config.resolver = {
//   ...config.resolver,
//   resolverMainFields: ['react-native', 'module', 'main'],
// };