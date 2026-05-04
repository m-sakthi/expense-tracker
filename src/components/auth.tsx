import { Container, TextField, Button, Typography, Box } from '@mui/material';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link, useNavigate } from 'react-router-dom';

export const AuthPage = ({ isSignup }: { isSignup: boolean }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate(); // Use useNavigate

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error, data: { session } } = isSignup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
    if (session) {
      // Redirect to dashboard
      navigate('/');
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h5">{isSignup ? 'Sign Up' : 'Login'}</Typography>
        <TextField fullWidth label="Email" margin="normal" onChange={(e) => setEmail(e.target.value)} />
        <TextField fullWidth label="Password" type="password" margin="normal" onChange={(e) => setPassword(e.target.value)} />
        <Button fullWidth variant="contained" sx={{ mt: 3 }} onClick={handleSubmit}>
          {isSignup ? 'Register' : 'Login'}
        </Button>
      </Box>
      {/* Link to switch between login and signup */}
      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Link to={isSignup ? '/login' : '/signup'}>
          {isSignup ? 'Already have an account? Login' : 'Need an account? Sign Up'}
        </Link>
      </Box>
    </Container>
  );
};