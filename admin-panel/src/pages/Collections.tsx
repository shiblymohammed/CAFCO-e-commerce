import { useState, useEffect } from 'react';
import apiClient, { extractData } from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ImageUploader from '../components/ImageUploader';
import './Collections.css';

interface Collection {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  image_url: string;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  product_count: number;
  created_at: string;
}

interface CollectionFormData {
  name: string;
  subtitle: string;
  description: string;
  image_url: string;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
}

const Collections = () => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [formData, setFormData] = useState<CollectionFormData>({
    name: '',
    description: '',
    image_url: '',
    display_order: 0,
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/collections/');
      setCollections(extractData<Collection>(response.data));
    } catch (error) {
      console.error('Failed to fetch collections:', error);
      alert('Failed to load collections');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCollection(null);
    setFormData({
      name: '',
      subtitle: '',
      description: '',
      image_url: '',
      display_order: 0,
      is_featured: false,
      is_active: true,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (collection: Collection) => {
    setEditingCollection(collection);
    setFormData({
      name: collection.name,
      subtitle: collection.subtitle,
      description: collection.description,
      image_url: collection.image_url,
      display_order: collection.display_order,
      is_featured: collection.is_featured,
      is_active: collection.is_active,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (collection: Collection) => {
    if (!window.confirm(`Are you sure you want to delete "${collection.name}"?`)) {
      return;
    }

    try {
      await apiClient.delete(`/collections/${collection.slug}/`);
      alert('Collection deleted successfully');
      fetchCollections();
    } catch (error) {
      console.error('Failed to delete collection:', error);
      alert('Failed to delete collection');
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

    if (!formData.image_url.trim()) {
      errors.image_url = 'Image is required';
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
      if (editingCollection) {
        await apiClient.put(`/collections/${editingCollection.slug}/`, formData);
        alert('Collection updated successfully');
      } else {
        await apiClient.post('/collections/', formData);
        alert('Collection created successfully');
      }
      setIsModalOpen(false);
      fetchCollections();
    } catch (error: any) {
      console.error('Failed to save collection:', error);
      if (error.response?.data) {
        setFormErrors(error.response.data);
      } else {
        alert('Failed to save collection');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'image_url',
      label: 'Image',
      render: (item: Collection) => (
        <img src={item.image_url} alt={item.name} className="collection-thumbnail" />
      ),
    },
    { key: 'name', label: 'Name' },
    { key: 'subtitle', label: 'Subtitle' },
    { 
      key: 'description', 
      label: 'Description',
      render: (item: Collection) => (
        <span className="truncate-text">{item.description}</span>
      ),
    },
    { key: 'display_order', label: 'Order' },
    { key: 'product_count', label: 'Products' },
    {
      key: 'is_featured',
      label: 'Featured',
      render: (item: Collection) => (
        <span className={`status-badge ${item.is_featured ? 'featured' : 'regular'}`}>
          {item.is_featured ? 'Featured' : 'Regular'}
        </span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (item: Collection) => (
        <span className={`status-badge ${item.is_active ? 'active' : 'inactive'}`}>
          {item.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="collections-page">
      <div className="page-header">
        <h1>Collections Management</h1>
        <button className="btn-primary" onClick={handleAdd}>
          Add Collection
        </button>
      </div>

      <DataTable
        columns={columns}
        data={collections}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        emptyMessage="No collections found. Create your first collection!"
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCollection ? 'Edit Collection' : 'Add Collection'}
      >
        <form onSubmit={handleSubmit} className="collection-form">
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
            <label htmlFor="subtitle">Subtitle</label>
            <input
              type="text"
              id="subtitle"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              placeholder="Short tagline for the collection"
              className={formErrors.subtitle ? 'error' : ''}
            />
            {formErrors.subtitle && <span className="error-message">{formErrors.subtitle}</span>}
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

          <ImageUploader
            label="Collection Image *"
            value={formData.image_url}
            onChange={(url) => setFormData({ ...formData, image_url: url })}
            error={formErrors.image_url}
          />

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
              <span>Featured Collection</span>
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
              {submitting ? 'Saving...' : editingCollection ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Collections;
