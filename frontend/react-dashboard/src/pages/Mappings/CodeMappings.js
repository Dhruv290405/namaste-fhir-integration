import React from 'react';
import { Container, Typography, Card, CardContent, Box } from '@mui/material';
import { Map } from '@mui/icons-material';

const CodeMappings = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          <Map sx={{ mr: 2, verticalAlign: 'middle' }} />
          Code Mappings
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage NAMASTE to ICD-11 TM2 code mappings
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Coming Soon
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Code mapping management interface will be available here.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CodeMappings;
