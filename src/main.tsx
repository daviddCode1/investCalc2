/**
 * Application Entry Point
 * Initializes React and mounts the App component to the DOM
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Find the root DOM element (defined in index.html)
// This is where the React app will be mounted
const rootElement = document.getElementById('root');

// Ensure root element exists before mounting
if (!rootElement) {
  throw new Error('Failed to find the root element');
}

// Create a React root and render the App component
// StrictMode helps identify potential problems in the application
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
