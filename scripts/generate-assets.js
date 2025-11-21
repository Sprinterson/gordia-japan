const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '../assets/images');

// Ensure directory exists
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Color scheme for Gordia Japan
const primaryColor = '#4A90E2'; // Blue
const backgroundColor = '#FFFFFF'; // White
const textColor = '#1A1A1A'; // Dark gray

async function createImage(width, height, filename, text = '') {
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="${primaryColor}"/>
      ${text ? `<text x="50%" y="50%" font-family="Arial, sans-serif" font-size="${Math.min(width, height) * 0.3}" font-weight="bold" fill="${backgroundColor}" text-anchor="middle" dominant-baseline="middle">${text}</text>` : ''}
    </svg>
  `;
  
  await sharp(Buffer.from(svg))
    .png()
    .toFile(path.join(assetsDir, filename));
  
  console.log(`✓ Created ${filename} (${width}x${height})`);
}

async function generateAssets() {
  console.log('Generating placeholder assets...\n');
  
  // App icon (1024x1024)
  await createImage(1024, 1024, 'icon.png', 'G');
  
  // Splash screen (1242x2436 for iPhone)
  await createImage(1242, 2436, 'splash.png', '');
  
  // Android adaptive icon (1024x1024)
  await createImage(1024, 1024, 'adaptive-icon.png', 'G');
  
  // Favicon (48x48)
  await createImage(48, 48, 'favicon.png', 'G');
  
  console.log('\n✓ All assets generated successfully!');
}

generateAssets().catch(console.error);


