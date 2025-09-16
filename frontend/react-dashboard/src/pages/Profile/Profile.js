import React from 'react';
import { Container, Typography, Card, CardContent, Box } from '@mui/material';
import { Person } from '@mui/icons-material';

const Profile = () => (
  <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
    <Box mb={4}>
      <Typography variant="h4" component="h1" gutterBottom>
        <Person sx={{ mr: 2, verticalAlign: 'middle' }} />
        Profile
      </Typography>
    </Box>
    <Card><CardContent><Typography>User profile management coming soon...</Typography></CardContent></Card>
  </Container>
);

export default Profile;
