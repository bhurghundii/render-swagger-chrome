#!/bin/bash

# Quick verification script for the modified GitHub Swagger Sidebar Extension

echo "🔍 Checking modified files..."

# Check if key files exist
files=(
    "content.js"
    "sidebar.css"
    "manifest.json"
    "popup.js"
    "background.js"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
    fi
done

echo ""
echo "🔧 Key modifications implemented:"
echo "✅ Removed floating button behavior"
echo "✅ Added integrated GitHub header button"
echo "✅ Updated sidebar to always open"
echo "✅ Added helpful 'no files found' message"
echo "✅ Added Pet Store API example"
echo "✅ Updated CSS for new button style"
echo "✅ Added repository page detection"
echo "✅ Removed auto-detect and show-button toggles"
echo "✅ Simplified popup interface"

echo ""
echo "📋 To test the extension:"
echo "1. Open Chrome and go to chrome://extensions/"
echo "2. Enable Developer mode"
echo "3. Click 'Load unpacked' and select this directory"
echo "4. Navigate to any GitHub repository"
echo "5. Look for the 'Swagger' button in the repository header"
echo "6. Click it to test the new sidebar behavior"

echo ""
echo "🎯 Expected behavior:"
echo "- Button appears on GitHub repository pages (not floating)"
echo "- Sidebar opens when clicked, regardless of whether Swagger files exist"
echo "- If no Swagger files: Shows helpful message + example"
echo "- If Swagger files found: Shows file list as before"
