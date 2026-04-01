import fs from 'fs';
import path from 'path';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./src');
let changedFiles = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  // 1. Unify double classes
  content = content.replace(/glass-card-light dark:glass-card/g, 'glass-card');
  
  // 2. Replace hardcoded light backgrounds
  content = content.replace(/\bbg-white\b/g, 'bg-[rgb(var(--card))]');
  content = content.replace(/\bbg-gray-50\b/g, 'bg-[rgb(var(--background))]');
  content = content.replace(/\bbg-slate-50\b/g, 'bg-[rgb(var(--background))]');
  content = content.replace(/\bbg-slate-100\b/g, 'bg-[rgb(var(--muted))]');
  content = content.replace(/\bbg-slate-200\b/g, 'bg-[rgb(var(--border))]');

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    changedFiles++;
    console.log('Fixed:', file);
  }
});

console.log(`Replaced classes in ${changedFiles} files.`);
