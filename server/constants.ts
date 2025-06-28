
// Company wallet configuration
export const COMPANY_WALLET_ADDRESS = process.env.COMPANY_WALLET_ADDRESS || "0x715C32deC9534d2fB34e0B567288AF8d895efB59";
export const COMPANY_WALLET = COMPANY_WALLET_ADDRESS; // Backward compatibility

// Network configuration
export const SUPPORTED_NETWORKS = {
  BSC: {
    name: "Binance Smart Chain (BEP-20)",
    symbol: "BNB",
    contractAddress: "0x55d398326f99059fF775485246999027B3197955", // USDT BEP-20 contract
    chainId: 56,
    rpcUrl: "https://bsc-dataseed1.binance.org/",
    explorerUrl: "https://bscscan.com/"
  },
  TRON: {
    name: "Tron (TRC20)",
    symbol: "TRX",
    contractAddress: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", // USDT TRC20 contract
    explorerUrl: "https://tronscan.org/"
  },
  ETHEREUM: {
    name: "Ethereum (ERC20)", 
    symbol: "ETH",
    contractAddress: "0xdAC17F958D2ee523a2206206994597C13D831ec7", // USDT ERC20 contract
    chainId: 1,
    rpcUrl: "https://mainnet.infura.io/v3/",
    explorerUrl: "https://etherscan.io/"
  }
};
