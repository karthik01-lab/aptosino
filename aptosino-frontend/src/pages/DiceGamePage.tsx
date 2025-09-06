import React, { useState } from 'react';
import { Container, Typography, TextField, Button, Box, CircularProgress, Alert } from '@mui/material';
import { useWallet } from '../components/WalletProvider';
import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk';

const MODULE_ADDRESS = "0xc49114db1662679b7654084b837ea9a014ec0019f8c18dd887a098d2f71898ed";

const aptosConfig = new AptosConfig({ network: Network.TESTNET });
const aptos = new Aptos(aptosConfig);

const DiceGamePage: React.FC = () => {
  const { account, isConnected } = useWallet();
  const [betAmount, setBetAmount] = useState<number>(100000);
  const [maxOutcome, setMaxOutcome] = useState<number>(6);
  const [predictedOutcome, setPredictedOutcome] = useState<number>(3);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRollDice = async () => {
    if (!isConnected || !account) {
      setError('Please connect your wallet first.');
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const transaction = await aptos.transaction.build.simple({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::dice::roll_dice`,
          functionArguments: [betAmount, maxOutcome, predictedOutcome],
        },
      });

      const committedTxn = await window.aptos.signAndSubmitTransaction(transaction);

      await aptos.waitForTransaction({
        transactionHash: committedTxn.hash,
      });

      setResult('Transaction submitted successfully! Check your wallet for the result.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to roll dice.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom sx={{ my: 4 }}>
        Dice Game
      </Typography>
      <Typography variant="body1">
        Welcome to the Dice Game! Bet on the outcome of a dice roll.
      </Typography>

      <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="Bet Amount (Octas)"
          type="number"
          value={betAmount}
          onChange={(e) => setBetAmount(Number(e.target.value))}
          fullWidth
        />
        <TextField
          label="Max Outcome (e.g., 6 for a D6)"
          type="number"
          value={maxOutcome}
          onChange={(e) => setMaxOutcome(Number(e.target.value))}
          fullWidth
        />
        <TextField
          label="Predicted Outcome (roll less than this)"
          type="number"
          value={predictedOutcome}
          onChange={(e) => setPredictedOutcome(Number(e.target.value))}
          fullWidth
        />
        <Button
          variant="contained"
          color="primary"
          onClick={handleRollDice}
          disabled={loading || !isConnected}
          fullWidth
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Roll Dice'}
        </Button>

        {error && <Alert severity="error">{error}</Alert>}
        {result && <Alert severity="success">{result}</Alert>}
      </Box>
    </Container>
  );
};

export default DiceGamePage;
