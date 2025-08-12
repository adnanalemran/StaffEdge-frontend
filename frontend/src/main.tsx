import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import Router from "./router/Router.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { NotificationProvider, NotificationContainer } from "./context/NotificationContext.tsx";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from 'react-hot-toast';
const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
    <ReactQueryDevtools initialIsOpen={false} />
    <NotificationProvider>
      <ThemeProvider>
        <AppWrapper>
          <Router />
          <NotificationContainer />
          <Toaster  />
        </AppWrapper>
      </ThemeProvider>
    </NotificationProvider>
    </QueryClientProvider>
  </StrictMode>,
);
