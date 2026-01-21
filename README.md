
# SwiftStr - Random String Generator

SwiftStr is a high-performance React application built for generating secure, cryptographically strong random strings and passwords.

## Core Features

- ⚡ **Instant Real-Time Generation**: Strings update immediately as you tweak settings.
- 🛡️ **Cryptographic Security**: Uses `window.crypto.getRandomValues` for true randomness.
- 📏 **Adjustable Length**: Generate strings from 4 up to 256 characters.
- 📋 **One-Click Copy**: Integrated clipboard functionality with visual success indicators.

## Advanced Capabilities

- 📊 **Granular Strength Analysis**: A sophisticated meter that provides a breakdown of security factors:
  - **Ideal Length**: Checks for 12+ characters.
  - **Character Diversity**: Live tracking of Uppercase, Lowercase, Number, and Symbol presence.
  - **Visual Score**: Color-coded progress bar and status tags (Weak to Strong).
- 🧩 **Advanced Character Controls**:
  - **Custom Inclusion**: Manually add specific characters (like UTF-8 symbols) to the pool.
  - **Character Exclusion**: Explicitly remove ambiguous or unwanted characters (e.g., `i`, `l`, `1`, `0`, `O`).
- 📜 **Enhanced History Management**:
  - Tracks the last 10 generated strings.
  - **Settings Restoration**: Click a history item's refresh icon to restore the exact length and character configuration used for that string.
  - **Persistence**: Your history survives page refreshes via browser LocalStorage.

## Usage

Adjust the sliders and toggles to your liking. If you need special constraints, expand **Advanced Options** to specify exact characters to include or exclude. The **Strength Factors** display will update in real-time to show you exactly why your generated string is or isn't secure.
