import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';

const Footer: React.FC = () => {
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor:
          theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : '#f0f0f0',
        borderTop: `1px solid ${theme.palette.divider}`,
        textAlign: 'center',
      }}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          fontSize: '0.9rem',
        }}
      >
        © {new Date().getFullYear()} <strong>Aptosino</strong>. All rights reserved.
      </Typography>
    </Box>
  );
};

export default Footer;
