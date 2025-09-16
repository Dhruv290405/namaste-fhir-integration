import React from 'react';
import { Container, Typography, Card, CardContent, Box } from '@mui/material';
import { People } from '@mui/icons-material';

const Patients = () => (
  <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
    <Box mb={4}>
      <Typography variant="h4" component="h1" gutterBottom>
        <People sx={{ mr: 2, verticalAlign: 'middle' }} />
        Patients
      </Typography>
    </Box>
    <Card><CardContent><Typography>Patient management coming soon...</Typography></CardContent></Card>
  </Container>
);

export default Patients;
