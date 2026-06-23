import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Splash from './components/Splash'
import Home from './pages/Home'
import News from './pages/News'
import Teams from './pages/Teams'
import Matches from './pages/Matches'
import Stats from './pages/Stats'
import Betting from './pages/Betting'

export default function App() {
  return (
    <>
      <Splash />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/news" element={<News />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/odds" element={<Betting />} />
        </Routes>
      </main>
    </>
  )
}
