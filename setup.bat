@echo off
echo ========================================
echo Website RAG Chat Extension Setup
echo ========================================
echo.
echo This script will help you set up the extension.
echo.

echo Step 1: Update the backend URL
echo Please edit config.js and update the BACKEND_URL variable
echo with your actual RAG backend URL.
echo.
pause

echo Step 2: Create extension icons
echo Please replace the placeholder icon files in the icons/ folder
echo with actual PNG images (16x16, 48x48, and 128x128 pixels).
echo.
pause

echo Step 3: Install the extension in Chrome
echo 1. Open Chrome and go to chrome://extensions/
echo 2. Enable "Developer mode" in the top right
echo 3. Click "Load unpacked" and select this folder
echo 4. The extension should now appear in your extensions list
echo.
pause

echo Step 4: Test the extension
echo 1. Open test.html in your browser
echo 2. Click the extension icon in your toolbar
echo 3. Try asking a question about the page
echo.
pause

echo Setup complete! 
echo If you encounter any issues, check the README.md file
echo for troubleshooting steps.
echo.
pause
