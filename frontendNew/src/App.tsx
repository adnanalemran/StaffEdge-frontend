import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ComplaintForm from './components/complaints/ComplaintForm';
import ComplaintList from './components/complaints/ComplaintList';
import ComplaintDetail from './components/complaints/ComplaintDetail';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* ... existing routes ... */}
        
        {/* Complaint Management Routes */}
        <Route path="/complaints" element={<ComplaintList />} />
        <Route path="/complaints/new" element={<ComplaintForm />} />
        <Route path="/complaints/:id" element={<ComplaintDetail />} />
      </Routes>
    </Router>
  );
}

export default App; 