# Inventory Management System

## Overview
The inventory management system tracks product stock quantities and automatically reduces stock when orders are delivered.

## Features

### 1. Stock Quantity Tracking
- Each product has a `stock_quantity` field
- Tracks available units in stock
- Displayed in admin panel with color-coded indicators

### 2. Low Stock Alerts
- Configurable `low_stock_threshold` per product (default: 5 units)
- Visual warnings when stock falls below threshold
- Color-coded badges:
  - 🟢 **Green**: Normal stock (above threshold)
  - 🟡 **Yellow**: Low stock (at or below threshold)
  - 🔴 **Red**: Out of stock (0 units)

### 3. Automatic Stock Reduction
- Stock is automatically reduced when order status changes to "delivered"
- Triggered by Django signal on OrderTracking creation
- Reduces stock for each product in the order by the ordered quantity
- Logs all stock changes for audit trail

## Database Changes

### Product Model Updates
```python
# New fields added to Product model
stock_quantity = models.IntegerField(default=0)
low_stock_threshold = models.IntegerField(default=5)

# New properties
@property
def is_in_stock(self):
    return self.stock_quantity > 0

@property
def is_low_stock(self):
    return 0 < self.stock_quantity <= self.low_stock_threshold

# New methods
def reduce_stock(self, quantity):
    """Reduce stock quantity"""
    if self.stock_quantity >= quantity:
        self.stock_quantity -= quantity
        self.save(update_fields=['stock_quantity'])
        return True
    return False

def increase_stock(self, quantity):
    """Increase stock quantity"""
    self.stock_quantity += quantity
    self.save(update_fields=['stock_quantity'])
```

### Migration
Run the migration to add stock fields:
```bash
cd backend
python manage.py migrate products
```

## Admin Panel Changes

### Product Form (Step 3: Pricing & Stock)
- **Stock Quantity**: Input field for available units
- **Low Stock Threshold**: Alert threshold configuration
- **Visual Indicators**:
  - Low stock warning (yellow) when at or below threshold
  - Out of stock alert (red) when quantity is 0

### Products Table
- New "Stock" column with color-coded badges
- Shows current stock quantity
- Displays status: (Out), (Low), or normal

## API Changes

### ProductAdminSerializer
New fields included in admin API responses:
```json
{
  "stock_quantity": 10,
  "low_stock_threshold": 5,
  "is_in_stock": true,
  "is_low_stock": false
}
```

## Order Processing Flow

### When Order is Delivered:
1. Staff updates order status to "delivered" in admin panel
2. OrderTracking record is created with stage="delivered"
3. Django signal `reduce_stock_on_delivery` is triggered
4. For each order item:
   - Product stock is reduced by ordered quantity
   - Success/failure is logged
5. If stock is insufficient, warning is logged but order completes

### Example Log Output:
```
INFO: Reduced stock for product "Modern Sofa" (ID: 123) by 2. New stock: 8
INFO: Stock reduction completed for order ORD-ABC123
WARNING: Failed to reduce stock for product "Dining Table" (ID: 456). 
         Insufficient stock. Current: 1, Requested: 2
```

## Usage Guide

### Adding/Editing Products:
1. Navigate to Products page in admin panel
2. Click "Add Product" or edit existing product
3. Fill in basic info (Step 1)
4. Upload images (Step 2)
5. **Set pricing and stock (Step 3)**:
   - Enter MRP and selling price
   - **Enter stock quantity** (required)
   - Set low stock threshold (optional, default: 5)
   - Review stock status indicators
6. Configure attributes (Step 4)
7. Save product

### Monitoring Stock:
- View stock levels in Products table
- Color-coded badges show stock status at a glance
- Filter/sort products by stock level (future enhancement)

### Restocking:
- Edit product and update stock_quantity field
- Stock can be increased or decreased manually
- Changes are logged in system

## Best Practices

1. **Set Appropriate Thresholds**:
   - High-demand items: Higher threshold (10-20 units)
   - Slow-moving items: Lower threshold (3-5 units)

2. **Regular Stock Audits**:
   - Periodically verify physical stock matches system
   - Adjust quantities as needed

3. **Monitor Low Stock Alerts**:
   - Check for yellow badges regularly
   - Reorder before stock runs out

4. **Handle Out of Stock**:
   - Products with 0 stock should be marked inactive or restocked
   - Consider hiding out-of-stock products from customer portal

## Future Enhancements

- [ ] Stock history tracking
- [ ] Automatic reorder notifications
- [ ] Bulk stock update
- [ ] Stock reports and analytics
- [ ] Reserve stock on order placement (before delivery)
- [ ] Stock adjustment reasons/notes
- [ ] Multi-warehouse support
- [ ] Stock forecasting

## Troubleshooting

### Stock Not Reducing:
1. Check if order status is "delivered"
2. Verify signal is registered in apps.py
3. Check logs for errors
4. Ensure migration was run

### Negative Stock:
- System prevents negative stock in `reduce_stock()` method
- If negative stock occurs, check for manual database edits
- Review order processing logs

### Stock Mismatch:
- Compare system stock with physical inventory
- Check order history for discrepancies
- Review stock adjustment logs
- Manually correct if needed

## Technical Details

### Signal Handler Location:
`backend/orders/signals.py`

### Migration File:
`backend/products/migrations/0002_add_stock_quantity.py`

### Admin Panel Component:
`admin-panel/src/pages/Products.tsx`

### API Serializer:
`backend/products/serializers.py` - `ProductAdminSerializer`
