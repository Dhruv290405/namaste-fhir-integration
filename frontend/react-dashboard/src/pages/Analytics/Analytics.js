import React from 'react';
import { Container, Typography, Card, CardContent, Box } from '@mui/material';
import { Analytics as AnalyticsIcon } from '@mui/icons-material';

const Analytics = () => (
  <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
    <Box mb={4}>
      <Typography variant="h4" component="h1" gutterBottom>
        <AnalyticsIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        Analytics
      </Typography>
    </Box>
    <Card><CardContent><Typography>Analytics dashboard coming soon...</Typography></CardContent></Card>
  </Container>
);

export default Analytics;
