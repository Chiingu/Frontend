import { Routes, Route, Navigate } from "react-router-dom";
import Rules from "./pages/Rules";
import Onboarding from "./pages/Onboarding";
import Signin from "./pages/Signin";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Home from "./pages/Home";
import EnvelopesSetup from "./pages/EnvelopesSetup";
import Envelopes from "./pages/Envelopes";
import AuthLayout from "./components/AuthLayout";
import AppLayout from "./components/AppLayout";
import Assistant from "./components/assistant/Assistant";
import Activity from "./pages/Activity";
import Settings from "./pages/settings/Settings";
import AccountSettings from "./pages/settings/AccountSettings";
import SecuritySettings from "./pages/settings/SecuritySettings";
import PrivacySettings from "./pages/settings/PrivacySettings";
import Analytics from "./pages/Analytics/AnalyticsPage";
import "./App.css";


const accessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjODdmODJiYy02ZjEyLTRlOTctYjI4Yi1lMTBkNGMyMjY5NmEiLCJyb2xlIjoidXNlciIsImV4cCI6MTc5NjE2MTM2Mn0.Q4puTrMNPeGrnXZaUCQH7xGQqTCerjTn8v325OnLoO0";

export default function App()
{

  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/reset-password" element={<ResetPassword />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/onboarding/envelopes" element={<EnvelopesSetup />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/envelopes" element={<Envelopes />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/analytics" element={<Analytics accessToken={accessToken} />} />
        <Route path="/assistant" element={<Assistant accessToken={accessToken} />} />

        <Route path="/settings" element={<Settings />}>
          <Route index element={<Navigate to="account" replace />} />
          <Route path="account" element={<AccountSettings />} />
          <Route path="security" element={<SecuritySettings />} />
          <Route path="privacy" element={<PrivacySettings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/signin" replace />} />
    </Routes>
  );
}
