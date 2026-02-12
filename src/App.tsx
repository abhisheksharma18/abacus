import { Routes, Route, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell/AppShell'
import { HomeView } from '@/views/HomeView'
import { LoginView } from '@/views/LoginView'
import { CustomizeView } from '@/views/CustomizeView'

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomeView />} />
        <Route path="/login" element={<LoginView />} />
        <Route path="/customize" element={<CustomizeView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

export default App
