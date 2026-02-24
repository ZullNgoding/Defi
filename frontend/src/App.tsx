import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import StakingPools from './components/StakingPools';
import TransactionHistory from './components/TransactionHistory';
import { StakeAssetForm } from './components/StakeAssetForm';
import StakingSuccess from './components/StakingSuccess';
import Governance from './components/Governance';
import Documentation from './components/Documentation';
import Faucet from './components/Faucet';
import './App.css';

function App() {
  return (
    <div className="app">
      <Navigation />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/pools" element={<StakingPools />} />
        <Route path="/history" element={<TransactionHistory />} />
        <Route path="/stake" element={<StakeAssetForm />} />
        <Route path="/stake/:poolId" element={<StakeAssetForm />} />
        <Route path="/success" element={<StakingSuccess />} />
        <Route path="/governance" element={<Governance />} />
        <Route path="/docs" element={<Documentation />} />
        <Route path="/faucet" element={<Faucet />} />
      </Routes>
    </div>
  );
}

export default App;
