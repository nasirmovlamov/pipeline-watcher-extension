#!/usr/bin/env node

/**
 * Creates placeholder PNG icon files for the Chrome extension
 * These are simple colored squares that can be replaced with proper icons later
 */

const fs = require('fs');
const path = require('path');

// Base64 encoded 16x16 green icon (simple square)
const icon16Base64 = 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAABNSURBVDiN7dOxDQAgDAPBT8rKrMz+I1GkFDRp/CraKzoAYGaGqrqzdzjJ3TiZ+QJYNYgWQbQI/xLMzBdwTVKSfbEP4J6k/u97APAHfjrXDvf1/98VAAAAAElFTkSuQmCC';

// Base64 encoded 48x48 green icon
const icon48Base64 = 'iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAASAAAAEgARslrPgAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAADzSURBVGiB7dk9CsJAFIThb8XSztJLWHoJS+/hDTyClZ2lF7DzGpaewNLSQmysJJYgGEwwm2Tn+4PwmHmBXTIAAAAAAAAAAAAAAMBfqGUb1LHtyYJW9kE9u+4EHdkJdexaEHRlK9Szq0HQl71Qz24EQV/2Qj27EQR92Qv17EYQ9GUv1LMbQdCXvVDPbgRBX/ZCPbsRBH3ZC/XsRhD0ZS/UsxtB0Je9UM9uBEFf9kI9uxEEfdkL9exGEPRlL9SzG0HQl71Qz24EQV/2Qj27EQR92Qv17EYQ9GUv1LMbQdCXvVDPbv9n5gYAAAAAAACAQ/YCp9oJIkFJiXYAAAAASUVORK5CYII=';

// Base64 encoded 128x128 green icon
const icon128Base64 = 'iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAJ9SURBVHic7doxTisxEIDhcZpU3IqWe6TgCKnSREJpkKgpuAAdF6DgALQcgZSWe+TWdKSgSZNXpdkNEQp5sR17PP/3SasNCf/jGXttAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACO1nXdIISwa60dhmG4DiFc5fxs0/Lm7zAMf8cxvsYY70MIz621+7LX6ssT/hpjfGitXZe9VkeeE/7PeZ1/f68QwlPOa/Xj+oS/zXmtfrwm/HPOa/XjLeGfc16rH+8J/5zzWv34SPjnnNfqh+QjeS0jPzkk/HMZ+ckhweeSM0UCSf/R/M4Iv5VcbxSSSPqP5ndF+O3k+kYhiaT/aH5XhN9Jrm8UEkj6j+Z3RfgtSb/NiEZJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80rxvCb0n6PcY0kPQfzeuG8FuSfo8xDST9R/O6IfyWpN9jTANJ/9G8bgi/Jen3GNNA0n80AwAAAAAAAAAAAAAAAID/9wlaxSE0KYZSGQAAAABJRU5ErkJggg==';

const iconsDir = __dirname;

// Write icon files
fs.writeFileSync(path.join(iconsDir, 'icon16.png'), Buffer.from(icon16Base64, 'base64'));
fs.writeFileSync(path.join(iconsDir, 'icon48.png'), Buffer.from(icon48Base64, 'base64'));
fs.writeFileSync(path.join(iconsDir, 'icon128.png'), Buffer.from(icon128Base64, 'base64'));

console.log('✓ Placeholder icons created successfully!');
console.log('  - icon16.png');
console.log('  - icon48.png');
console.log('  - icon128.png');
console.log('\nTo create custom icons, open icons/generate-icons.html in your browser.');

