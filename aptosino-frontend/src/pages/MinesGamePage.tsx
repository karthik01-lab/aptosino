import React, { useState, useEffect, useCallback } from 'react';
import { Container, Typography, TextField, Button, Box, CircularProgress, Alert, Paper } from '@mui/material';
import { useWallet } from '../components/WalletProvider';
import { Aptos, AptosConfig, Network, AccountAddress, Hex } from '@aptos-labs/ts-sdk';

const MODULE_ADDRESS = "0xc49114db1662679b7654084b837ea9a014ec0019f8c18dd887a098d2f71898ed";

const aptosConfig = new AptosConfig({ network: Network.TESTNET });
const aptos = new Aptos(aptosConfig);

interface MinesBoardData {
  gem_coordinates: [number, number][];
  num_rows: number;
  num_cols: number;
  num_mines: number;
}

const MinesGamePage: React.FC = () => {
  const { account, isConnected } = useWallet();
  const [betAmount, setBetAmount] = useState<number>(100000);
  const [numRows, setNumRows] = useState<number>(5);
  const [numCols, setNumCols] = useState<number>(5);
  const [numMines, setNumMines] = useState<number>(3);
  const [boardAddress, setBoardAddress] = useState<string | null>(null);
  const [gemCoordinates, setGemCoordinates] = useState<[number, number][]>([]);
  const [gameStatus, setGameStatus] = useState<string>('idle'); // idle, playing, mine_hit, cashed_out
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [payoutMultiplier, setPayoutMultiplier] = useState<{ numerator: number; denominator: number } | null>(null);

  const fetchGameState = useCallback(async (currentBoardAddress: string) => {
    try {
      const boardObject = await aptos.getAccountResource({
        accountAddress: AccountAddress.fromString(currentBoardAddress),
        resourceType: `${MODULE_ADDRESS}::mines::MinesBoard`,
      });
      const boardData = boardObject.data as MinesBoardData;
      setGemCoordinates(boardData.gem_coordinates);
      setNumRows(boardData.num_rows);
      setNumCols(boardData.num_cols);
      setNumMines(boardData.num_mines);

      const payout = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::mines::get_payout_multiplier`,
          functionArguments: [currentBoardAddress],
        },
      });
      setPayoutMultiplier({ numerator: payout[0] as number, denominator: payout[1] as number });

    } catch (err: any) {
      console.error("Failed to fetch game state:", err);
      setError(err.message || "Failed to fetch game state.");
      // If resource not found, game might be over (mine hit or cashed out)
      if (err.message.includes("Resource not found")) {
        setGameStatus('resolved'); // Or 'mine_hit' / 'cashed_out' based on context
        setResultMessage("Game ended. Check your wallet for results.");
      }
    }
  }, []);

  const handleCreateBoard = async () => {
    if (!isConnected || !account) {
      setError('Please connect your wallet first.');
      return;
    }

    setLoading(true);
    setError(null);
    setResultMessage(null);

    try {
      const transaction = await aptos.transaction.build.simple({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::mines::create_board`,
          functionArguments: [betAmount, numRows, numCols, numMines],
        },
      });

      const signedTxn = await window.aptos.signTransaction(transaction);
      const committedTxn = await aptos.submitTransaction(signedTxn);
      await aptos.waitForTransaction({ transactionHash: committedTxn.hash });

      const playerBoardObject = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::mines::get_mines_board_object`,
          functionArguments: [account.address],
        },
      });
      const boardAddr = playerBoardObject[0] as string;
      setBoardAddress(boardAddr);
      setGameStatus('playing');
      await fetchGameState(boardAddr);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create board.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCell = async (row: number, col: number) => {
    if (!isConnected || !account || !boardAddress || gameStatus !== 'playing') {
      setError('Game not started or not in playing state.');
      return;
    }

    setLoading(true);
    setError(null);
    setResultMessage(null);

    try {
      const transaction = await aptos.transaction.build.simple({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::mines::select_cell`,
          functionArguments: [row, col],
        },
      });

      const signedTxn = await window.aptos.signTransaction(transaction);
      const committedTxn = await aptos.submitTransaction(signedTxn);
      await aptos.waitForTransaction({ transactionHash: committedTxn.hash });

      // Check if the board resource still exists after selecting a cell
      // If it doesn't, a mine was hit or game was cashed out by the contract
      try {
        await aptos.getAccountResource({
          accountAddress: AccountAddress.fromString(boardAddress),
          resourceType: `${MODULE_ADDRESS}::mines::MinesBoard`,
        });
        // If resource still exists, it was a gem
        await fetchGameState(boardAddress);
      } catch (err: any) {
        if (err.message.includes("Resource not found")) {
          setGameStatus('mine_hit');
          setResultMessage('BOOM! You hit a mine. Game over.');
          setBoardAddress(null); // Reset board address
        } else {
          throw err; // Re-throw other errors
        }
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to select cell.');
    } finally {
      setLoading(false);
    }
  };

  const handleCashOut = async () => {
    if (!isConnected || !account || !boardAddress || gameStatus !== 'playing') {
      setError('Game not started or not in playing state.');
      return;
    }

    setLoading(true);
    setError(null);
    setResultMessage(null);

    try {
      const transaction = await aptos.transaction.build.simple({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::mines::cash_out`,
          functionArguments: [],
        },
      });

      const signedTxn = await window.aptos.signTransaction(transaction);
      const committedTxn = await aptos.submitTransaction(signedTxn);
      await aptos.waitForTransaction({ transactionHash: committedTxn.hash });

      setGameStatus('cashed_out');
      setResultMessage('Successfully cashed out! Check your wallet for winnings.');
      setBoardAddress(null); // Reset board address

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to cash out.');
    } finally {
      setLoading(false);
    }
  };

  const isCellRevealed = (row: number, col: number): boolean => {
    return gemCoordinates.some(coord => coord[0] === row && coord[1] === col);
  };

  const renderBoard = () => {
    const cells = [];
    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const revealed = isCellRevealed(r, c);
        cells.push(
          <Box key={`${r}-${c}`} sx={{ flex: '0 0 auto' }}>
            <Paper
              sx={{
                width: 50,
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: gameStatus === 'playing' && !revealed ? 'pointer' : 'default',
                backgroundColor: revealed ? '#e0e0e0' : '#bdbdbd',
                border: '1px solid #9e9e9e',
              }}
              onClick={() => gameStatus === 'playing' && !revealed && handleSelectCell(r, c)}
            >
              {revealed && <Typography>💎</Typography>}
            </Paper>
          </Box>
        );
      }
    }
    return (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, width: 'fit-content', margin: 'auto' }}>
        {cells}
      </Box>
    );
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom sx={{ my: 4 }}>
        Mines Game
      </Typography>

      {!isConnected && (
        <Alert severity="warning" sx={{ mb: 2 }}>Please connect your wallet to play.</Alert>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {resultMessage && <Alert severity="info" sx={{ mb: 2 }}>{resultMessage}</Alert>}

      {gameStatus === 'idle' && (
        <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Bet Amount (Octas)"
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(Number(e.target.value))}
            fullWidth
            disabled={loading}
          />
          <TextField
            label="Rows"
            type="number"
            value={numRows}
            onChange={(e) => setNumRows(Number(e.target.value))}
            fullWidth
            disabled={loading}
            inputProps={{ min: 1, max: 10 }}
          />
          <TextField
            label="Columns"
            type="number"
            value={numCols}
            onChange={(e) => setNumCols(Number(e.target.value))}
            fullWidth
            disabled={loading}
            inputProps={{ min: 1, max: 10 }}
          />
          <TextField
            label="Number of Mines"
            type="number"
            value={numMines}
            onChange={(e) => setNumMines(Number(e.target.value))}
            fullWidth
            disabled={loading}
            inputProps={{ min: 1, max: numRows * numCols - 1 }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreateBoard}
            disabled={loading || !isConnected}
            fullWidth
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Board'}
          </Button>
        </Box>
      )}

      {(gameStatus === 'playing' || gameStatus === 'mine_hit' || gameStatus === 'cashed_out') && boardAddress && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>Mines Board</Typography>
          <Typography variant="body1">Gems found: {gemCoordinates.length}</Typography>
          {payoutMultiplier && (
            <Typography variant="body1">Current Payout: {payoutMultiplier.numerator} / {payoutMultiplier.denominator}</Typography>
          )}
          {renderBoard()}

          {gameStatus === 'playing' && (
            <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleCashOut}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Cash Out'}
              </Button>
            </Box>
          )}

          {(gameStatus === 'mine_hit' || gameStatus === 'cashed_out') && (
            <Box sx={{ mt: 4 }}>
              <Button variant="contained" onClick={() => setGameStatus('idle')}>Play Again</Button>
            </Box>
          )}
        </Box>
      )}
    </Container>
  );
};

export default MinesGamePage;
