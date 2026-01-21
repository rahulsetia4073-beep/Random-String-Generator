
# SwiftStr - Random String Generator

SwiftStr is a professional, high-performance React 19 application built for generating secure, cryptographically strong random strings and passwords with advanced customization options.

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation & Setup
1. Clone or download the project files into your desired directory.
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173` (or the port specified by Vite).

---

## 🛠 Technical Guidelines & Stack

This project adheres to modern frontend engineering standards:

- **Framework**: [React 19](https://react.dev/) using Functional Components and Hooks.
- **Language**: [TypeScript](https://www.typescriptlang.org/) for strict type safety and better developer experience.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) for a utility-first, responsive UI.
- **Bundler**: [Vite](https://vitejs.dev/) for ultra-fast development and optimized production builds.
- **Security**: Utilizes the [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) (`window.crypto.getRandomValues`) for cryptographically strong entropy.
- **State Management**: Pure React state (`useState`, `useMemo`, `useCallback`) and `localStorage` for cross-session persistence.

---

## ✨ Core Features

- ⚡ **Real-Time Generation**: Debounced generation logic ensures the UI remains responsive while typing length or custom characters.
- 🛡️ **Advanced Security**: Sophisticated character set management preventing common password pitfalls.
- 📏 **Dynamic Length**: Supports generation from 4 up to 256 characters.
- 📊 **Granular Strength Meter**: A refined scoring engine providing:
  - **Multi-Factor Scoring**: Weighted analysis based on Length (40%), Diversity (40%), and Complexity Bonuses (20%).
  - **Detailed Breakdown**: Live checklist for Minimum Length, Uppercase, Lowercase, Numbers, and Symbols.
  - **Visual Feedback**: Real-time percentage score and color-coded status indicator.
- 🧩 **Advanced Customization**:
  - **Inclusion**: Add custom UTF-8 characters to the pool.
  - **Exclusion**: Remove ambiguous characters (e.g., `1`, `l`, `I`, `0`, `O`) to prevent user error.
- 📜 **Smart History**:
  - Stores the last 10 generated strings.
  - **Informative Summary**: Each history item displays the specific settings used (length and enabled sets).
  - **Settings Recovery**: Restores specific configurations (length/toggles) directly from a history item.
  - **Persistence**: Automatically syncs with Browser LocalStorage.

---

## 📖 Usage Instructions

1. **Adjust Length**: Use the slider or numeric input to set your desired string length.
2. **Toggle Sets**: Enable or disable the four primary character sets.
3. **Advanced Options**: Expand the "Advanced" section to specify exact characters to include or exclude.
4. **Copy**: Click the "Copy" button to save the string to your clipboard.
5. **History**: Revisit previous generations in the bottom section. Clicking the refresh icon on a history item will restore its original settings.

---

## 🧪 Development Patterns

- **Hooks**: Custom `useDebounce` hook is implemented to prevent performance bottlenecks on rapid input changes.
- **Performance**: Heavy calculations like strength analysis are wrapped in `useMemo` to prevent unnecessary re-renders.
- **Accessibility**: UI elements include appropriate ARIA roles and are fully navigable via keyboard (Tab/Enter).
