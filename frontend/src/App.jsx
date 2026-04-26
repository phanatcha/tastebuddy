import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import { RecipeModalProvider } from './contexts/RecipeModalContext';
import HotRecipes from './pages/HotRecipes';
import History from './pages/History';

function App() {
  return (
    <AuthProvider>
      <Router>
        <RecipeModalProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/hot" element={<HotRecipes />} />
            
            <Route 
              path="/history" 
              element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </RecipeModalProvider>
      </Router>
    </AuthProvider>
  );
}

export default App;
