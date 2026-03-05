import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import FilterPage, { regionLoader } from './FilterPage'
import './index.css' // Import file CSS Tailwind

// Membuat router dan mendaftarkan loader
const router = createBrowserRouter([
  {
    path: "/",
    element: <FilterPage />,
    loader: regionLoader, // Fungsi untuk fetch data sebelum render
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)