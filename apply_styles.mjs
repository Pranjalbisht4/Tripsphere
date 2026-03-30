import fs from 'fs';
import path from 'path';

const pagesDir = './src/pages';
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // 1. Change Globe to Compass universally
  content = content.replace(/import\s+\{\s*([^}]*)Globe([^}]*)\}\s+from\s+'lucide-react';/, (match, p1, p2) => {
    return `import { ${p1}Compass${p2}} from 'lucide-react';`;
  });
  content = content.replace(/<Globe\b/g, '<Compass');

  // 2. Add Dark Theme to LandingPage
  if (file === 'LandingPage.tsx') {
    // Backgrounds
    content = content.replace(/bg-\[\#F4F6FA\]/g, 'bg-[#F4F6FA] dark:bg-[#0f172a]');
    content = content.replace(/bg-\[\#E7EBF4\]/g, 'bg-[#E7EBF4] dark:bg-[#1e293b]');
    content = content.replace(/bg-white/g, 'bg-white dark:bg-[#1e293b]');
    
    // Text colors
    content = content.replace(/text-\[\#1A1D2B\]/g, 'text-[#1A1D2B] dark:text-gray-100');
    content = content.replace(/text-\[\#6B7280\]/g, 'text-[#6B7280] dark:text-gray-400');
    content = content.replace(/border-\[\#1A1D2B\]\/10/g, 'border-[#1A1D2B]/10 dark:border-white/10');
    
    // Theme toggle button
    content = content.replace(/\{mobileMenuOpen \? <X className="w-6 h-6" \/> : <Menu className="w-6 h-6" \/>\}/g, '{mobileMenuOpen ? <X className="w-6 h-6 dark:text-white" /> : <Menu className="w-6 h-6 dark:text-white" />}');
  }

  // 3. Add Animation to start trip (SignupPage)
  if (file === 'SignupPage.tsx') {
    if (!content.includes('gsap')) {
      content = content.replace(/^/, "import { useEffect, useRef } from 'react';\nimport { gsap } from 'gsap';\n");
      // Find the component start
      content = content.replace(/export function SignupPage\(\) \{/, `export function SignupPage() {\n  const formRef = useRef<HTMLDivElement>(null);\n  const imgRef = useRef<HTMLDivElement>(null);\n\n  useEffect(() => {\n    const ctx = gsap.context(() => {\n      gsap.from(imgRef.current, { x: -50, opacity: 0, duration: 1, ease: 'power3.out' });\n      gsap.from(formRef.current?.children || [], {\n        y: 30,\n        opacity: 0,\n        duration: 0.8,\n        stagger: 0.1,\n        ease: 'power3.out',\n        delay: 0.2\n      });\n    });\n    return () => ctx.revert();\n  }, []);\n`);
      // Add refs to elements
      content = content.replace(/className="hidden lg:flex lg:w-1\/2 relative"/, 'ref={imgRef} className="hidden lg:flex lg:w-1/2 relative"');
      content = content.replace(/className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-16 bg-\[\#F4F6FA\]"/, 'className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-16 bg-[#F4F6FA] dark:bg-[#0f172a]"');
      content = content.replace(/<div className="max-w-md w-full mx-auto">/, '<div ref={formRef} className="max-w-md w-full mx-auto">');
      
      // Also dark mode for signup page since it was requested
      content = content.replace(/bg-white/g, 'bg-white dark:bg-[#1e293b]');
      content = content.replace(/text-\[\#1A1D2B\]/g, 'text-[#1A1D2B] dark:text-gray-100');
      content = content.replace(/text-\[\#6B7280\]/g, 'text-[#6B7280] dark:text-gray-400');
    }
  }

  // Fix App.tsx background for dark mode too? Let's check App.tsx separately.
  fs.writeFileSync(filePath, content, 'utf-8');
}

// App.tsx dark mode fix
const appPath = path.join('./src', 'App.tsx');
let appContent = fs.readFileSync(appPath, 'utf-8');
appContent = appContent.replace(/<div className="min-h-screen bg-\[\#F4F6FA\]">/, '<div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0f172a]">');
fs.writeFileSync(appPath, appContent, 'utf-8');

console.log('Styles and animations applied!');
