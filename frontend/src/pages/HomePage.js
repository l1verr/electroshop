import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Chip,
  Rating,
  TextField,
  InputAdornment
} from '@mui/material';
import { Link } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import { FaMobileAlt, FaTabletAlt, FaHeadphones, FaLaptop, FaClock, FaMusic, FaPlug } from 'react-icons/fa';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const categoryIcons = {
  smartphones: FaMobileAlt,
  tablets: FaTabletAlt,
  headphones: FaHeadphones,
  laptops: FaLaptop,
  smartwatches: FaClock,
  speakers: FaMusic,
  accessories: FaPlug,
};

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/api/products?sort=rating&limit=8');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  return (
    <Container maxWidth="xl">
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: 8,
          borderRadius: 2,
          textAlign: 'center',
          mb: 6,
          backgroundImage: 'linear-gradient(45deg, #1976d2 30%, #21CBF3 90%)'
        }}
      >
        <Typography variant="h2" component="h1" gutterBottom>
          Электроника нового поколения
        </Typography>
        <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
          Смартфоны, планшеты, ноутбуки и гаджеты по лучшим ценам
        </Typography>
        
        <TextField
          variant="outlined"
          placeholder="Поиск товаров..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            bgcolor: 'white',
            borderRadius: 1,
            width: '60%',
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: 'transparent',
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Categories */}
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Категории
      </Typography>
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {categories.map((category) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={category.id}>
            <Card
              component={Link}
              to={`/catalog/${category.slug}`}
              sx={{
                textDecoration: 'none',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                p: 2,
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  mb: 2,
                  borderRadius: '50%',
                  bgcolor: 'grey.200',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main',
                }}
              >
                {(() => {
                  const Icon = categoryIcons[category.slug] || FaPlug;
                  return <Icon size={32} />;
                })()}
              </Box>
              <Typography align="center">{category.name}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Popular Products */}
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Популярные товары
      </Typography>
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {products.map((product) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
            <ProductCard product={product} />
          </Grid>
        ))}
      </Grid>

      {/* Promo Banner */}
      <Card sx={{ mb: 6, bgcolor: 'secondary.main', color: 'white' }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            🔥 Горячая распродажа!
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Скидки до 30% на всю технику Apple. Только до конца месяца!
          </Typography>
          <Button
            variant="contained"
            color="primary"
            component={Link}
            to="/catalog"
            sx={{ bgcolor: 'white', color: 'secondary.main', '&:hover': { bgcolor: 'grey.100' } }}
          >
            Смотреть акции
          </Button>
        </CardContent>
      </Card>

      {/* Features */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom color="primary">
              🚚 Быстрая доставка
            </Typography>
            <Typography>
              Доставка по всей России за 2-7 дней. Бесплатная доставка при заказе от 10 000₽
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom color="primary">
              ✅ Гарантия качества
            </Typography>
            <Typography>
              Все товары сертифицированы. Гарантия от производителя 1-2 года.
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom color="primary">
              💳 Удобная оплата
            </Typography>
            <Typography>
              Оплата картой, наличными или в кредит. Безопасные платежи.
            </Typography>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default HomePage;

