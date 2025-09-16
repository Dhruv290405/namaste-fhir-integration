import React from 'react';
import { Container, Typography, Card, CardContent, Box } from '@mui/material';
import { Search } from '@mui/icons-material';

const CodeSearch = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          <Search sx={{ mr: 2, verticalAlign: 'middle' }} />
          Code Search
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Search NAMASTE AYUSH codes and WHO ICD-11 TM2 codes
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Coming Soon
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Advanced code search functionality will be available here.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CodeSearch;
