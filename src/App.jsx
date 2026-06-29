import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PublicPage from './PublicPage'
import AdminPage from './AdminPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  )
}
