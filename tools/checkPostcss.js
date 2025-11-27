const path = require('path');
const fs = require('fs');
const cfgPath = path.resolve(__dirname, '..', 'postcss.config.js');
console.log('Reading', cfgPath);
const cfg = require(cfgPath);
console.log('Exported config:', JSON.stringify(cfg, null, 2));

const resolved = [];
if (Array.isArray(cfg.plugins)) {
  for (const p of cfg.plugins) {
    try {
      if (typeof p === 'function') {
        resolved.push({type: 'fn', name: p.postcssPlugin || p.name || 'anonymous'});
      } else {
        resolved.push({type: typeof p, value: p});
      }
    } catch (e) {
      resolved.push({error: String(e)});
    }
  }
} else if (cfg.plugins && typeof cfg.plugins === 'object') {
  for (const key of Object.keys(cfg.plugins)) {
    try {
      const mod = require(key);
      resolved.push({key, pluginName: mod.postcssPlugin || mod.name || 'unknown'});
    } catch (e) {
      resolved.push({key, error: String(e)});
    }
  }
}
console.log('Resolved plugins:', JSON.stringify(resolved, null, 2));
