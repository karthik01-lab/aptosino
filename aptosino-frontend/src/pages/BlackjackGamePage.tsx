import React, { useState, useEffect, useCallback } from 'react';
import { Container, Typography, TextField, Button, Box, CircularProgress, Alert, Card as MuiCard, CardContent } from '@mui/material';
import { useWallet } from '../components/WalletProvider';
import { Aptos, AptosConfig, Network, AccountAddress, Hex } from '@aptos-labs/ts-sdk';

const MODULE_ADDRESS = "0xc49114db1662679b7654084b837ea9a014ec0019f8c18dd887a098d2f71898ed";

const aptosConfig = new AptosConfig({ network: Network.TESTNET });
const aptos = new Aptos(aptosConfig);

interface Card {
  rank: number;
  suit: number;
}

interface BlackjackHand {
  player_cards: Card[];
  dealer_cards: Card[];
}

const getCardName = (card: Card): string => {
  const ranks: { [key: number]: string } = {
    1: 'Ace', 11: 'Jack', 12: 'Queen', 13: 'King'
  };
  const suits: { [key: number]: string } = {
    0: 'Clubs', 1: 'Diamonds', 2: 'Hearts', 3: 'Spades'
  };
  const rankName = ranks[card.rank] || card.rank.toString();
  return `${rankName} of ${suits[card.suit]}`;
};

const calculateHandValue = (cards: Card[]): number => {
  let value = 0;
  let numAces = 0;

  for (const card of cards) {
    if (card.rank >= 11) {
      value += 10;
    } else if (card.rank === 1) {
      value += 11;
      numAces += 1;
    } else {
      value += card.rank;
    }
  }

  while (value > 21 && numAces > 0) {
    value -= 10;
    numAces -= 1;
  }
  return value;
};

const BlackjackGamePage: React.FC = () => {
  const { account, isConnected } = useWallet();
  const [betAmount, setBetAmount] = useState<number>(100000);
  const [handAddress, setHandAddress] = useState<string | null>(null);
  const [playerCards, setPlayerCards] = useState<Card[]>([]);
  const [dealerCards, setDealerCards] = useState<Card[]>([]);
  const [gameStatus, setGameStatus] = useState<string>('idle'); // idle, playing, resolved
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const fetchGameState = useCallback(async (currentHandAddress: string) => {
    try {
      const handObject = await aptos.getAccountResource({
        accountAddress: AccountAddress.fromString(currentHandAddress),
        resourceType: `${MODULE_ADDRESS}::blackjack::BlackjackHand`,
      });
      const handData = handObject.data as BlackjackHand;
      setPlayerCards(handData.player_cards);
      setDealerCards(handData.dealer_cards);
    } catch (err: any) {
      console.error("Failed to fetch game state:", err);
      setError(err.message || "Failed to fetch game state.");
    }
  }, []);

  const handleStartGame = async () => {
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
          function: `${MODULE_ADDRESS}::blackjack::start_game`,
          functionArguments: [betAmount],
        },
      });

      const committedTxn = await account.signAndSubmitTransaction(transaction);
      await aptos.waitForTransaction({ transactionHash: committedTxn.hash });

      // Fetch the hand address after the transaction is confirmed
      const playerHandObject = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::blackjack::get_player_hand`,
          functionArguments: [account.address],
        },
      });
      const handAddr = playerHandObject[0] as string;
      setHandAddress(handAddr);
      setGameStatus('playing');
      await fetchGameState(handAddr);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to start game.');
    } finally {
      setLoading(false);
    }
  };

  const handleHit = async () => {
    if (!isConnected || !account || !handAddress) {
      setError('Game not started or wallet not connected.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const transaction = await aptos.transaction.build.simple({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::blackjack::hit`,
          functionArguments: [], // No arguments needed, hand address is implicit
        },
      });

      const committedTxn = await account.signAndSubmitTransaction(transaction);
      await aptos.waitForTransaction({ transactionHash: committedTxn.hash });

      await fetchGameState(handAddress);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to hit.');
    } finally {
      setLoading(false);
    }
  };

  const handleStand = async () => {
    if (!isConnected || !account || !handAddress) {
      setError('Game not started or wallet not connected.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const transaction = await aptos.transaction.build.simple({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::blackjack::stand`,
          functionArguments: [],
        },
      });

      const committedTxn = await account.signAndSubmitTransaction(transaction);
      await aptos.waitForTransaction({ transactionHash: committedTxn.hash });

      // After standing, the game should be resolved, so we can reset state
      setHandAddress(null);
      setPlayerCards([]);
      setDealerCards([]);
      setGameStatus('resolved');
      setResultMessage('Game resolved! Check your wallet for payout.');

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to stand.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (gameStatus === 'playing' && playerCards.length > 0) {
      const playerValue = calculateHandValue(playerCards);
      if (playerValue > 21) {
        setGameStatus('resolved');
        setResultMessage('Player busts! Dealer wins.');
      }
    }
  }, [playerCards, gameStatus]);

  const renderCards = (cards: Card[]) => (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
      {cards.map((card, index) => (
        <Box key={index}>
          <MuiCard sx={{ minWidth: 100 }}>
            <CardContent>
              <Typography>{getCardName(card)}</Typography>
            </CardContent>
          </MuiCard>
        </Box>
      ))}
    </Box>
  );

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom sx={{ my: 4 }}>
        Blackjack Game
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
          <Button
            variant="contained"
            color="primary"
            onClick={handleStartGame}
            disabled={loading || !isConnected}
            fullWidth
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Start Game'}
          </Button>
        </Box>
      )}

      {gameStatus === 'playing' && (handAddress || playerCards.length > 0) && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>Your Hand ({calculateHandValue(playerCards)})</Typography>
          {renderCards(playerCards)}

          <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>Dealer's Hand ({calculateHandValue(dealerCards)})</Typography>
          {renderCards(dealerCards)}

          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleHit}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Hit'}
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleStand}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Stand'}
            </Button>
          </Box>
        </Box>
      )}

      {gameStatus === 'resolved' && (
        <Box sx={{ mt: 4 }}>
          <Button variant="contained" onClick={() => setGameStatus('idle')}>Play Again</Button>
        </Box>
      )}
    </Container>
  );
};

export default BlackjackGamePage;