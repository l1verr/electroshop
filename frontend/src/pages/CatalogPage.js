import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box
} from '@mui/material';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const CatalogPage = () => {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [brand, setBrand] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [category, search, sort, brand]);

  const fetchProducts = async () => {
    try {
      let url = '/api/products?';
      if (category) url += `category=${category}&`;
      if (search) url += `search=${search}&`;
      if (brand) url += `brand=${brand}&`;
      url += `sort=${sort}`;
      
      const response = await api.get(url);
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

  const brands = [...new Set(products.map(p => p.brand).filter(Boolean))];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        {category ? categories.find(c => c.slug === category)?.name || 'Каталог' : 'Каталог товаров'}
      </Typography>

      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          label="Поиск"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 200 }}
        />
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Сортировка</InputLabel>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} label="Сортировка">
            <MenuItem value="newest">Новинки</MenuItem>
            <MenuItem value="price_asc">Цена: по возрастанию</MenuItem>
            <MenuItem value="price_desc">Цена: по убыванию</MenuItem>
            <MenuItem value="rating">По рейтингу</MenuItem>
          </Select>
        </FormControl>
        {brands.length > 0 && (
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Бренд</InputLabel>
            <Select value={brand} onChange={(e) => setBrand(e.target.value)} label="Бренд">
              <MenuItem value="">Все</MenuItem>
              {brands.map(b => (
                <MenuItem key={b} value={b}>{b}</MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Box>

      {products.length === 0 ? (
        <Typography align="center" color="text.secondary" sx={{ py: 8 }}>
          Товары не найдены
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default CatalogPage;

