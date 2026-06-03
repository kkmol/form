import { Routes, Route, Navigate } from 'react-router-dom'
import Hub from '@/pages/Hub'
import Form from '@/pages/Form'
import ComponentLibrary from '@/pages/ComponentLibrary'
import EmbedDemo from '@/pages/EmbedDemo'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Hub />} />
      <Route path="/form/:formId" element={<Form />} />
      <Route path="/components" element={<ComponentLibrary />} />
      <Route path="/embed" element={<EmbedDemo />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
