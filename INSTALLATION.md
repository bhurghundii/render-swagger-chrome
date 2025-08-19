# Installation Guide

## Loading the Extension in Chrome

1. **Open Chrome Extensions Page**
   - Go to `chrome://extensions/` in your Chrome browser
   - Or click the three dots menu → More tools → Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to and select the `swagger-extension` folder
   - The extension should now appear in your extensions list

4. **Verify Installation**
   - Look for the extension icon in the Chrome toolbar
   - Visit a GitHub repository with Swagger files to test

## Testing the Extension

### Test Repositories
You can test the extension on these public repositories that contain Swagger files:

- [Swagger Petstore](https://github.com/swagger-api/swagger-petstore)
- [OpenAPI Specification](https://github.com/OAI/OpenAPI-Specification)
- Any repository with `swagger.json` or `openapi.yaml` files

### Expected Behavior
1. Navigate to a GitHub repository
2. Look for a floating "Swagger (X)" button in the top-right
3. Click the button to open the sidebar
4. Select a Swagger file to view its documentation

## Troubleshooting

### Extension Not Working
- Check that you're on a GitHub repository page
- Ensure the repository contains Swagger/OpenAPI files
- Try refreshing the page
- Check the browser console for errors

### Button Not Showing
- Verify auto-detection is enabled in the popup
- Check that the repository has detectable Swagger files
- Try clicking "Refresh Detection" in the popup

### Sidebar Not Loading
- Check your internet connection
- Verify the Swagger files are accessible
- Look for CORS errors in the browser console

## Development Setup

If you want to modify the extension:

1. Make your changes to the source files
2. Go to `chrome://extensions/`
3. Click the reload icon for the extension
4. Test your changes

## Permissions Explained

The extension requires these permissions:
- **activeTab**: To interact with the current GitHub tab
- **storage**: To save your preferences
- **github.com**: To run on GitHub pages
- **raw.githubusercontent.com**: To fetch Swagger files
