# MooMoo.io v1.7.6 Local Replication

An independent local implementation of the **MooMoo.io 1.7.6** client and server environment.

## Overview

This project recreates the MooMoo.io v1.7.6 environment, allowing the client and server to operate together in a locally hosted development setup.

It includes client resource delivery, API handling, WebSocket communication, server selection, and networking infrastructure.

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
- Modern web browser
- mkcert (if required by the local server)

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

If local TLS certificates are required, install [mkcert](https://github.com/FiloSottile/mkcert) and run:

```powershell
mkcert -install

New-Item -ItemType Directory -Force certs

mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost-cert.pem localhost 127.0.0.1 ::1
```

## Running the Project

Start the development environment:

```bash
npm run build
npm run start
```

### Local Server

| Setting | Value |
|---|---|
| Host | `127.0.0.1` |
| Port | `8080` |
| Protocol | HTTPS |

Access the client:

```text
https://localhost:8080
```

### Client Build

Run the build watcher independently:

```bash
npm run build:watch
```

Press `Ctrl + C` to stop the development processes.

## Security

- Never commit private keys, credentials, or authentication tokens.
- Keep generated build files out of version control.
- Avoid exposing the development server unintentionally.
- Review third-party dependencies and their licenses.

## Licensing & Acknowledgements

MooMoo.io is developed by **FRVR**. Its trademarks and proprietary intellectual property remain the property of their respective rights holders.

This is an independent, unofficial implementation targeting MooMoo.io version 1.7.6. It is not affiliated with, endorsed by, or sponsored by FRVR.

- [MooMoo.io Official Website](https://moomoo.io/)
- [FRVR Official Website](https://frvr.com/)
- [FRVR Legal](https://frvr.com/legal/)

Unless a separate `LICENSE` file explicitly states otherwise, no open-source license is granted to this repository.

---

**MooMoo.io v1.7.6 Local Replication**
