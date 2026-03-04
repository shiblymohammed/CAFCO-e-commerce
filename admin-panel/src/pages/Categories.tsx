import { useState, useEffect } from 'react';
import apiClient, { extractData } from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ImageUploader from '../components/ImageUploader';
import './Categories.css';

interface Collection {
  id: number;
  name: string;
  slug: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  featured_icon_url: string;
  collection: number;
  collection_name: string;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  product_count: number;
  created_at: string;
}

interface CategoryFormData {
  name: string;
  description: string;
  image_url: string;
  featured_icon_url: string;
  collection: number | '';
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
}

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCollection, setSelectedCollection] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    image_url: '',
    featured_icon_url: '',
    collection: '',
    display_order: 0,
    is_featured: false,
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCollections();
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [selectedCollection]);

  const fetchCollections = async () => {
    try {
      const response = await apiClient.get('/collections/');
      setCollections(extractData<Collection>(response.data));
    } catch (error) {
      console.error('Failed to fetch collections:', error);
      setCollections([]);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const params = selectedCollection ? { collection: selectedCollection } : {};
      const response = await apiClient.get('/categories/', { params });
      setCategories(extractData<Category>(response.data));
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      alert('Failed to load categories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      image_url: '',
      featured_icon_url: '',
      collection: selectedCollection ? parseInt(selectedCollection) : '',
      display_order: 0,
      is_featured: false,
      is_active: true,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      image_url: category.image_url || '',
      featured_icon_url: category.featured_icon_url || '',
      collection: category.collection,
      display_order: category.display_order,
      is_featured: category.is_featured,
      is_active: category.is_active,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`Are you sure you want to delete "${category.name}"?`)) {
      return;
    }

    try {
      await apiClient.delete(`/categories/${category.slug}/`);
      alert('Category deleted successfully');
      fetchCategories();
    } catch (error) {
      console.error('Failed to delete category:', error);
      alert('Failed to delete category');
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }

    if (!formData.collection) {
      errors.collection = 'Collection is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      if (editingCategory) {
        await apiClient.put(`/categories/${editingCategory.slug}/`, formData);
        alert('Category updated successfully');
      } else {
        await apiClient.post('/categories/', formData);
        alert('Category created successfully');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (error: any) {
      console.error('Failed to save category:', error);
      if (error.response?.data) {
        setFormErrors(error.response.data);
      } else {
        alert('Failed to save category');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'collection_name', label: 'Collection' },
    { key: 'description', label: 'Description' },
    { key: 'display_order', label: 'Order' },
    {
      key: 'is_featured',
      label: 'Featured',
      render: (item: Category) => (
        <span className={`status-badge ${item.is_featured ? 'active' : 'inactive'}`}>
          {item.is_featured ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (item: Category) => (
        <span className={`status-badge ${item.is_active ? 'active' : 'inactive'}`}>
          {item.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="categories-page">
      <div className="page-header">
        <h1>Categories Management</h1>
        <div className="header-actions">
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="collection-filter"
          >
            <option value="">All Collections</option>
            {collections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
          <button className="btn-primary" onClick={handleAdd}>
            Add Category
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={categories}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        emptyMessage="No categories found. Create your first category!"
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSubmit} className="category-form">
          <div className="form-group">
            <label htmlFor="name">Name *</label>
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
            <label htmlFor="collection">Collection *</label>
            <select
              id="collection"
              value={formData.collection}
              onChange={(e) =>
                setFormData({ ...formData, collection: parseInt(e.target.value) || '' })
              }
              className={formErrors.collection ? 'error' : ''}
            >
              <option value="">Select a collection</option>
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
            <label>Category Image</label>
            <ImageUploader
              value={formData.image_url}
              onChange={(url) => setFormData({ ...formData, image_url: url })}
            />
            <small className="form-hint">Main category image for category pages</small>
          </div>

          <div className="form-group">
            <label>Featured Icon (SVG/PNG)</label>
            <ImageUploader
              value={formData.featured_icon_url}
              onChange={(url) => setFormData({ ...formData, featured_icon_url: url })}
            />
            <small className="form-hint">Icon displayed in homepage featured categories section</small>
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

          <div className="form-group">
            <label htmlFor="display_order">Display Order</label>
            <input
              type="number"
              id="display_order"
              value={formData.display_order}
              onChange={(e) =>
                setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })
              }
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              />
              <span>Featured (Show on homepage)</span>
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

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;
