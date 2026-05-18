import { ethers, BrowserProvider, Contract } from 'ethers';
import DigitalNotaryArtifact from './DigitalNotary.json';

import { sha256 } from 'js-sha256';

// We will use localhost hardhat network by default
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";

export const getProvider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new BrowserProvider(window.ethereum);
  }
  return null;
};

export const getContract = async (withSigner = false) => {
  const provider = getProvider();
  if (!provider) throw new Error("No crypto wallet found. Please install it.");

  if (withSigner) {
    const signer = await provider.getSigner();
    return new Contract(CONTRACT_ADDRESS, DigitalNotaryArtifact.abi, signer);
  } else {
    return new Contract(CONTRACT_ADDRESS, DigitalNotaryArtifact.abi, provider);
  }
};

export const hashDocument = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const hashHex = sha256(arrayBuffer);
  return `0x${hashHex}`;
};
