# GitHub Swagger Sidebar

A Chrome Extension that automatically detects and renders Swagger/OpenAPI documentation files in a sidebar when viewing GitHub repositories.

## Features

- 🔍 **Auto-detection**: Automatically finds Swagger/OpenAPI files in GitHub repositories
- 📱 **Sidebar Interface**: Clean, responsive sidebar for viewing documentation
- 📄 **Multiple Formats**: Supports JSON and YAML Swagger/OpenAPI files
- ⚡ **Real-time Rendering**: Displays API endpoints, methods, and descriptions
- 🎛️ **Integrated UI**: Button seamlessly integrates with GitHub's interface
- 🔄 **Dynamic Updates**: Works with GitHub's SPA navigation
- 💡 **Helpful Guidance**: Shows helpful messages when no Swagger files are found

## Supported File Patterns

The extension automatically detects files matching these patterns:
- `swagger.json`, `swagger.yaml`, `swagger.yml`
- `openapi.json`, `openapi.yaml`, `openapi.yml`
- `api-docs.json`, `api-docs.yaml`, `api-docs.yml`
- Files in `/swagger/` or `/openapi/` directories

## Installation

### From Chrome Web Store
*Coming soon*

### Manual Installation (Development)
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension directory
5. The extension icon should appear in your Chrome toolbar

## Usage

1. **Navigate to a GitHub repository** 
2. **Look for the "Swagger" button** in the repository header (next to other repository actions)
3. **Click the button** to open the sidebar
4. **If Swagger files are found**: Select a file from the list to view its documentation
5. **If no Swagger files are found**: The sidebar will display a helpful message explaining what types of files to look for, plus an example you can try
6. **Use the extension popup** (click the extension icon) to:
   - Toggle the sidebar
   - Refresh file detection
   - Adjust settings

## Screenshots

*Screenshots coming soon*

## Development

### Project Structure
```
swagger-extension/
├── manifest.json          # Extension manifest (v3)
├── content.js             # Content script for GitHub pages
├── background.js          # Service worker
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
├── sidebar.css           # Sidebar and UI styles
├── icons/                # Extension icons
└── README.md            # This file
```

### Building
No build process required - this is a vanilla JavaScript extension.

### Testing
1. Load the extension in development mode
2. Navigate to a GitHub repository with Swagger files
3. Test the detection and sidebar functionality

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Browser Compatibility

- ✅ Chrome (Manifest V3)
- ✅ Edge (Chromium-based)
- ❌ Firefox (would require Manifest V2 version)
- ❌ Safari (would require different approach)

## Permissions

The extension requires these permissions:
- `activeTab`: To interact with the current GitHub tab
- `storage`: To save user preferences
- `https://github.com/*`: To run on GitHub pages
- `https://raw.githubusercontent.com/*`: To fetch raw Swagger files

## Privacy

This extension:
- ✅ Only runs on GitHub domains
- ✅ Stores preferences locally
- ✅ Fetches files directly from GitHub
- ❌ Does not send data to external servers
- ❌ Does not track user behavior

## Known Limitations

- Only works on public GitHub repositories (or ones you have access to)
- Large Swagger files may take time to load
- Complex Swagger specifications show simplified view
- Requires internet connection to fetch raw files

## Roadmap

- [ ] Enhanced Swagger UI integration
- [ ] Support for private repositories with authentication
- [ ] Export functionality
- [ ] Dark mode support
- [ ] More file format support
- [ ] Firefox compatibility

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

For issues, feature requests, or questions:
- Open an issue on GitHub
- Check existing issues first
- Provide detailed reproduction steps

## Changelog

### v1.0.0
- Initial release
- Basic Swagger file detection
- Sidebar rendering
- Popup interface
- Settings management
