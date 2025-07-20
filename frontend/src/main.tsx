 
import { createRoot } from "react-dom/client";
import "./index.css";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
 


const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
 
    <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools initialIsOpen={false} />
      <ThemeProvider>
        <AppWrapper>
          <App />
        </AppWrapper>
      </ThemeProvider>
    </QueryClientProvider>
  
);
