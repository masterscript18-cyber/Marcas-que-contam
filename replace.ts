import fs from 'fs';
import path from 'path';

function replaceInFile(filePath: string) {
  let content = fs.readFileSync(filePath, 'utf-8');
  // Colors replacement
  content = content.replace(/#5A5A40/g, '#7E3BED'); // Main Accent to purple
  content = content.replace(/#F5F2ED/g, '#F9F9FB'); // Background to white-blueish
  content = content.replace(/#1A1A1A/g, '#1E2938'); // Dark to grey-blue
  content = content.replace(/#F9F9F7/g, '#FFFFFF'); // secondary inputs backg to pure white
  content = content.replace(/#EBE7E0/g, '#F3F4F6'); // 3rd bg to gray-100
  content = content.replace(/#8A8A60/g, '#AB14FC'); // Gradient second color
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`Updated ${filePath}`);
}

function processDirectory(dirPath: string) {
  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      replaceInFile(fullPath);
    }
  }
}

// Ensure index.css uses the new brand colors
processDirectory('./src');
