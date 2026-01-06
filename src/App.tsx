import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { ResellerBotProvider } from "@/hooks/useResellerBot";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminRoute } from "@/components/auth/AdminRoute";
import { BotAdminRoute } from "@/components/auth/BotAdminRoute";
import { PWADetector } from "@/components/PWADetector";
import { MobileNavigationMenu } from "@/components/MobileNavigationMenu";
import { TelegramWebAppInit } from "@/components/TelegramWebAppInit";
import { Header } from "@/components/Header";
import { DynamicHeader } from "@/components/DynamicHeader";
import { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";

// Lazy load Index and Auth for better initial load performance
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));

// Lazy load pages for better performance
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Services = lazy(() => import("./pages/Services"));
const ActivationNew = lazy(() => import("./pages/ActivationNew"));
const ActivationDetails = lazy(() => import("./pages/ActivationDetails"));
const Recharge = lazy(() => import("./pages/Recharge"));
const RechargeSuccess = lazy(() => import("./pages/RechargeSuccess"));
const History = lazy(() => import("./pages/History"));
const Profile = lazy(() => import("./pages/Profile"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Support = lazy(() => import("./pages/Support"));
const Referrals = lazy(() => import("./pages/Referrals"));
const Install = lazy(() => import("./pages/Install"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const UsersManagement = lazy(() => import("./pages/admin/UsersManagement"));
const ActivationsManagement = lazy(() => import("./pages/admin/ActivationsManagement"));
const TransactionsManagement = lazy(() => import("./pages/admin/TransactionsManagement"));
const ServicesManagement = lazy(() => import("./pages/admin/ServicesManagement"));
const Reports = lazy(() => import("./pages/admin/Reports"));
const Settings = lazy(() => import("./pages/admin/Settings"));
const BroadcastManagement = lazy(() => import("./pages/admin/BroadcastManagement"));
const RestrictionsManagement = lazy(() => import("./pages/admin/RestrictionsManagement"));
const AntiSpamDashboard = lazy(() => import("./pages/admin/AntiSpamDashboard"));
const ThemeManagement = lazy(() => import("./pages/admin/ThemeManagement"));
const UserMigration = lazy(() => import("./pages/admin/UserMigration"));
const ResellersManagement = lazy(() => import("./pages/admin/ResellersManagement"));
const BotDetailsAdmin = lazy(() => import("./pages/admin/BotDetailsAdmin"));
const ResellerRules = lazy(() => import("./pages/admin/ResellerRules"));
const ResellerTips = lazy(() => import("./pages/admin/ResellerTips"));
const Reseller = lazy(() => import("./pages/Reseller"));
const ResellerLanding = lazy(() => import("./pages/ResellerLanding"));
const BotAdminDashboard = lazy(() => import("./pages/BotAdminDashboard"));
const ResellerActivationDetails = lazy(() => import("./components/reseller/ResellerActivationDetails"));
const Vender = lazy(() => import("./pages/Vender"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30, // 30 minutos
      refetchOnWindowFocus: true,
      refetchOnMount: false,
      refetchOnReconnect: true,
      retry: 2,
    },
  },
});

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isResellerRoute = location.pathname.startsWith('/r/') || location.pathname.startsWith('/reseller');

  return (
    <>
      <TelegramWebAppInit />
      <PWADetector />
      {!isAdminRoute && !isResellerRoute && <DynamicHeader />}
      {!isResellerRoute && <MobileNavigationMenu />}
      <Routes>
        <Route path="/" element={<Suspense fallback={<PageLoader />}><Index /></Suspense>} />
        <Route path="/r/:username" element={<Suspense fallback={<PageLoader />}><ResellerLanding /></Suspense>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/reseller/activation/:id" element={<Suspense fallback={<PageLoader />}><ResellerActivationDetails /></Suspense>} />
        </Route>
        <Route path="/auth" element={<Suspense fallback={<PageLoader />}><Auth /></Suspense>} />
        <Route path="/reset-password" element={<Suspense fallback={<PageLoader />}><ResetPassword /></Suspense>} />
        <Route path="/faq" element={<Suspense fallback={<PageLoader />}><FAQ /></Suspense>} />
        <Route path="/support" element={<Suspense fallback={<PageLoader />}><Support /></Suspense>} />
        <Route path="/install" element={<Suspense fallback={<PageLoader />}><Install /></Suspense>} />
        <Route path="/vender" element={<Suspense fallback={<PageLoader />}><Vender /></Suspense>} />
        <Route path="/termos" element={<Suspense fallback={<PageLoader />}><TermsOfService /></Suspense>} />
        <Route path="/privacidade" element={<Suspense fallback={<PageLoader />}><PrivacyPolicy /></Suspense>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="/services" element={<Suspense fallback={<PageLoader />}><Services /></Suspense>} />
          <Route path="/activation/new" element={<Suspense fallback={<PageLoader />}><ActivationNew /></Suspense>} />
          <Route path="/activation/:id" element={<Suspense fallback={<PageLoader />}><ActivationDetails /></Suspense>} />
          <Route path="/recharge" element={<Suspense fallback={<PageLoader />}><Recharge /></Suspense>} />
          <Route path="/history" element={<Suspense fallback={<PageLoader />}><History /></Suspense>} />
          <Route path="/profile" element={<Suspense fallback={<PageLoader />}><Profile /></Suspense>} />
          <Route path="/referrals" element={<Suspense fallback={<PageLoader />}><Referrals /></Suspense>} />
          <Route path="/bot/:botId/admin" element={<BotAdminRoute><Suspense fallback={<PageLoader />}><BotAdminDashboard /></Suspense></BotAdminRoute>} />
        </Route>
        <Route path="/reseller" element={<AdminRoute><Suspense fallback={<PageLoader />}><Reseller /></Suspense></AdminRoute>} />
        <Route path="/admin/*" element={<AdminRoute><Suspense fallback={<PageLoader />}><Routes>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UsersManagement />} />
          <Route path="activations" element={<ActivationsManagement />} />
          <Route path="transactions" element={<TransactionsManagement />} />
          <Route path="services" element={<ServicesManagement />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="broadcast" element={<BroadcastManagement />} />
          <Route path="restrictions" element={<RestrictionsManagement />} />
          <Route path="anti-spam" element={<AntiSpamDashboard />} />
          <Route path="themes" element={<ThemeManagement />} />
          <Route path="migration" element={<UserMigration />} />
          <Route path="resellers" element={<ResellersManagement />} />
          <Route path="resellers/regras" element={<ResellerRules />} />
          <Route path="resellers/dicas" element={<ResellerTips />} />
          <Route path="resellers/:botId" element={<BotDetailsAdmin />} />
        </Routes></Suspense></AdminRoute>} />
        <Route path="/recharge/success" element={<Suspense fallback={<PageLoader />}><RechargeSuccess /></Suspense>} />
        <Route path="*" element={<Suspense fallback={<PageLoader />}><NotFound /></Suspense>} />
      </Routes>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                color: 'hsl(var(--card-foreground))',
              },
            }}
          />
          <BrowserRouter>
            <ResellerBotProvider>
              <AppContent />
            </ResellerBotProvider>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
