<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# GitHub Swagger Sidebar Chrome Extension

This is a Chrome Extension project that renders Swagger/OpenAPI documentation in a sidebar when viewing GitHub repositories.

## Project Context

- **Extension Type**: Chrome Extension (Manifest V3)
- **Target Platform**: GitHub.com
- **Primary Language**: JavaScript (ES6+)
- **Styling**: CSS3 with modern browser support
- **Architecture**: Content script + Background service worker + Popup

## Code Style Guidelines

- Use modern JavaScript (ES6+) features
- Follow Chrome Extension best practices for Manifest V3
- Maintain clean, readable code with proper error handling
- Use semantic CSS class names with kebab-case
- Implement responsive design principles
- Ensure accessibility compliance

## Key Components

1. **Content Script** (`content.js`): Runs on GitHub pages, detects Swagger files, injects sidebar
2. **Background Service Worker** (`background.js`): Handles extension lifecycle and messaging
3. **Popup Interface** (`popup.html/js`): Extension popup for settings and controls
4. **Sidebar Styles** (`sidebar.css`): All styling for the injected sidebar and UI elements

## Technical Requirements

- Must work with GitHub's SPA navigation
- Should handle both JSON and YAML Swagger/OpenAPI files
- Needs to respect GitHub's existing UI/UX patterns
- Should be performant with large repositories
- Must handle network errors gracefully

## File Detection Patterns

The extension should detect these Swagger/OpenAPI file patterns:
- `swagger.{json,yaml,yml}`
- `openapi.{json,yaml,yml}`
- `api-docs.{json,yaml,yml}`
- Files in `/swagger/` or `/openapi/` directories

## Browser Compatibility

- Primary: Chrome (latest)
- Secondary: Edge Chromium
- Manifest V3 only (no Firefox support needed)

## Security Considerations

- Only request necessary permissions
- Validate all external content
- Use CSP-safe practices
- No eval() or inline scripts
