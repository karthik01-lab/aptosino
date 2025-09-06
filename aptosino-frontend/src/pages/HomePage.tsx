import React from 'react';
import { Container, Typography, Button, Box, Paper, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const games = [
  {
    name: 'Blackjack',
    description: 'Beat the dealer with 21.',
    emoji: '🃏',
    link: '/blackjack',
  },
  {
    name: 'Roulette',
    description: 'Spin the wheel of fortune.',
    emoji: '🎡',
    link: '/roulette',
  },
  {
    name: 'Slots',
    description: 'Try your luck on the reels.',
    emoji: '🎰',
    link: '/slots',
  },
];

const HomePage: React.FC = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${theme.palette.mode === 'dark' ? '#1f1f1f' : '#0f2027'}, #203a43, #2c5364)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
      }}
    >
      <Container maxWidth="md">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <Paper
            elevation={6}
            sx={{
              p: { xs: 4, sm: 6 },
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              borderRadius: 4,
              textAlign: 'center',
              color: '#fff',
            }}
          >
            <Typography
              variant="h2"
              gutterBottom
              sx={{
                fontWeight: 'bold',
                textShadow: '2px 2px 10px rgba(0,0,0,0.7)',
              }}
            >
              Welcome to Aptosino 🎲
            </Typography>

            <Typography
              variant="h5"
              sx={{
                mt: 2,
                color: '#e0e0e0',
                fontWeight: 300,
              }}
            >
              The decentralized casino on Aptos
            </Typography>

            <Typography
              variant="body1"
              sx={{
                mt: 2,
                color: '#ccc',
                maxWidth: 600,
                mx: 'auto',
                fontSize: '1.1rem',
              }}
            >
              Secure. Transparent. On-chain fun. Play your favorite casino games
              backed by blockchain fairness. Are you ready to bet?
            </Typography>

            <Box sx={{ mt: 5 }}>
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="contained"
                  color="warning"
                  size="large"
                  component={Link}
                  to="/lobby"
                  sx={{
                    px: 5,
                    py: 1.6,
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    boxShadow: '0 0 18px rgba(255,165,0,0.6)',
                  }}
                >
                  🎮 Enter the Lobby
                </Button>
              </motion.div>
            </Box>
          </Paper>
        </motion.div>

        {/* Game Previews */}
        <Box sx={{ mt: 8 }}>
          <Typography
            variant="h4"
            gutterBottom
            align="center"
            sx={{ color: '#fff', mb: 4 }}
          >
            Featured Games
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4 }}>
            {games.map((game, index) => (
              <Box key={index} sx={{ width: { xs: '100%', sm: 'calc(33.33% - 32px)' }, maxWidth: { xs: '100%', sm: 'calc(33.33% - 32px)' } }}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.2 }}
                >
                  <Paper
                    component={Link}
                    to={game.link}
                    elevation={5}
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      color: '#fff',
                      textDecoration: 'none',
                      borderRadius: 3,
                      background: 'rgba(255, 255, 255, 0.08)',
                      backdropFilter: 'blur(6px)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: '0 0 20px rgba(255,255,255,0.3)',
                      },
                    }}
                  >
                    <Typography variant="h3" gutterBottom>
                      {game.emoji}
                    </Typography>
                    <Typography variant="h6" gutterBottom>
                      {game.name}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#ccc' }}>
                      {game.description}
                    </Typography>
                  </Paper>
                </motion.div>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default HomePage;
