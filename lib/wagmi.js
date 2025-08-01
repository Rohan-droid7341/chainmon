import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains'; // Only import the chains you need

const projectId = 'f932c731eb56c9d7d20d3d6a5c50427c'; 


export const config = getDefaultConfig({
  appName: 'Chainmon Game',
  projectId: projectId,
  chains: [sepolia], 
  ssr: true, 
});