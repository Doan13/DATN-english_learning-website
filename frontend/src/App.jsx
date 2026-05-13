import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import EditFlashcard from './pages/EditFlashcard';
// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Study from './pages/Study';
import MySets from './pages/MySets';
import PublicSets from './pages/PublicSets';
import CreateSet from './pages/CreateSet';
import Review from './pages/Review';
import Quiz from './pages/Quiz';
import QuizPage from './pages/QuizPage';
import QuizSelection from './pages/QuizSelection';
import CreateFlashcard from './pages/CreateFlashcard';
import Grammar from './pages/Grammar';
import GrammarDetail from './pages/GrammarDetail';

import AdminLayout from './components/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminGrammar from './pages/Admin/AdminGrammar';
import CreateGrammar from './pages/Admin/CreateGrammar';
import EditGrammar from './pages/Admin/EditGrammar';
import AdminVocabularySets from './pages/Admin/AdminVocabularySets';
import CreateVocabularySet from './pages/Admin/CreateVocabularySet';
import EditVocabularySet from './pages/Admin/EditVocabularySet';
import AdminFlashcardManager from './pages/Admin/AdminFlashcardManager';
//import AdminFlashcards from './pages/Admin/AdminFlashcards';
//import CreateFlashcard from './pages/Admin/CreateFlashcard';
//import EditFlashcard from './pages/Admin/EditFlashcard';


// Components
import Navbar from './components/Common/Navbar';

// Private Route Component
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppContent() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {isAuthenticated && <Navbar user={user} />}
      <div className={isAuthenticated ? 'container mx-auto px-4 py-8' : ''}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          
          <Route path="/dashboard" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />
          <Route path="/my-sets" element={
            <PrivateRoute><MySets /></PrivateRoute>
          } />
          <Route path="/public-sets" element={
            <PrivateRoute><PublicSets /></PrivateRoute>
          } />
          <Route path="/create-set" element={
            <PrivateRoute><CreateSet /></PrivateRoute>
          } />
          <Route path="/study/:setId" element={
            <PrivateRoute><Study /></PrivateRoute>
          } />
          <Route path="/review" element={
            <PrivateRoute><Review /></PrivateRoute>
          } />
          <Route path="/quiz/:quizId" element={
            <PrivateRoute><Quiz /></PrivateRoute>
          } />
          <Route path="/quiz/:quizId" element={
            <PrivateRoute>
              <QuizPage />
            </PrivateRoute>
          } />
          <Route path="/quiz-selection/:setId" element={
            <PrivateRoute>
              <QuizSelection />
            </PrivateRoute>
          } />
          <Route path="/create-flashcard/:setId" element={
          <PrivateRoute>
            <CreateFlashcard />
          </PrivateRoute>
        } />
        <Route path="/edit-flashcard/:flashcardId" element={<PrivateRoute><EditFlashcard /></PrivateRoute>} />
        <Route path="/grammar" element={
          <PrivateRoute>
            <Grammar />
          </PrivateRoute>
        } />
        <Route path="/grammar/:id" element={
          <PrivateRoute>
            <GrammarDetail />
          </PrivateRoute>
        } />
        <Route path="/admin" element={
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="grammar" element={<AdminGrammar />} />
          <Route path="grammar/create" element={<CreateGrammar />} />
          <Route path="grammar/edit/:id" element={<EditGrammar />} />
          <Route path="vocabulary-sets" element={<AdminVocabularySets />} />
          <Route path="vocabulary-sets/create" element={<CreateVocabularySet />} />
          <Route path="vocabulary-sets/edit/:id" element={<EditVocabularySet />} />
          <Route path="vocabulary-sets/:setId/flashcards" element={<AdminFlashcardManager />} />
        </Route>
        </Routes>
        
      </div>
      <Toaster position="top-right" />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;