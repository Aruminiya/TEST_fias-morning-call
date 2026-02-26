# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Node.js TCP server implementing the **FIAS (Front-end Interface Alarm System)** protocol for hotel PMS (Property Management System) integration. The server receives wake-up call reservations from a PMS and is intended to trigger actual wake-up calls.

## Running the Server

```bash
node index.js
```

Starts the TCP server on port **5001**. No build step required. No external dependencies — uses only Node.js built-in `net` module.

## FIAS Protocol

Messages are framed with `STX` (`\x02`) and `ETX` (`\x03`) delimiters:

```
\x02TYPE|FIELD1VALUE1|FIELD2VALUE2\x03
```

Fields after the type use a **2-character key prefix** format (e.g., `RN101` → key `RN`, value `101`). The `parseFiasFields()` function handles this parsing.

### Implemented Message Types

| Type | Direction | Description |
|------|-----------|-------------|
| `LS` | PMS → Server | Link Start (handshake) — server replies with date/time |
| `LA` | PMS → Server | Link Alive (heartbeat) — server echoes `LA` |
| `WR` | PMS → Server | Wakeup Request — fields: `RN` (room number), `TI` (time) |
| `WC` | Server → PMS | Wakeup Confirmation — fields: `RN`, `ST` (status: 1=accepted) |

## Architecture

Everything lives in `index.js`:

- **TCP server** (`net.createServer`) on port 5001, ASCII encoding
- **Message framing** in the `data` event handler: buffers incoming chunks and extracts complete STX/ETX-delimited messages
- **`handleMessage(rawMessage, socket)`** — routes by message type via switch statement
- **`sendFias(content, socket)`** — wraps content in STX/ETX and writes to socket
- **`parseFiasFields(fields)`** — converts pipe-split array into `{RN: '101', TI: '0730'}` style object

## Pending Work

- **Database integration** (marked `TODO` in `handleMessage` at the `WR` case): store wake-up reservations to MongoDB or MySQL
- The `LS` response hardcodes date/time (`DA260226|TI120000`) — should use the current date/time dynamically
