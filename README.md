# MooMoo.io Local Replica

An independent local implementation of the **MooMoo.io 1.8.1** client and server environment, featuring local hosting, Vultr server connectivity, and custom networking infrastructure.

> **Status:** Work in Progress  
> **Target Game Version:** 1.8.1  
> **Project Type:** Local Client & Server Replica

## Overview

This project recreates a local MooMoo.io environment, allowing the client and server to operate together within a locally hosted development setup.

It provides client resource delivery, API handling, WebSocket connections, server selection, and an automated build process.

## Features

- **Local Server Infrastructure:** Express-based server for hosting the client and handling requests.
- **Vultr Server Integration:** Working connectivity and server routing for configured Vultr-hosted game servers.
- **ALTCHA Token Challenge:** Implemented ALTCHA challenge and token handling for connection verification.
- **Volcano Mechanics:** Implemented volcano mining, guardian behavior, aggression mechanics, and environmental damage.
- **Client Build System:** Vite-powered compilation and static resource management.
- **Local Networking:** HTTP(S) and WebSocket support for client-server communication.

## Game Version & Changes

This project targets **MooMoo.io version 1.8.1**, a historical version rather than the latest official release.

The following changes cover versions **1.8.0–1.8.1**.

### Version 1.8.0–1.8.1

**Volcano and Gameplay**
- Added a volcano in the bottom-right corner of the desert.
- Mining rewards: 5 gold/score and 5 stone.
- Introduced three guardian animals: Moofy, Bull, and Wolf.
  - Guardians have 20% increased aggression and skeleton emoji prefixes in their names.
  - Stop following players who leave their aggression radius.
  - Respawn after 3 seconds.
- Other animals become 20% more aggressive within the volcano's aggression radius, approximately 10% of the map. Aggression increases with proximity to the volcano.
- Players lose 1 HP per second while inside the volcano's dangerous vicinity.

**Other Changes**
- Added tree skin variety.
- Added new servers.
- Adjusted sandbox limits.
- Fixed shop scrolling when pressing Spacebar.

**Version 1.8.1**
- Adjusted the ALTCHA captcha mechanism to address the increased frequency of Invalid Connection responses.

## Technology Stack

| Technology | Purpose |
|---|---|
| JavaScript | Client and server logic |
| Node.js | Server runtime |
| Express | HTTP server and routing |
| WebSocket | Real-time communication |
| Vite | Client build system |
| npm | Dependency management |

## Requirements

- Node.js
- npm
- Git
- A modern web browser
- mkcert (for local TLS certificates)

Verify your installation:

```bash
node --version
npm --version
git --version
```

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-folder>
```

### 2. Install Dependencies

```bash
npm install
```

Alternatively, use `npm ci` when a package lockfile is available.

### 3. Configure Local Certificates

The development server requires local TLS certificates.

Install [mkcert](https://github.com/FiloSottile/mkcert), then run the following commands from the repository root.

Install the local certificate authority:

```powershell
mkcert -install
```

Create the certificates directory:

```powershell
New-Item -ItemType Directory -Force certs
```

Generate the required certificates:

```powershell
mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost-cert.pem localhost 127.0.0.1 ::1
```

The resulting directory should contain:

```text
certs/
├── localhost-key.pem
└── localhost-cert.pem
```

**Important:** These certificates are local development files. Do not commit or distribute private keys.

## Running the Project

Start the development environment:

```bash
npm run start:dev
```

This starts the client build watcher and local server together.

### Local Server

| Setting | Value |
|---|---|
| Host | `127.0.0.1` |
| Port | `8080` |

Access the local client:

```text
https://localhost:8080
```

### Client Build

To run the Vite build watcher independently:

```bash
npm run build:watch
```

Vite compiles the source files from `client/package-source/` into `client/public/`.

The generated `public/` directory is build output and is intentionally excluded from version control.

Press `Ctrl + C` to stop the development processes.

## Server & Networking

The local server handles client delivery, API requests, server information, and WebSocket connection routing.

### Main Routes

| Route | Purpose |
|---|---|
| `/` | Client entry point |
| `/assets/*` | Static resources |
| `/p/:id.js` | JavaScript resource delivery |
| `/api/*` | API endpoints |
| `/servers` | Server information |
| `/s/:key` | Server-specific routing |

### Connection Flow

1. The client initializes its networking configuration.
2. Available server information is retrieved.
3. A server is selected.
4. The client constructs its connection URL.
5. The local server processes the connection request.
6. The request is routed according to the selected server configuration.
7. The game connection is established.

The client and server must use compatible connection endpoints, protocols, server parameters, and authentication handling.

