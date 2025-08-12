import { BrowserRouter as Router, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
         {/* ... existing routes ... */}
      </Routes>
    </Router>
  );
}

export default App; 