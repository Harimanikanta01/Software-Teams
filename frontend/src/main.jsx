import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import App from './App.jsx'
import Urls from './routing/urls.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode>
     <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        theme="colored"
      />
    <Urls />
  </StrictMode>,
)
