# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [1.0.1] - 2025-01-11

### Fixed
- **Stream Compatibility**: Fixed "stream.pipe is not a function" error by converting Microsoft Graph Client Response streams to Node.js streams using `Readable.fromWeb()`
- **OAuth Error Handling**: Improved OneDrive OAuth callback error reporting with detailed troubleshooting information for `server_error` (Azure AD configuration issues)
- **Stream Error Handling**: Added proper error handling for write streams in `downloadFileToTemp()` function

## [1.0.2] - 2025-10-11

### Added
- Progress telemetry: backend emits per-file `transferred`, `size`, `speed`, `avgSpeed`, and `eta` events during transfers. These are sent via WebSocket `transfer-progress` messages so the frontend can display current speed and ETA.
- Frontend: Global sticky progress bar showing overall progress and current file speed; per-file speed display in TransferPanel.

### Fixed
- Large transfer UX improvements: more reliable progress updates and write-stream resilience when downloading/uploading large files.

## [1.0.0] - 2025-01-11

### Added

#### Core Features
- **Bidirectional file transfers** between OneDrive Personal and Google Drive
- **OAuth 2.0 authentication** with code-to-token exchange and refresh tokens
- **Encrypted storage** (AES-256-GCM + scrypt) for configuration and access tokens
- **TEST_MODE** for development without real API credentials
- **Automatic token refresh** when access tokens expire
- **API token fallback** for demo/testing scenarios

#### File Operations
- **Recursive folder transfers** with full directory structure preservation
- **Target folder picker** with breadcrumb navigation
- **Timestamp in filenames** option for conflict resolution
- **Remove after transfer** option (with confirmation dialog)
- **Multi-select** support for files and folders
- **Drag & drop upload** of local files to cloud services
- **File preview** modal for quick inspection
- **Breadcrumb navigation** within folder hierarchies

#### Transfer Features
- **Bidirectional transfer** (OneDrive → Google Drive and vice versa)
- **Two transfer methods**: Stream (memory-efficient) and Download (temp storage)
- **Real-time progress tracking** via WebSocket with per-file progress bars
- **Custom token overrides** for advanced use cases
- **Detailed transfer summary** with success/error breakdown and timing metrics

#### Notifications & Monitoring
- **Email notifications** (SMTP) with configurable recipients and templates
- **Web Push notifications** (VAPID) with service worker support
- **Statistics panel** with transfer history and aggregate metrics
- **Live backend health monitoring** (5-second intervals)
- **Real-time WebSocket status** indicator in header

#### Security & Configuration
- **Settings Modal** with tabbed interface (General, OAuth, Email, Push)
- **SSL Setup Wizard** with auto-generation (mkcert/OpenSSL) and platform-specific instructions
- **HTTPS support** via `USE_HTTPS=true` environment variable
- **No hardcoded secrets** – all sensitive data encrypted or environment-based
- **Comprehensive .gitignore** to prevent accidental exposure

#### UI/UX
- **Modern Apple-inspired design** with glassmorphism, SF Pro fonts, and subtle shadows
- **Dark mode support** with automatic system preference detection
- **Responsive layout** using CSS Grid and Flexbox
- **Smooth animations** (fade, slide, shimmer effects)
- **Status badges** for token and WebSocket connection status
- **Two-column layout**: Connections/Stats panel + File Browser/Transfer panel

#### Testing & Development
- **Automated test server** that spins up on dedicated ports for isolation
- **API tests** (OneDrive/Google Drive list, transfer endpoints)
- **Integration tests** (config save/load/delete, token management)
- **Token storage tests** (encryption, expiry, wrong passphrase detection)
- **Quick-start script** for automated dependency installation and VAPID key generation
- **Setup verification script** for pre-flight checks

#### Documentation
- **Comprehensive README** with CLIENT_ID registration guide (Azure AD + Google Cloud)
- **API_REFERENCE.md** documenting all backend endpoints
- **TESTING.md** with step-by-step testing and configuration instructions
- **SMTP_CONFIG.md** with provider-specific SMTP examples
- **STYLE_MIGRATION_GUIDE.md** for transitioning to new design system
- **CONTRIBUTING.md** with development guidelines and PR process
- **FRONTEND_INTEGRATION_GUIDE.md** for understanding the new UI architecture

#### DevOps
- **Dockerfile** with multi-stage build for production
- **GitHub Actions CI** workflow with automated testing
- **Docker Compose** example configuration
- **nginx reverse proxy** configuration template
- **.env.example** with all environment variables documented

### Changed
- **Replaced ConfigPanel with Settings Modal** – unified configuration experience with tabbed interface
- **Redesigned LoginForm** – now shows connection status badges and supports both OAuth and manual tokens
- **Enhanced FileList** – folder selection enabled, custom token input, improved drag-and-drop UX
- **Refactored TransferPanel** – direction toggle, method selection, advanced options collapsible section
- **Updated SelectedPanel** – now shows folder vs file breakdown
- **Improved test infrastructure** – tests auto-start backend on isolated ports

### Fixed
- **Test reliability** – eliminated race conditions by managing backend lifecycle within tests
- **ESLint configuration** – properly configured flat config format with JSX support
- **Token storage edge cases** – handle missing passphrase gracefully
- **Folder transfer logic** – correct recursive handling of nested structures

### Security
- **AES-256-GCM encryption** for all stored credentials
- **Scrypt key derivation** from user passphrase (protection against rainbow tables)
- **CLIENT_SECRET never sent to frontend** – only backend handles OAuth code exchange
- **VAPID keys** stored securely and excluded from version control
- **All secrets via encrypted storage or env vars** – no hardcoded API keys

### Dependencies
- express: ^4.18.2
- @microsoft/microsoft-graph-client: ^3.0.7
- googleapis: ^162.0.0
- nodemailer: ^6.9.15
- web-push: ^3.6.6
- ws: ^8.18.0
- multer: ^1.4.5-lts.1
- isomorphic-fetch: ^3.0.0
- react: ^18.0.0
- react-dom: ^18.0.0
- vite: ^4.0.0

---

## [Unreleased]

### Planned
- Transfer queue with pause/resume functionality
- Cancel in-progress transfers
- Transfer history with export to CSV/JSON
- Notification unsubscribe/revoke endpoints
- Scheduled transfers and automatic sync
- Advanced file preview (thumbnails, video streaming)
- Folder comparison and duplicate detection
- Additional cloud service integrations

---

**Note:** This is the initial v1.0.0 release. All features listed under "Added" represent the complete feature set at launch.
