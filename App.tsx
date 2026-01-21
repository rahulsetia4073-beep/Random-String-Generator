
import React from 'react';
import { RandomStringGenerator } from './components/RandomStringGenerator';

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
          Swift<span className="text-indigo-400">Str</span>
        </h1>
        <p className="text-slate-400 max-w-md mx-auto">
          Fast, secure, and customizable random string generator for developers.
        </p>
      </header>

      <main className="w-full max-w-xl">
        <RandomStringGenerator />
      </main>

      <footer className="mt-12 text-slate-500 text-sm flex gap-4">
        <span>&copy; 2024 SwiftStr</span>
        <span className="opacity-50">|</span>
        <a href="#" className="hover:text-indigo-400 transition-colors">Documentation</a>
        <a href="#" className="hover:text-indigo-400 transition-colors">Privacy</a>
      </footer>
    </div>
  );
};

export default App;
