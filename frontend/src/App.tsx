import "./index.css";
import { BrowserRouter , Routes , Route } from "react-router";
import { Coins } from "./screens/coins";
import { CoinsById } from "./screens/coinsById";
import { Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./authContext/authContext";
import { SignIn } from "./screens/signIn";
import { SignUp } from "./screens/signUp";
import Home from "./screens/Homepage";
import { PriceAlerts } from "./screens/priceAlerts";
import { Watchlist } from "./screens/watchlist";
import { VerifyEmail } from "./screens/VerifyEmail";
import { PriceAlertNotifier } from "./components/PriceAlertNotifier";

const queryClient = new QueryClient();


export function App() {

  return (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BrowserRouter>
      <PriceAlertNotifier />
        <Routes>
          
          <Route path="/coins" element={< Coins />} />
          <Route path="/coins/:id" element={< CoinsById />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/" element={<Home />} />
          <Route path="/watchlist" element={<Watchlist/>} />
          <Route path="/price-alerts" element={<PriceAlerts />} />
          <Route path="/verify-email" element={<VerifyEmail />}/>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </QueryClientProvider> 
  )
  
}

export default App;
