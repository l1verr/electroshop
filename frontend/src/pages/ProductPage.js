import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  Button,
  Box,
  Rating,
  Card,
  CardContent,
  TextField,
  Divider
} from '@mui/material';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const ProductPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/api/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.image
    });
  };

  const handleSubmitReview = async () => {
    if (!user) {
      alert('Необходимо войти в систему для добавления отзыва');
      return;
    }

    try {
      // Здесь будет запрос к API для добавления отзыва
      alert('Отзыв добавлен');
      setReviewComment('');
      setReviewRating(5);
      fetchProduct();
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography align="center">Загрузка...</Typography>
      </Container>
    );
  }

  const specifications = product.specifications ? JSON.parse(product.specifications) : {};

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Box
            component="img"
            src={product.image || '/placeholder.jpg'}
            alt={product.name}
            sx={{ width: '100%', objectFit: 'contain', maxHeight: 500 }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="h4" gutterBottom>
            {product.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Rating value={product.rating} readOnly />
            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
              ({product.rating})
            </Typography>
          </Box>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            {product.brand}
          </Typography>
          {product.old_price && (
            <Typography
              variant="h6"
              sx={{ textDecoration: 'line-through', color: 'text.secondary', mb: 1 }}
            >
              {product.old_price.toLocaleString('ru-RU')}₽
            </Typography>
          )}
          <Typography variant="h3" color="primary" gutterBottom>
            {product.price.toLocaleString('ru-RU')}₽
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            {product.description}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              type="number"
              label="Количество"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              inputProps={{ min: 1, max: product.stock }}
              sx={{ width: 120 }}
            />
            <Button
              variant="contained"
              size="large"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              sx={{ flexGrow: 1 }}
            >
              В корзину
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      <Typography variant="h5" gutterBottom>
        Характеристики
      </Typography>
      <Card sx={{ mb: 4 }}>
        <CardContent>
          {Object.entries(specifications).map(([key, value]) => (
            <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {key}:
              </Typography>
              <Typography variant="body2">{value}</Typography>
            </Box>
          ))}
        </CardContent>
      </Card>

      <Typography variant="h5" gutterBottom>
        Отзывы
      </Typography>
      {user && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Добавить отзыв
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Rating
                value={reviewRating}
                onChange={(e, newValue) => setReviewRating(newValue)}
              />
            </Box>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Комментарий"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Button variant="contained" onClick={handleSubmitReview}>
              Отправить
            </Button>
          </CardContent>
        </Card>
      )}
      {product.reviews && product.reviews.length > 0 ? (
        product.reviews.map((review) => (
          <Card key={review.id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle1">{review.user_name || 'Аноним'}</Typography>
                <Rating value={review.rating} readOnly size="small" />
              </Box>
              <Typography variant="body2">{review.comment}</Typography>
            </CardContent>
          </Card>
        ))
      ) : (
        <Typography color="text.secondary">Отзывов пока нет</Typography>
      )}
    </Container>
  );
};

export default ProductPage;

