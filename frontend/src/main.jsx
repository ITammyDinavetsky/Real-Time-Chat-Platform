import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Login from './connect/login.jsx'
import Home from './home.jsx'
import Register from './connect/register.jsx'
import UserProvider from './userContext.jsx'


const routes = createBrowserRouter([
  {
    path: "/", element: <UserProvider>
      <App />
    </UserProvider>,
    children: [{
      path: "login",
      element: <Login />
    },
    {
      path: "home/users/:id", element: <Home />},
        
    { path: 'register', element: <Register /> },
    {
      path: "/",
      element: <Navigate to={"/login"} />
    }]
  }
])


// < Route path = "/registerFinally" element = {< RegisterFinally />} />
createRoot(document.getElementById('root')).render(
  <RouterProvider router={routes} />,
)
