import React, { useState } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  Button,
  Box,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const CartPage = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const [shippingAddress, setShippingAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!user) {
      alert('Пожалуйста, войдите в систему для оформления заказа');
      return;
    }

    try {
      const orderData = {
        items: cartItems,
        shipping_address: shippingAddress,
        payment_method: 'card',
        phone: phone || user.phone,
        email: email || user.email
      };

      await api.post('/api/orders', orderData);
      alert('Заказ успешно оформлен!');
      clearCart();
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Ошибка при оформлении заказа');
    }
  };

  if (cartItems.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Корзина пуста
        </Typography>
        <Typography align="center" color="text.secondary">
          Добавьте товары из каталога
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        Корзина покупок
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Товар</TableCell>
                  <TableCell align="center">Цена</TableCell>
                  <TableCell align="center">Количество</TableCell>
                  <TableCell align="right">Сумма</TableCell>
                  <TableCell align="right"></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cartItems.map((item) => (
                  <TableRow key={item.product_id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box
                          component="img"
                          src={item.image || '/placeholder.jpg'}
                          alt={item.name}
                          sx={{ width: 60, height: 60, objectFit: 'contain', mr: 2 }}
                        />
                        <Typography>{item.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      {item.price.toLocaleString('ru-RU')}₽
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconButton
                          size="small"
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <RemoveIcon />
                        </IconButton>
                        <Typography sx={{ mx: 2 }}>{item.quantity}</Typography>
                        <IconButton
                          size="small"
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        >
                          <AddIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {(item.price * item.quantity).toLocaleString('ru-RU')}₽
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={() => removeFromCart(item.product_id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
            <Button onClick={clearCart} color="error">
              Очистить корзину
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Оформление заказа
              </Typography>

              {!user && (
                <Typography color="error" sx={{ mb: 2 }}>
                  Для оформления заказа необходимо войти в систему
                </Typography>
              )}

              <TextField
                fullWidth
                label="Адрес доставки"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                margin="normal"
                required
              />

              <TextField
                fullWidth
                label="Телефон"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                margin="normal"
                required
              />

              <TextField
                fullWidth
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                type="email"
                required
              />

              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  Товары: {total.toLocaleString('ru-RU')}₽
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Доставка: 0₽
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                  Итого: {total.toLocaleString('ru-RU')}₽
                </Typography>
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 3 }}
                onClick={handleCheckout}
                disabled={!user || !shippingAddress || !phone || !email}
              >
                Оформить заказ
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CartPage;

