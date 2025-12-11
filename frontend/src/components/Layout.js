import React from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, IconButton, Badge } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <AppBar position="static">
        <Container maxWidth="xl">
          <Toolbar>
            <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, textDecoration: 'none', color: 'white' }}>
              ElectroShop
            </Typography>
            
            <Button color="inherit" component={Link} to="/catalog">Каталог</Button>
            
            <IconButton color="inherit" component={Link} to="/cart">
              <Badge badgeContent={cartItems.length} color="secondary">
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
            
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Button color="inherit" component={Link} to="/admin">
                    Админ
                  </Button>
                )}
                <Button color="inherit" component={Link} to="/profile">
                  {user.name}
                </Button>
                <Button color="inherit" onClick={handleLogout}>
                  Выйти
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" component={Link} to="/login">Войти</Button>
                <Button color="inherit" component={Link} to="/register">Регистрация</Button>
              </>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main">
        {children}
      </Box>

      <Box component="footer" sx={{ bgcolor: 'grey.900', color: 'white', py: 6, mt: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h6" gutterBottom>
            ElectroShop - Интернет-магазин портативной электроники
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <PhoneIcon sx={{ mr: 1 }} />
            <Typography>8 (800) 123-45-67</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <EmailIcon sx={{ mr: 1 }} />
            <Typography>info@electroshop.ru</Typography>
          </Box>
          <Typography variant="body2" color="grey.400">
        
          </Typography>
        </Container>
      </Box>
    </>
  );
};

export default Layout;