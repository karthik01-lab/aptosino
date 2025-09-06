import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { useWallet } from './WalletProvider';

const Header: React.FC = () => {
  const { isConnected, account, connect, disconnect } = useWallet();

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Aptosino
        </Typography>
        {isConnected ? (
          <>
            <Typography variant="body1" sx={{ mr: 2 }}>
              {account?.address}
            </Typography>
            <Button color="inherit" onClick={disconnect}>
              Disconnect
            </Button>
          </>
        ) : (
          <Button color="inherit" onClick={connect}>
            Connect Wallet
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;