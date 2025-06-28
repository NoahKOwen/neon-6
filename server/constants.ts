
// Company wallet configuration
export const COMPANY_WALLET_ADDRESS = process.env.COMPANY_WALLET_ADDRESS || "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE";
export const COMPANY_WALLET = COMPANY_WALLET_ADDRESS; // Backward compatibility

// Network configuration
export const SUPPORTED_NETWORKS = {
  TRON: {
    name: "Tron (TRC20)",
    symbol: "TRX",
    contractAddress: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", // USDT TRC20 contract
  },
  ETHEREUM: {
    name: "Ethereum (ERC20)", 
    symbol: "ETH",
    contractAddress: "0xdAC17F958D2ee523a2206206994597C13D831ec7", // USDT ERC20 contract
  }
};
