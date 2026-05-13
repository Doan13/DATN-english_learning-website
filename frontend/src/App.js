import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Components
import Navbar from './components/Common/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './pages/Dashboard';
import MySets from './pages/MySets';
import CreateSet from './pages/CreateSet';
import Study from './pages/Study';
import Review from './pages/Review';
import GameMode from './pages/GameMode';
import Leaderboard from './pages/Leaderboard';
import Statistics from './pages/Statistics';
import Settings from './pages/Settings';
import CreateFlashcard from './pages/CreateFlashcard';
import PublicSets from './pages/PublicSets';

// Admin imports
import AdminLayout from './components/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminGrammar from './pages/Admin/AdminGrammar';
import CreateGrammar from './pages/Admin/CreateGrammar';
import EditGrammar from './pages/Admin/EditGrammar';
import AdminFlashcards from './pages/Admin/AdminFlashcards';
import EditFlashcard from './pages/Admin/EditFlashcard';
import AdminVocabularySets from './pages/Admin/AdminVocabularySets';
import AdminFlashcardManager from './pages/Admin/AdminFlashcardManager';
import CreateVocabularySet from './pages/Admin/CreateVocabularySet';
import EditVocabularySet from './pages/Admin/EditVocabularySet';

// Placeholder components for missing pages
//const MySetsPage = () => <div className="card">My Sets Page - Coming Soon</div>;
//const CreateSetPage = () => <div className="card">Create Set Page - Coming Soon</div>;
//const StudyPage = () => <div className="card">Study Page - Coming Soon</div>;
//const ReviewPage = () => <div className="card">Review Page - Coming Soon</div>;
//const GameModePage = () => <div className="card">Game Mode - Coming Soon</div>;
//const LeaderboardPage = () => <div className="card">Leaderboard - Coming Soon</div>;
const StatisticsPage = () => <div className="card">Statistics - Coming Soon</div>;
const SettingsPage = () => <div className="card">Settings - Coming Soon</div>;

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

function AppContent() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {user && <Navbar />}
      <div className={user ? 'container mx-auto px-4 py-8' : ''}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
          
          {/* User routes */}
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/my-sets" element={<PrivateRoute><MySetsPage /></PrivateRoute>} />
          <Route path="/create-set" element={<PrivateRoute><CreateSetPage /></PrivateRoute>} />
          <Route path="/study/:setId" element={<PrivateRoute><StudyPage /></PrivateRoute>} />
          <Route path="/review" element={<PrivateRoute><ReviewPage /></PrivateRoute>} />
          <Route path="/game" element={<PrivateRoute><GameModePage /></PrivateRoute>} />
          <Route path="/leaderboard" element={<PrivateRoute><LeaderboardPage /></PrivateRoute>} />
          <Route path="/statistics" element={<PrivateRoute><StatisticsPage /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
          <Route path="/create-flashcard/:setId" element={<PrivateRoute><CreateFlashcard /></PrivateRoute>} />
          <Route path="/public-sets" element={<PrivateRoute><PublicSets /></PrivateRoute>} />
          
          {/* Admin routes */}
          <Route path="/admin" element={<PrivateRoute><AdminLayout /></PrivateRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="grammar" element={<AdminGrammar />} />
            <Route path="grammar/create" element={<CreateGrammar />} />
            <Route path="grammar/edit/:id" element={<EditGrammar />} />
            <Route path="flashcards" element={<AdminFlashcards />} />
            <Route path="flashcards/edit/:id" element={<EditFlashcard />} />
            <Route path="vocabulary-sets" element={<AdminVocabularySets />} />
            <Route path="vocabulary-sets/create" element={<CreateVocabularySet />} />
            <Route path="vocabulary-sets/edit/:id" element={<EditVocabularySet />} />
            <Route path="vocabulary-sets/:setId/flashcards" element={<AdminFlashcardManager />} />
          </Route>
        </Routes>
      </div>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <HelmetProvider>
      <Router>
        <AuthProvider>
          <ThemeProvider>
            <AppContent />
          </ThemeProvider>
        </AuthProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;