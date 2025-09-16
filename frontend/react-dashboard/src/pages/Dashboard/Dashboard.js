import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Code,
  Map,
  People,
  Analytics
} from '@mui/icons-material';

const Dashboard = () => {
  const cards = [
    {
      title: 'NAMASTE Codes',
      value: '250+',
      icon: <Code sx={{ fontSize: 40 }} />,
      color: '#2e7d32'
    },
    {
      title: 'ICD-11 TM2',
      value: '180+',
      icon: <Map sx={{ fontSize: 40 }} />,
      color: '#d32f2f'
    },
    {
      title: 'Active Mappings',
      value: '150+',
      icon: <Analytics sx={{ fontSize: 40 }} />,
      color: '#f57c00'
    },
    {
      title: 'Patients',
      value: '1,200+',
      icon: <People sx={{ fontSize: 40 }} />,
      color: '#1976d2'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          <DashboardIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
          Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Welcome to the NAMASTE-FHIR Integration Platform
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={4}>
        {cards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                background: `linear-gradient(135deg, ${card.color}, ${card.color}dd)`,
                color: 'white',
                borderRadius: 2
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {card.value}
                  </Typography>
                  <Typography variant="body1">
                    {card.title}
                  </Typography>
                </Box>
                <Box opacity={0.8}>
                  {card.icon}
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Search
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Search for NAMASTE codes, ICD-11 codes, or mappings
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              <Typography variant="body2" color="textSecondary">
                View latest code mappings and patient diagnoses
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
