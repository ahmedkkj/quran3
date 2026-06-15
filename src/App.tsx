/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthProvider, useAuth } from "./components/AuthProvider";
import Editor from "./components/Editor";

function Main() {
  const { user, loading, login } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-app-bg flex items-center justify-center text-app-text">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-app-accent"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-app-card border border-app-border p-8 rounded-2xl shadow-xl text-center">
          <h1 className="text-2xl font-bold text-app-text mb-2">QuranVideo AI</h1>
          <p className="text-app-text-dim mb-8">
            Create professional Quran recitation videos automatically using AI.
          </p>
          <button
            onClick={login}
            className="w-full py-3 px-4 bg-app-accent hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return <Editor />;
}

export default function App() {
  return (
    <AuthProvider>
      <Main />
    </AuthProvider>
  );
}

