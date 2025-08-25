# GitHub Swagger Sidebar — Support Documentation

This document provides support, troubleshooting, and usage tips for the GitHub Swagger Sidebar extension.

## Table of Contents
- [Overview](#overview)
- [How It Works](#how-it-works)
- [FAQ](#faq)
- [Troubleshooting](#troubleshooting)
- [Contact](#contact)

## Overview

**GitHub Swagger Sidebar** is a browser extension that automatically detects and renders Swagger/OpenAPI documentation files in a sidebar when you visit a GitHub repository. It eliminates the need to copy and paste API specs into online editors, streamlining API exploration and documentation.

## How It Works

1. **Detection:** When you visit a GitHub repository, the extension scans the file tree for Swagger/OpenAPI files (e.g., `swagger.yaml`, `openapi.json`, `api-docs.yaml`, and many more common patterns).
2. **Sidebar:** If any are found, a sidebar appears, listing all detected API spec files. You can open the sidebar manually using the extension popup as well.
3. **Rendering:** Click a file in the sidebar to view its documentation, endpoints, and data models, all rendered directly on GitHub. If no files are found, you can try a built-in example spec.
4. **Formats Supported:** Both JSON and YAML formats are supported. The extension uses a local YAML parser for maximum compatibility.

## FAQ

**Q: What file types and names are supported?**
A: The extension looks for files named like `swagger.json`, `swagger.yaml`, `openapi.json`, `api-docs.yaml`, `spec.yaml`, and many other common API spec patterns. It also checks for these files in subdirectories like `/docs/`, `/swagger/`, `/openapi/`, etc.

**Q: Does it work with private repositories?**
A: The extension works on any repository you can view in your browser, including private repos (as long as you have access).

**Q: What if my spec is not detected?**
A: Make sure your file is named with a common Swagger/OpenAPI pattern (see above). If it’s in a non-standard location or has a unique name, try renaming it or moving it to a more common directory.

**Q: Can I use this with AsyncAPI or other API specs?**
A: The extension is designed for Swagger/OpenAPI, but may display basic info for similar specs (like AsyncAPI) if they follow a similar structure.

**Q: Is my API spec sent to any server?**
A: No. All parsing and rendering is done locally in your browser. The extension fetches raw files directly from GitHub.

**Q: How do I open or close the sidebar?**
A: Use the extension popup and click "Toggle Sidebar". You can also close the sidebar using the “×” button in the sidebar header.

## Troubleshooting

**Sidebar does not appear or no files are detected:**
- Make sure you are on a GitHub repository root or file tree page.
- Ensure your API spec file matches a common name or pattern (see FAQ).
- Try refreshing the page or toggling the sidebar from the extension popup.
- If you are on a file page, the sidebar may not appear unless the file is a recognized spec.

**Spec fails to load or shows an error:**
- The file may not be valid JSON or YAML, or may not be a valid OpenAPI/Swagger spec.
- Check the browser console for error details.
- Try opening the file directly in your browser to verify its contents.

**The extension does not work at all:**
- Make sure it is enabled in your browser’s extension settings.
- Check for browser updates or extension updates.
- Try reinstalling the extension.

## Contact

For further support, open an issue on the [GitHub repository](https://github.com/bhurghundii/GitHub-Swagger-Sidebar) or contact the maintainer via GitHub.
