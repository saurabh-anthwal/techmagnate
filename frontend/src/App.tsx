import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components'
import { BulkUploadPage } from './pages/BulkUpload'
import { CreateTaskPage } from './pages/CreateTask'
import { DashboardPage } from './pages/Dashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="create" element={<CreateTaskPage />} />
          <Route path="bulk" element={<BulkUploadPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
