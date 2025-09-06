import React from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  useTheme,
} from '@mui/material';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const games = [
  { name: 'Dice', emoji: '🎲', description: 'A simple dice game.' },
  { name: 'Roulette', emoji: '🎡', description: 'A classic roulette game.' },
  { name: 'Blackjack', emoji: '🃏', description: 'Try to beat the dealer!' },
  { name: 'Mines', emoji: '💣', description: 'A minesweeper-like game.' },
];

const LobbyPage: React.FC = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(to right, ${theme.palette.mode === 'dark' ? '#141414' : '#0f2027'}, #203a43, #2c5364)`,
        py: 6,
        color: '#fff',
      }}
    >
      <Container maxWidth="lg">
        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          align="center"
          sx={{
            fontWeight: 'bold',
            textShadow: '2px 2px 8px rgba(0,0,0,0.6)',
            mb: 6,
          }}
        >
          🎮 Game Lobby
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4 }}>
          {games.map((game, index) => (
            <Box key={game.name} sx={{ width: { xs: '100%', sm: 'calc(50% - 32px)', md: 'calc(25% - 32px)' }, maxWidth: { xs: '100%', sm: 'calc(50% - 32px)', md: 'calc(25% - 32px)' } }}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 }}
              >
                <Card
                  sx={{
                    height: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(6px)',
                    borderRadius: 3,
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    },
                  }}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" component="div" gutterBottom>
                      {game.emoji}
                    </Typography>
                    <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                      {game.name}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, color: '#ddd' }}>
                      {game.description}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                    <Button
                      variant="contained"
                      color="warning"
                      size="medium"
                      component={Link}
                      to={`/game/${game.name.toLowerCase()}`}
                    >
                      Play
                    </Button>
                  </CardActions>
                </Card>
              </motion.div>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default LobbyPage;