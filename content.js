// Content script that runs on GitHub pages
class SwaggerSidebar {
  constructor() {
    this.sidebarVisible = false;
    this.currentSwaggerUrl = null;
    this.init();
  }

  init() {
    this.detectSwaggerFiles();
    this.observePageChanges();
    this.setupMessageListener();
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      switch (request.action) {
        case 'toggleSidebar':
          this.toggleSidebar();
          break;
        case 'refreshDetection':
          this.detectSwaggerFiles();
          break;
        case 'checkSwaggerFiles':
          const files = this.findSwaggerFiles();
          sendResponse({
            hasSwaggerFiles: files.length > 0,
            fileCount: files.length
          });
          break;
      }
    });
  }

  detectSwaggerFiles() {
    // Always show button (non-floating, integrated into GitHub UI)
    this.showSwaggerButton();
  }

  isOnRepositoryPage() {
    // Check if we're on a GitHub repository page
    const path = window.location.pathname;
    const pathParts = path.split('/').filter(part => part.length > 0);
    
    // Should have at least 2 parts: owner/repo
    if (pathParts.length < 2) return false;
    
    // Skip if we're on github.com's main pages (settings, notifications, etc.)
    const skipPages = ['settings', 'notifications', 'marketplace', 'explore', 'sponsors'];
    if (skipPages.includes(pathParts[0])) return false;
    
    return true;
  }

  findSwaggerFiles() {
    const swaggerFiles = [];
    
    // Common swagger file patterns - expanded list
    const swaggerPatterns = [
      // Basic patterns
      /swagger\.(json|yaml|yml)$/i,
      /openapi\.(json|yaml|yml)$/i,
      /api-docs\.(json|yaml|yml)$/i,
      
      // Version-specific patterns
      /swagger[_-]?v?[0-9]*\.(json|yaml|yml)$/i,
      /openapi[_-]?v?[0-9]*\.(json|yaml|yml)$/i,
      /api[_-]?docs[_-]?v?[0-9]*\.(json|yaml|yml)$/i,
      
      // API specification patterns
      /api[_-]?spec\.(json|yaml|yml)$/i,
      /api[_-]?specification\.(json|yaml|yml)$/i,
      /spec\.(json|yaml|yml)$/i,
      /specification\.(json|yaml|yml)$/i,
      
      // Documentation patterns
      /docs\.(json|yaml|yml)$/i,
      /documentation\.(json|yaml|yml)$/i,
      /apidoc\.(json|yaml|yml)$/i,
      
      // Service/API name patterns
      /.*api.*\.(json|yaml|yml)$/i,
      /.*service.*\.(json|yaml|yml)$/i,
      
      // Directory patterns
      /(^|\/)swagger\//i,
      /(^|\/)openapi\//i,
      /(^|\/)api-docs?\//i,
      /(^|\/)docs?\//i,
      /(^|\/)spec(ification)?\//i,
      /(^|\/)api\//i,
      
      // Common variations
      /rest[_-]?api\.(json|yaml|yml)$/i,
      /web[_-]?api\.(json|yaml|yml)$/i,
      /public[_-]?api\.(json|yaml|yml)$/i,
      /external[_-]?api\.(json|yaml|yml)$/i,
      /internal[_-]?api\.(json|yaml|yml)$/i,
      
      // Platform-specific patterns
      /postman[_-]?collection\.(json)$/i,
      /insomnia[_-]?export\.(json|yaml|yml)$/i,
      
      // Common filenames
      /^api$/i,
      /^swagger$/i,
      /^openapi$/i,
      /^schema\.(json|yaml|yml)$/i,
      /^definitions\.(json|yaml|yml)$/i
    ];

    // Multiple selectors for GitHub's various layouts
    const fileSelectors = [
      'a[title]',
      '.js-navigation-item a',
      '.Link--primary',
      '[data-testid="file-name"] a',
      '.js-navigation-item .Link',
      '.react-directory-filename-column a',
      '.Box-row a[href*="/blob/"]',
      'a[href*="/blob/"]'
    ];

    // Find files in the file tree using multiple selectors
    console.log('Searching for files with selectors...');
    fileSelectors.forEach(selector => {
      const fileLinks = document.querySelectorAll(selector);
      console.log(`Selector "${selector}" found ${fileLinks.length} links`);
      
      fileLinks.forEach(link => {
        const fileName = link.textContent.trim();
        const href = link.getAttribute('href');
        
        if (href && swaggerPatterns.some(pattern => pattern.test(fileName))) {
          console.log('Found potential swagger file:', fileName, href);
          // Avoid duplicates
          if (!swaggerFiles.some(file => file.url === href)) {
            const rawUrl = this.convertToRawUrl(href);
            console.log('Adding file:', { name: fileName, url: href, rawUrl });
            swaggerFiles.push({
              name: fileName,
              url: href,
              rawUrl: rawUrl
            });
          }
        }
      });
    });

    // Also check current URL if we're viewing a swagger file directly
    const currentPath = window.location.pathname;
    console.log('Checking current path:', currentPath);
    
    if (swaggerPatterns.some(pattern => pattern.test(currentPath))) {
      const fileName = currentPath.split('/').pop();
      const rawUrl = this.convertToRawUrl(currentPath);
      console.log('Current page is a swagger file:', { name: fileName, url: currentPath, rawUrl });
      
      swaggerFiles.push({
        name: fileName,
        url: currentPath,
        rawUrl: rawUrl
      });
    }

    console.log('Found swagger files:', swaggerFiles);

    return swaggerFiles;
  }

  convertToRawUrl(githubUrl) {
    if (!githubUrl) return null;
    
    console.log('Converting URL:', githubUrl);
    
    let rawUrl = githubUrl;
    
    // Handle relative URLs (starting with /)
    if (githubUrl.startsWith('/')) {
      rawUrl = 'https://github.com' + githubUrl;
    }
    
    // Handle different GitHub URL formats
    if (rawUrl.includes('github.com')) {
      // Convert github.com to raw.githubusercontent.com
      rawUrl = rawUrl.replace('github.com', 'raw.githubusercontent.com');
      
      // Remove /blob/ from the path
      if (rawUrl.includes('/blob/')) {
        rawUrl = rawUrl.replace('/blob/', '/');
      }
    } else {
      // If it doesn't contain github.com, it might be a relative path
      // Try to construct the raw URL from current page context
      const pathParts = window.location.pathname.split('/');
      if (pathParts.length >= 3) {
        const owner = pathParts[1];
        const repo = pathParts[2];
        const branch = pathParts[4] || 'main'; // Default to main if no branch specified
        rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${githubUrl}`;
      }
    }
    
    console.log('Converted URL:', githubUrl, '->', rawUrl);
    return rawUrl;
  }

  showSwaggerButton() {
    // Only show button on repository pages
    if (!this.isOnRepositoryPage()) {
      return;
    }

    // Remove existing button
    const existingButton = document.getElementById('swagger-sidebar-btn');
    if (existingButton) {
      existingButton.remove();
    }

    // Find GitHub's header actions area to integrate the button
    const headerActions = document.querySelector('[data-testid="repository-header-actions"]') ||
                         document.querySelector('.js-repository-actions') ||
                         document.querySelector('.pagehead-actions') ||
                         document.querySelector('.file-navigation .d-flex') ||
                         document.querySelector('.Box-header .d-flex');

    if (!headerActions) {
      console.log('Could not find GitHub header actions area, will try again later');
      // Retry after a short delay for SPA navigation
      setTimeout(() => this.showSwaggerButton(), 2000);
      return;
    }

    // Create integrated button
    const button = document.createElement('button');
    button.id = 'swagger-sidebar-btn';
    button.className = 'btn btn-sm';
    button.style.marginLeft = '8px';
    
    button.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 4px;">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      Swagger
    `;
    button.title = 'Open Swagger/OpenAPI Documentation Viewer';
    
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.toggleSidebar();
    });

    // Insert the button into GitHub's header
    headerActions.appendChild(button);
    console.log('Swagger button added to GitHub header');
  }

  toggleSidebar() {
    console.log('Toggle sidebar called, visible:', this.sidebarVisible);
    
    if (this.sidebarVisible) {
      this.hideSidebar();
    } else {
      // Always show sidebar and detect files when opening
      const swaggerFiles = this.findSwaggerFiles();
      this.showSidebar(swaggerFiles);
    }
  }

  showSidebar(swaggerFiles) {
    console.log('Showing sidebar with files:', swaggerFiles);
    
    // Remove existing sidebar
    const existingSidebar = document.getElementById('swagger-sidebar');
    if (existingSidebar) {
      existingSidebar.remove();
    }

    // Create sidebar
    const sidebar = document.createElement('div');
    sidebar.id = 'swagger-sidebar';
    sidebar.className = 'swagger-sidebar';

    const filesHtml = swaggerFiles.length > 0 
      ? swaggerFiles.map((file, index) => `
          <div class="swagger-file-item" data-index="${index}">
            <button class="swagger-file-btn" data-url="${file.rawUrl}">
              📄 ${file.name}
            </button>
          </div>
        `).join('')
      : `
          <div class="swagger-no-files">
            <div class="swagger-no-files-message">
              <h4>🔍 No Swagger/OpenAPI files found</h4>
              <p>Hey! There are no Swagger or OpenAPI specification files in this repository.</p>
              <p>To use this extension, navigate to a repository that contains files like:</p>
              <ul>
                <li><code>swagger.json</code> or <code>swagger.yaml</code></li>
                <li><code>openapi.json</code> or <code>openapi.yaml</code></li>
                <li><code>api-docs.json</code> or similar API specification files</li>
              </ul>
              <p><strong>Want to try it out?</strong> Click the example below:</p>
            </div>
            <div class="swagger-file-item">
              <button class="swagger-file-btn swagger-example-btn" data-url="test">
                🧪 Try Example: Pet Store API
              </button>
            </div>
          </div>
        `;

    const sidebarContent = `
      <div class="swagger-sidebar-header">
        <h3>Swagger Documentation</h3>
        <button id="swagger-sidebar-close" class="swagger-close-btn">&times;</button>
      </div>
      <div class="swagger-sidebar-content">
        <div class="swagger-file-list">
          ${swaggerFiles.length > 0 ? '<h4>Available Swagger/OpenAPI Files:</h4>' : ''}
          ${filesHtml}
        </div>
        <div id="swagger-ui-container" class="swagger-ui-container">
          <div class="swagger-placeholder">
            ${swaggerFiles.length > 0 
              ? 'Select a Swagger file above to view its documentation'
              : 'Click the example button above to see how Swagger documentation looks!'}
          </div>
        </div>
      </div>
    `;

    sidebar.innerHTML = sidebarContent;
    document.body.appendChild(sidebar);

    // Add event listeners
    document.getElementById('swagger-sidebar-close').addEventListener('click', () => {
      this.hideSidebar();
    });

    // Add file selection listeners
    sidebar.querySelectorAll('.swagger-file-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const url = e.target.getAttribute('data-url');
        console.log('File button clicked, URL:', url);
        
        if (url && url !== 'null') {
          this.loadSwaggerUI(url);
        } else {
          console.error('Invalid URL for file button:', url);
        }
      });
    });

    this.sidebarVisible = true;

    // Auto-load first file if only one exists
    if (swaggerFiles.length === 1) {
      this.loadSwaggerUI(swaggerFiles[0].rawUrl);
    }
  }

  hideSidebar() {
    const sidebar = document.getElementById('swagger-sidebar');
    if (sidebar) {
      sidebar.remove();
    }
    this.sidebarVisible = false;
  }

  async loadSwaggerUI(url) {
    const container = document.getElementById('swagger-ui-container');
    if (!container) return;

    container.innerHTML = '<div class="swagger-loading">Loading Swagger documentation...</div>';

    try {
      let spec;
      
      if (url === 'test') {
        // Use a simpler test API that we know works
        console.log('Loading test API...');
        
        // Simple test spec that doesn't require external fetch
        spec = {
          "openapi": "3.0.0",
          "info": {
            "title": "Test Pet Store API",
            "description": "A simple test API to verify the extension works",
            "version": "1.0.0"
          },
          "servers": [
            { "url": "https://petstore.swagger.io/v2" }
          ],
          "paths": {
            "/pets": {
              "get": {
                "summary": "List all pets",
                "description": "Returns a list of pets",
                "responses": {
                  "200": {
                    "description": "A list of pets",
                    "content": {
                      "application/json": {
                        "schema": {
                          "type": "array",
                          "items": { "$ref": "#/components/schemas/Pet" }
                        }
                      }
                    }
                  }
                }
              },
              "post": {
                "summary": "Create a pet",
                "description": "Creates a new pet in the store",
                "requestBody": {
                  "content": {
                    "application/json": {
                      "schema": { "$ref": "#/components/schemas/NewPet" }
                    }
                  }
                },
                "responses": {
                  "201": {
                    "description": "Pet created",
                    "content": {
                      "application/json": {
                        "schema": { "$ref": "#/components/schemas/Pet" }
                      }
                    }
                  }
                }
              }
            },
            "/pets/{petId}": {
              "get": {
                "summary": "Get a pet by ID",
                "description": "Returns a single pet",
                "parameters": [
                  {
                    "name": "petId",
                    "in": "path",
                    "required": true,
                    "description": "ID of pet to return",
                    "schema": {
                      "type": "integer",
                      "format": "int64"
                    }
                  }
                ],
                "responses": {
                  "200": {
                    "description": "A pet",
                    "content": {
                      "application/json": {
                        "schema": { "$ref": "#/components/schemas/Pet" }
                      }
                    }
                  },
                  "404": {
                    "description": "Pet not found"
                  }
                }
              },
              "put": {
                "summary": "Update a pet",
                "description": "Updates an existing pet",
                "requestBody": {
                  "content": {
                    "application/json": {
                      "schema": { "$ref": "#/components/schemas/Pet" }
                    }
                  }
                },
                "responses": {
                  "200": {
                    "description": "Pet updated"
                  }
                }
              },
              "delete": {
                "summary": "Delete a pet",
                "description": "Deletes a pet",
                "responses": {
                  "204": {
                    "description": "Pet deleted"
                  }
                }
              }
            }
          },
          "components": {
            "schemas": {
              "Pet": {
                "type": "object",
                "required": ["id", "name"],
                "properties": {
                  "id": {
                    "type": "integer",
                    "format": "int64",
                    "description": "Unique identifier for the pet",
                    "example": 123
                  },
                  "name": {
                    "type": "string",
                    "description": "Name of the pet",
                    "example": "Fluffy"
                  },
                  "category": {
                    "$ref": "#/components/schemas/Category"
                  },
                  "photoUrls": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "URLs of pet photos"
                  },
                  "tags": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/Tag"
                    }
                  },
                  "status": {
                    "type": "string",
                    "enum": ["available", "pending", "sold"],
                    "description": "Pet status in the store"
                  }
                }
              },
              "NewPet": {
                "type": "object",
                "required": ["name"],
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "Name of the pet",
                    "example": "Buddy"
                  },
                  "category": {
                    "$ref": "#/components/schemas/Category"
                  },
                  "photoUrls": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "tags": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/Tag"
                    }
                  }
                }
              },
              "Category": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "integer",
                    "format": "int64",
                    "example": 1
                  },
                  "name": {
                    "type": "string",
                    "description": "Category name",
                    "example": "Dogs"
                  }
                }
              },
              "Tag": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "integer",
                    "format": "int64",
                    "example": 1
                  },
                  "name": {
                    "type": "string",
                    "description": "Tag name",
                    "example": "friendly"
                  }
                }
              },
              "ApiResponse": {
                "type": "object",
                "properties": {
                  "code": {
                    "type": "integer",
                    "format": "int32"
                  },
                  "type": {
                    "type": "string"
                  },
                  "message": {
                    "type": "string"
                  }
                }
              }
            }
          }
        };
        console.log('Test spec loaded successfully');
      } else {
        console.log('Loading Swagger file from:', url);
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const text = await response.text();
        console.log('File content length:', text.length);
        console.log('First 200 chars:', text.substring(0, 200));
        
        try {
          // Try to parse as JSON first
          spec = JSON.parse(text);
          console.log('Successfully parsed as JSON');
        } catch (jsonError) {
          console.log('JSON parsing failed, trying YAML:', jsonError.message);
          // If JSON parsing fails, try YAML
          if (typeof jsyaml !== 'undefined') {
            try {
              spec = jsyaml.load(text);
              console.log('Successfully parsed as YAML');
            } catch (yamlError) {
              console.error('YAML parsing failed:', yamlError);
              throw new Error(`Failed to parse file. JSON error: ${jsonError.message}, YAML error: ${yamlError.message}`);
            }
          } else if (typeof YAML !== 'undefined') {
            try {
              spec = YAML.parse(text);
              console.log('Successfully parsed as YAML (alt parser)');
            } catch (yamlError) {
              throw new Error(`Failed to parse file. JSON error: ${jsonError.message}, YAML error: ${yamlError.message}`);
            }
          } else {
            throw new Error(`Failed to parse JSON and no YAML parser available. JSON error: ${jsonError.message}`);
          }
        }
      }

      // Validate the loaded spec
      if (!this.isValidSwaggerContent(spec)) {
        throw new Error('Invalid Swagger/OpenAPI specification');
      }

      // Validate the spec
      if (!this.isValidSwaggerContent(spec)) {
        throw new Error('File does not appear to be a valid OpenAPI/Swagger specification');
      }

      console.log('Successfully loaded and validated spec:', this.getSpecType(spec));
      this.renderSwaggerUI(spec, container);
    } catch (error) {
      console.error('Error in loadSwaggerUI:', error);
      container.innerHTML = `
        <div class="swagger-error">
          <h4>Error loading Swagger file</h4>
          <p><strong>Error:</strong> ${error.message}</p>
          <p><strong>URL:</strong> ${url}</p>
          ${url !== 'test' ? `<a href="${url}" target="_blank">View raw file</a>` : ''}
          <details>
            <summary>Debug Info</summary>
            <p>Check the browser console for detailed error information.</p>
            <p>Make sure the file is a valid OpenAPI/Swagger specification.</p>
          </details>
        </div>
      `;
    }
  }

  // Validate if content is a valid OpenAPI/Swagger spec
  isValidSwaggerContent(spec) {
    if (!spec || typeof spec !== 'object') return false;
    
    // Check for OpenAPI 3.x
    if (spec.openapi && typeof spec.openapi === 'string') {
      return spec.info && spec.paths;
    }
    
    // Check for Swagger 2.0
    if (spec.swagger && typeof spec.swagger === 'string') {
      return spec.info && (spec.paths || spec.definitions);
    }
    
    // Check for AsyncAPI
    if (spec.asyncapi && typeof spec.asyncapi === 'string') {
      return spec.info && (spec.channels || spec.components);
    }
    
    // Check for basic API structure (loose validation)
    if (spec.info && (spec.paths || spec.definitions || spec.channels)) {
      return true;
    }
    
    return false;
  }

  // Get the spec type for display
  getSpecType(spec) {
    if (spec.openapi) return `OpenAPI ${spec.openapi}`;
    if (spec.swagger) return `Swagger ${spec.swagger}`;
    if (spec.asyncapi) return `AsyncAPI ${spec.asyncapi}`;
    return 'API Specification';
  }

  renderSwaggerUI(spec, container) {
    container.innerHTML = '';
    
    // Create a simplified Swagger UI representation
    const ui = document.createElement('div');
    ui.className = 'swagger-spec-viewer';
    
    const specType = this.getSpecType(spec);
    const pathCount = Object.keys(spec.paths || {}).length;
    const definitionCount = Object.keys(spec.definitions || spec.components?.schemas || {}).length;
    
    const html = `
      <div class="swagger-info">
        <h3>${spec.info?.title || 'API Documentation'}</h3>
        <div class="swagger-badges">
          <span class="swagger-spec-type">${specType}</span>
          ${spec.info?.version ? `<span class="swagger-version">v${spec.info.version}</span>` : ''}
        </div>
        <p>${spec.info?.description || ''}</p>
        <div class="swagger-stats">
          <span class="swagger-stat">📍 ${pathCount} endpoint${pathCount !== 1 ? 's' : ''}</span>
          ${definitionCount > 0 ? `<span class="swagger-stat">📋 ${definitionCount} model${definitionCount !== 1 ? 's' : ''}</span>` : ''}
        </div>
      </div>
      
      <div class="swagger-sections">
        <div class="swagger-section">
          <div class="swagger-section-header">
            <h4>📍 Endpoints</h4>
            <span class="swagger-section-toggle">▼</span>
          </div>
          <div class="swagger-section-content">
            ${pathCount > 0 ? this.renderPaths(spec.paths || {}) : '<p class="swagger-no-paths">No endpoints defined</p>'}
          </div>
        </div>
        
        <div class="swagger-section">
          <div class="swagger-section-header">
            <h4>📋 Data Models</h4>
            <span class="swagger-section-toggle">▼</span>
          </div>
          <div class="swagger-section-content">
            ${this.renderDataObjects(spec)}
          </div>
        </div>
      </div>
    `;
    
    ui.innerHTML = html;
    container.appendChild(ui);
    
    // Add event listeners for collapsible sections
    this.addCollapsibleEventListeners(ui);
  }

  renderPaths(paths) {
    return Object.entries(paths).map(([path, methods]) => {
      const methodsList = Object.entries(methods).map(([method, details]) => {
        const summary = details.summary || details.operationId || method.toUpperCase();
        const description = details.description || '';
        
        return `
          <div class="swagger-method swagger-method-${method}">
            <div class="swagger-method-header">
              <span class="swagger-http-method">${method.toUpperCase()}</span>
              <span class="swagger-path">${path}</span>
            </div>
            <div class="swagger-method-details">
              <div class="swagger-summary">${summary}</div>
              ${description ? `<div class="swagger-description">${description}</div>` : ''}
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="swagger-path-group">
          ${methodsList}
        </div>
      `;
    }).join('');
  }

  renderDataObjects(spec) {
    let schemas = {};
    
    // Extract schemas from different spec versions
    if (spec.components && spec.components.schemas) {
      // OpenAPI 3.x
      schemas = spec.components.schemas;
    } else if (spec.definitions) {
      // Swagger 2.0
      schemas = spec.definitions;
    } else if (spec.components && spec.components.messages) {
      // AsyncAPI
      schemas = spec.components.messages;
    }
    
    if (Object.keys(schemas).length === 0) {
      return '<p class="swagger-no-schemas">No data models defined</p>';
    }
    
    return Object.entries(schemas).map(([name, schema]) => {
      return `
        <div class="swagger-schema">
          <div class="swagger-schema-header">
            <span class="swagger-schema-name">${name}</span>
            <span class="swagger-schema-type">${this.getSchemaType(schema)}</span>
            <span class="swagger-expand-icon">▼</span>
          </div>
          <div class="swagger-schema-content">
            ${schema.description ? `<p class="swagger-schema-description">${schema.description}</p>` : ''}
            ${this.renderSchemaProperties(schema)}
          </div>
        </div>
      `;
    }).join('');
  }
  
  getSchemaType(schema) {
    if (schema.type) {
      return schema.type;
    } else if (schema.allOf) {
      return 'allOf';
    } else if (schema.oneOf) {
      return 'oneOf';
    } else if (schema.anyOf) {
      return 'anyOf';
    } else if (schema.properties) {
      return 'object';
    } else if (schema.items) {
      return 'array';
    }
    return 'mixed';
  }
  
  renderSchemaProperties(schema) {
    if (!schema.properties) {
      // Handle non-object schemas
      if (schema.items) {
        return `<div class="swagger-array-info">Array of: ${this.getSchemaType(schema.items)}</div>`;
      } else if (schema.allOf || schema.oneOf || schema.anyOf) {
        const composition = schema.allOf || schema.oneOf || schema.anyOf;
        const type = schema.allOf ? 'All of' : schema.oneOf ? 'One of' : 'Any of';
        return `<div class="swagger-composition">${type}: ${composition.length} schemas</div>`;
      } else if (schema.enum) {
        return `<div class="swagger-enum">Enum: ${schema.enum.join(', ')}</div>`;
      }
      return '';
    }
    
    const required = schema.required || [];
    
    return `
      <div class="swagger-properties">
        ${Object.entries(schema.properties).map(([propName, propSchema]) => {
          const isRequired = required.includes(propName);
          const propType = this.getSchemaType(propSchema);
          
          return `
            <div class="swagger-property ${isRequired ? 'required' : ''}">
              <div class="swagger-property-header">
                <span class="swagger-property-name">${propName}</span>
                <span class="swagger-property-type">${propType}</span>
                ${isRequired ? '<span class="swagger-required">*</span>' : ''}
              </div>
              ${propSchema.description ? `<div class="swagger-property-description">${propSchema.description}</div>` : ''}
              ${propSchema.example !== undefined ? `<div class="swagger-property-example">Example: <code>${JSON.stringify(propSchema.example)}</code></div>` : ''}
              ${propSchema.enum ? `<div class="swagger-property-enum">Values: ${propSchema.enum.join(', ')}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  addCollapsibleEventListeners(container) {
    // Add event listeners for section headers
    container.querySelectorAll('.swagger-section-header').forEach(header => {
      header.addEventListener('click', (e) => {
        e.preventDefault();
        const section = header.parentElement;
        section.classList.toggle('collapsed');
        
        // Update the toggle icon
        const toggle = header.querySelector('.swagger-section-toggle');
        if (toggle) {
          toggle.textContent = section.classList.contains('collapsed') ? '▶' : '▼';
        }
      });
    });
    
    // Add event listeners for schema headers
    container.querySelectorAll('.swagger-schema-header').forEach(header => {
      header.addEventListener('click', (e) => {
        e.preventDefault();
        const schema = header.parentElement;
        schema.classList.toggle('expanded');
        
        // Update the expand icon
        const icon = header.querySelector('.swagger-expand-icon');
        if (icon) {
          icon.textContent = schema.classList.contains('expanded') ? '▲' : '▼';
        }
      });
    });
  }

  observePageChanges() {
    // Observer for SPA navigation in GitHub
    const observer = new MutationObserver(() => {
      setTimeout(() => {
        this.detectSwaggerFiles();
      }, 1000);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

// Initialize the SwaggerSidebar since js-yaml is loaded locally via manifest
new SwaggerSidebar();
