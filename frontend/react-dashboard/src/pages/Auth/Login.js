import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Container,
  Paper
} from '@mui/material';
import { HealthAndSafety, Security, Login as LoginIcon } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const Login = () => {
  const [step, setStep] = useState(0);
  const [abhaId, setAbhaId] = useState('91-0000-0000-0000');
  const [sessionId, setSessionId] = useState('');
  const [otp, setOtp] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { initiateABHAAuth, verifyABHAOTP } = useAuth();

  const steps = ['Enter ABHA ID', 'Verify OTP', 'Complete'];

  const handleInitiateAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await initiateABHAAuth(abhaId);
      setSessionId(result.sessionId);
      setStep(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verifyABHAOTP(sessionId, otp);
      setStep(2);
      // Redirect will be handled by AuthContext
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2
      }}
    >
      <Container maxWidth="md">
        <Paper
          elevation={10}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <Box sx={{ p: 4 }}>
            {/* Header */}
            <Box textAlign="center" mb={4}>
              <HealthAndSafety sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
                NAMASTE-FHIR
              </Typography>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                Traditional Medicine Integration Platform
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Secure ABHA Authentication Portal
              </Typography>
            </Box>

            {/* Stepper */}
            <Stepper activeStep={step} alternativeLabel sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {/* Error Alert */}
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {/* Step 0: ABHA ID Entry */}
            {step === 0 && (
              <Card>
                <CardContent>
                  <Box component="form" onSubmit={handleInitiateAuth}>
                    <Typography variant="h6" gutterBottom>
                      Enter your ABHA ID
                    </Typography>
                    <Typography variant="body2" color="textSecondary" mb={3}>
                      Your 14-digit Ayushman Bharat Health Account ID
                    </Typography>
                    
                    <TextField
                      fullWidth
                      label="ABHA ID"
                      value={abhaId}
                      onChange={(e) => setAbhaId(e.target.value)}
                      placeholder="91-0000-0000-0000"
                      required
                      disabled={loading}
                      sx={{ mb: 3 }}
                      InputProps={{
                        startAdornment: <Security sx={{ color: 'action.active', mr: 1 }} />
                      }}
                    />
                    
                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      size="large"
                      disabled={loading || !abhaId}
                      startIcon={<LoginIcon />}
                    >
                      {loading ? 'Sending OTP...' : 'Send OTP'}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* Step 1: OTP Verification */}
            {step === 1 && (
              <Card>
                <CardContent>
                  <Box component="form" onSubmit={handleVerifyOTP}>
                    <Typography variant="h6" gutterBottom>
                      Verify OTP
                    </Typography>
                    <Typography variant="body2" color="textSecondary" mb={3}>
                      Enter the 6-digit OTP sent to your registered mobile number
                    </Typography>
                    
                    <TextField
                      fullWidth
                      label="OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      required
                      disabled={loading}
                      sx={{ mb: 3 }}
                      inputProps={{ maxLength: 6 }}
                    />
                    
                    <Box display="flex" gap={2}>
                      <Button
                        variant="outlined"
                        onClick={() => setStep(0)}
                        disabled={loading}
                      >
                        Back
                      </Button>
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={loading || !otp}
                        sx={{ flex: 1 }}
                      >
                        {loading ? 'Verifying...' : 'Verify & Login'}
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* Demo Info */}
            <Box textAlign="center" mt={4} p={2} bgcolor="grey.50" borderRadius={2}>
              <Typography variant="caption" color="textSecondary">
                <strong>Demo Credentials:</strong><br />
                ABHA ID: 91-0000-0000-0000 | OTP: 123456
              </Typography>
            </Box>

            {/* Footer */}
            <Box textAlign="center" mt={3}>
              <Typography variant="body2" color="textSecondary">
                Integrating NAMASTE AYUSH codes with WHO ICD-11 TM2
              </Typography>
              <Typography variant="caption" color="textSecondary">
                FHIR R4 Compliant • Secure • Interoperable
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
