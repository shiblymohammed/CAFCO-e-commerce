import { useState, useEffect } from 'react';
import apiClient, { extractData } from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import MultiImageUploader from '../components/MultiImageUploader';
import './Products.css';

interface Collection {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
  collection: number;
}

interface Brand {
  id: number;
  name: string;
}

interface ImageData {
  url: string;
  alt: string;
  order: number;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  dimensions: { length: number; width: number; height: number; unit: string };
  colors: string[];
  materials: string[];
  mrp: string;
  price: string;
  collection: number;
  collection_name: string;
  category: number;
  category_name: string;
  brand: number | null;
  brand_name: string | null;
  images: ImageData[];
  is_bestseller: boolean;
  is_hot_selling: boolean;
  is_active: boolean;
}

interface ProductFormData {
  name: string;
  description: string;
  dimensions: { length: number; width: number; height: number; unit: string };
  colors: string[];
  materials: string[];
  mrp: string;
  price: string;
  stock_quantity: number;
  low_stock_threshold: number;
  collection: number | '';
  category: number | '';
  brand: number | '';
  images: ImageData[];
  is_bestseller: boolean;
  is_hot_selling: boolean;
  is_active: boolean;
}

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCollection, setFilterCollection] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    dimensions: { length: 0, width: 0, height: 0, unit: 'cm' },
    colors: [],
    materials: [],
    mrp: '',
    price: '',
    stock_quantity: 0,
    low_stock_threshold: 5,
    collection: '',
    category: '',
    brand: '',
    images: [],
    is_bestseller: false,
    is_hot_selling: false,
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [colorInput, setColorInput] = useState('');
  const [materialInput, setMaterialInput] = useState('');

  useEffect(() => {
    fetchCollections();
    fetchBrands();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (formData.collection) {
      fetchCategories(formData.collection as number);
    }
  }, [formData.collection]);

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, filterCollection, filterCategory]);

  const fetchCollections = async () => {
    try {
      const response = await apiClient.get('/collections/');
      setCollections(extractData(response.data));
    } catch (error) {
      console.error('Failed to fetch collections:', error);
    }
  };

  const fetchCategories = async (collectionId?: number) => {
    try {
      const params = collectionId ? { collection: collectionId } : {};
      const response = await apiClient.get('/categories/', { params });
      setCategories(extractData(response.data));
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await apiClient.get('/brands/');
      setBrands(extractData(response.data));
    } catch (error) {
      console.error('Failed to fetch brands:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (filterCollection) params.collection = filterCollection;
      if (filterCategory) params.category = filterCategory;
      
      const response = await apiClient.get('/products/', { params });
      setProducts(extractData(response.data));
    } catch (error) {
      console.error('Failed to fetch products:', error);
      alert('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setCurrentStep(1);
    setFormData({
      name: '',
      description: '',
      dimensions: { length: 0, width: 0, height: 0, unit: 'cm' },
      colors: [],
      materials: [],
      mrp: '',
      price: '',
      stock_quantity: 0,
      low_stock_threshold: 5,
      collection: '',
      category: '',
      brand: '',
      images: [],
      is_bestseller: false,
      is_hot_selling: false,
      is_active: true,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setCurrentStep(1);
    setFormData({
      name: product.name,
      description: product.description,
      dimensions: product.dimensions,
      colors: product.colors,
      materials: product.materials,
      mrp: product.mrp,
      price: product.price,
      stock_quantity: (product as any).stock_quantity || 0,
      low_stock_threshold: (product as any).low_stock_threshold || 5,
      collection: product.collection,
      category: product.category,
      brand: product.brand || '',
      images: product.images,
      is_bestseller: product.is_bestseller,
      is_hot_selling: product.is_hot_selling,
      is_active: product.is_active,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }

    try {
      await apiClient.delete(`/products/${product.slug}/`);
      alert('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      console.error('Failed to delete product:', error);
      alert('Failed to delete product');
    }
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.name.trim()) errors.name = 'Name is required';
      if (!formData.description.trim()) errors.description = 'Description is required';
      if (!formData.collection) errors.collection = 'Collection is required';
      if (!formData.category) errors.category = 'Category is required';
    } else if (step === 2) {
      if (formData.images.length === 0) errors.images = 'At least one image is required';
    } else if (step === 3) {
      if (!formData.mrp || parseFloat(formData.mrp) <= 0) errors.mrp = 'Valid MRP is required';
      if (!formData.price || parseFloat(formData.price) <= 0) errors.price = 'Valid price is required';
      if (parseFloat(formData.price) > parseFloat(formData.mrp)) {
        errors.price = 'Price cannot be greater than MRP';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    console.log('handleNext called, current step:', currentStep);
    if (validateStep(currentStep)) {
      console.log('Validation passed, moving to step:', currentStep + 1);
      setCurrentStep(prev => prev + 1);
    } else {
      console.log('Validation failed');
    }
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
    setFormErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleSubmit called, current step:', currentStep);

    // Only submit if we're on the last step
    if (currentStep < 4) {
      console.log('Not on last step, calling handleNext instead');
      handleNext();
      return;
    }

    console.log('On last step, proceeding with submit');

    if (!validateStep(currentStep)) {
      return;
    }

    setSubmitting(true);

    try {
      const submitData = {
        ...formData,
        brand: formData.brand || null,
      };

      if (editingProduct) {
        await apiClient.put(`/products/${editingProduct.slug}/`, submitData);
        alert('Product updated successfully');
      } else {
        await apiClient.post('/products/', submitData);
        alert('Product created successfully');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (error: any) {
      console.error('Failed to save product:', error);
      if (error.response?.data) {
        setFormErrors(error.response.data);
      } else {
        alert('Failed to save product');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const addColor = () => {
    if (colorInput.trim() && !formData.colors.includes(colorInput.trim())) {
      setFormData({ ...formData, colors: [...formData.colors, colorInput.trim()] });
      setColorInput('');
    }
  };

  const removeColor = (color: string) => {
    setFormData({ ...formData, colors: formData.colors.filter((c) => c !== color) });
  };

  const addMaterial = () => {
    if (materialInput.trim() && !formData.materials.includes(materialInput.trim())) {
      setFormData({ ...formData, materials: [...formData.materials, materialInput.trim()] });
      setMaterialInput('');
    }
  };

  const removeMaterial = (material: string) => {
    setFormData({ ...formData, materials: formData.materials.filter((m) => m !== material) });
  };

  const columns = [
    {
      key: 'images',
      label: 'Image',
      render: (item: Product) => (
        <img
          src={item.images[0]?.url || ''}
          alt={item.name}
          className="product-thumbnail"
        />
      ),
    },
    { key: 'name', label: 'Name' },
    { key: 'collection_name', label: 'Collection' },
    { key: 'category_name', label: 'Category' },
    {
      key: 'price',
      label: 'Price',
      render: (item: Product) => `₹${item.price}`,
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (item: Product) => {
        const stock = (item as any).stock_quantity || 0;
        const threshold = (item as any).low_stock_threshold || 5;
        const isLowStock = stock > 0 && stock <= threshold;
        const isOutOfStock = stock === 0;
        
        return (
          <span style={{
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            backgroundColor: isOutOfStock ? '#f8d7da' : isLowStock ? '#fff3cd' : '#d4edda',
            color: isOutOfStock ? '#721c24' : isLowStock ? '#856404' : '#155724'
          }}>
            {stock} {isOutOfStock ? '(Out)' : isLowStock ? '(Low)' : ''}
          </span>
        );
      },
    },
    {
      key: 'flags',
      label: 'Flags',
      render: (item: Product) => (
        <div className="product-flags">
          {item.is_bestseller && <span className="flag-badge bestseller">Bestseller</span>}
          {item.is_hot_selling && <span className="flag-badge hot">Hot</span>}
        </div>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (item: Product) => (
        <span className={`status-badge ${item.is_active ? 'active' : 'inactive'}`}>
          {item.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="products-page">
      <div className="page-header">
        <h1>Products Management</h1>
        <button className="btn-primary" onClick={handleAdd}>
          Add Product
        </button>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={filterCollection}
          onChange={(e) => {
            setFilterCollection(e.target.value);
            setFilterCategory('');
          }}
          className="filter-select"
        >
          <option value="">All Collections</option>
          {collections.map((collection) => (
            <option key={collection.id} value={collection.id}>
              {collection.name}
            </option>
          ))}
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {categories
            .filter((cat) => !filterCollection || cat.collection === parseInt(filterCollection))
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        emptyMessage="No products found. Create your first product!"
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        size="large"
      >
        <div className="product-form-steps">
          <div className="steps-indicator">
            <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1. Basic Info</div>
            <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2. Images</div>
            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3. Pricing & Stock</div>
            <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>4. Attributes</div>
          </div>

          <form 
            onSubmit={handleSubmit} 
            onKeyDown={(e) => {
              // Prevent Enter key from submitting form on steps 1-3
              if (e.key === 'Enter' && currentStep < 4) {
                e.preventDefault();
                handleNext();
              }
            }}
            className="product-form"
          >
            {currentStep === 1 && (
              <div className="form-step">
                <div className="form-group">
                  <label htmlFor="name">Product Name *</label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={formErrors.name ? 'error' : ''}
                  />
                  {formErrors.name && <span className="error-message">{formErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description *</label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className={formErrors.description ? 'error' : ''}
                  />
                  {formErrors.description && (
                    <span className="error-message">{formErrors.description}</span>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="collection">Collection *</label>
                    <select
                      id="collection"
                      value={formData.collection}
                      onChange={(e) => {
                        const collectionId = parseInt(e.target.value) || '';
                        setFormData({ ...formData, collection: collectionId, category: '' });
                      }}
                      className={formErrors.collection ? 'error' : ''}
                    >
                      <option value="">Select collection</option>
                      {collections.map((collection) => (
                        <option key={collection.id} value={collection.id}>
                          {collection.name}
                        </option>
                      ))}
                    </select>
                    {formErrors.collection && (
                      <span className="error-message">{formErrors.collection}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="category">Category *</label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: parseInt(e.target.value) || '' })
                      }
                      className={formErrors.category ? 'error' : ''}
                      disabled={!formData.collection}
                    >
                      <option value="">Select category</option>
                      {categories
                        .filter((cat) => cat.collection === formData.collection)
                        .map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                    </select>
                    {formErrors.category && (
                      <span className="error-message">{formErrors.category}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="brand">Brand (Optional)</label>
                  <select
                    id="brand"
                    value={formData.brand}
                    onChange={(e) =>
                      setFormData({ ...formData, brand: parseInt(e.target.value) || '' })
                    }
                  >
                    <option value="">No brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="form-step">
                <MultiImageUploader
                  label="Product Images *"
                  value={formData.images}
                  onChange={(images) => setFormData({ ...formData, images })}
                  error={formErrors.images}
                />
              </div>
            )}

            {currentStep === 3 && (
              <div className="form-step">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="mrp">MRP (₹) *</label>
                    <input
                      type="number"
                      id="mrp"
                      step="0.01"
                      value={formData.mrp}
                      onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                      className={formErrors.mrp ? 'error' : ''}
                    />
                    {formErrors.mrp && <span className="error-message">{formErrors.mrp}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="price">Selling Price (₹) *</label>
                    <input
                      type="number"
                      id="price"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className={formErrors.price ? 'error' : ''}
                    />
                    {formErrors.price && <span className="error-message">{formErrors.price}</span>}
                  </div>
                </div>

                {formData.mrp && formData.price && (
                  <div className="price-info">
                    Discount:{' '}
                    {(
                      ((parseFloat(formData.mrp) - parseFloat(formData.price)) /
                        parseFloat(formData.mrp)) *
                      100
                    ).toFixed(1)}
                    %
                  </div>
                )}

                <div className="form-row" style={{ marginTop: '20px' }}>
                  <div className="form-group">
                    <label htmlFor="stock_quantity">Stock Quantity *</label>
                    <input
                      type="number"
                      id="stock_quantity"
                      min="0"
                      value={formData.stock_quantity}
                      onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value) || 0 })}
                      className={formErrors.stock_quantity ? 'error' : ''}
                    />
                    {formErrors.stock_quantity && <span className="error-message">{formErrors.stock_quantity}</span>}
                    <small style={{ color: '#666', display: 'block', marginTop: '4px' }}>
                      Available units in stock
                    </small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="low_stock_threshold">Low Stock Alert</label>
                    <input
                      type="number"
                      id="low_stock_threshold"
                      min="0"
                      value={formData.low_stock_threshold}
                      onChange={(e) => setFormData({ ...formData, low_stock_threshold: parseInt(e.target.value) || 5 })}
                    />
                    <small style={{ color: '#666', display: 'block', marginTop: '4px' }}>
                      Alert when stock falls below this number
                    </small>
                  </div>
                </div>

                {formData.stock_quantity > 0 && formData.stock_quantity <= formData.low_stock_threshold && (
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#fff3cd', 
                    border: '1px solid #ffc107', 
                    borderRadius: '4px',
                    marginTop: '12px',
                    color: '#856404'
                  }}>
                    ⚠️ Low stock warning: Stock is at or below the threshold
                  </div>
                )}

                {formData.stock_quantity === 0 && (
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#f8d7da', 
                    border: '1px solid #f5c6cb', 
                    borderRadius: '4px',
                    marginTop: '12px',
                    color: '#721c24'
                  }}>
                    ❌ Out of stock: This product will not be available for purchase
                  </div>
                )}
              </div>
            )}

            {currentStep === 4 && (
              <div className="form-step">
                <div className="form-group">
                  <label>Dimensions</label>
                  <div className="dimensions-group">
                    <input
                      type="number"
                      placeholder="Length"
                      value={formData.dimensions.length}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dimensions: {
                            ...formData.dimensions,
                            length: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                    />
                    <input
                      type="number"
                      placeholder="Width"
                      value={formData.dimensions.width}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dimensions: {
                            ...formData.dimensions,
                            width: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                    />
                    <input
                      type="number"
                      placeholder="Height"
                      value={formData.dimensions.height}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dimensions: {
                            ...formData.dimensions,
                            height: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                    />
                    <select
                      value={formData.dimensions.unit}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dimensions: { ...formData.dimensions, unit: e.target.value },
                        })
                      }
                    >
                      <option value="cm">cm</option>
                      <option value="inch">inch</option>
                      <option value="m">m</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Colors</label>
                  <div className="tag-input-group">
                    <input
                      type="text"
                      value={colorInput}
                      onChange={(e) => setColorInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                      placeholder="Add color"
                    />
                    <button type="button" onClick={addColor} className="btn-add-tag">
                      Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.colors.map((color) => (
                      <span key={color} className="tag">
                        {color}
                        <button type="button" onClick={() => removeColor(color)}>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Materials</label>
                  <div className="tag-input-group">
                    <input
                      type="text"
                      value={materialInput}
                      onChange={(e) => setMaterialInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === 'Enter' && (e.preventDefault(), addMaterial())
                      }
                      placeholder="Add material"
                    />
                    <button type="button" onClick={addMaterial} className="btn-add-tag">
                      Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.materials.map((material) => (
                      <span key={material} className="tag">
                        {material}
                        <button type="button" onClick={() => removeMaterial(material)}>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.is_bestseller}
                      onChange={(e) => setFormData({ ...formData, is_bestseller: e.target.checked })}
                    />
                    <span>Mark as Bestseller</span>
                  </label>
                </div>

                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.is_hot_selling}
                      onChange={(e) =>
                        setFormData({ ...formData, is_hot_selling: e.target.checked })
                      }
                    />
                    <span>Mark as Hot Selling</span>
                  </label>
                </div>

                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    />
                    <span>Active</span>
                  </label>
                </div>
              </div>
            )}

            <div className="form-actions">
              {currentStep > 1 && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handlePrevious}
                  disabled={submitting}
                >
                  Previous
                </button>
              )}
              {currentStep < 4 ? (
                <button 
                  type="button" 
                  className="btn-primary" 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleNext(e);
                  }}
                >
                  Next
                </button>
              ) : (
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
                </button>
              )}
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default Products;
