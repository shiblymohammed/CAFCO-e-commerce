# Requirements Document

## Introduction

cafcohome.com is a small-scale furniture eCommerce platform that provides an elegant browsing experience where users can explore furniture collections, add items to cart, and receive personalized quotations via WhatsApp instead of viewing prices online. The system consists of a customer-facing Next.js frontend, a React-based admin panel, and a Django REST Framework backend with WhatsApp integration for quotations and order tracking notifications.

## Glossary

- **Customer_Portal**: The Next.js-based frontend application where end users browse and select furniture products
- **Admin_Panel**: The React + Vite application used by administrators and staff to manage products, orders, and users
- **Backend_API**: The Django REST Framework service that handles business logic, data persistence, and external integrations
- **WhatsApp_Service**: The Meta WhatsApp Cloud API integration for sending quotations and order updates
- **Auth_Service**: Firebase-based authentication system using OTP verification
- **Media_Storage**: Cloudinary service for storing and serving product images
- **Database**: PostgreSQL database for persisting application data
- **Cart**: Temporary storage of selected products before checkout
- **Quotation**: Price estimate sent to customer via WhatsApp after checkout
- **Order_Stage**: One of four tracking states (Order Received, Processing, Shipped, Delivered)
- **Collection**: Top-level product grouping (e.g., Living, Dining, Bedroom)
- **Category**: Product type within a collection (e.g., Sofas, Chairs, Tables)
- **Brand**: Furniture manufacturer or brand identity
- **Offer**: Discount promotion applicable to products, collections, categories, or brands
- **Staff_User**: Limited-access user who can only update order statuses
- **Admin_User**: Full-access user with complete system management capabilities

## Requirements

### Requirement 1: User Authentication and Registration

**User Story:** As a customer, I want to register and login using my phone number with OTP verification, so that I can securely access my cart and order history without remembering passwords.

#### Acceptance Criteria

1. WHEN a customer enters their phone number on the registration page, THE Customer_Portal SHALL send the phone number to Auth_Service for OTP generation
2. WHEN Auth_Service generates an OTP, THE Customer_Portal SHALL display an OTP input field within 3 seconds
3. WHEN a customer enters a valid OTP, THE Auth_Service SHALL verify the OTP and create an authenticated session
4. WHEN OTP verification succeeds, THE Customer_Portal SHALL prompt the customer to enter their name and delivery address
5. WHEN a customer completes profile setup, THE Backend_API SHALL store the customer profile in the Database

### Requirement 2: Product Browsing and Discovery

**User Story:** As a customer, I want to browse furniture by collections, categories, and brands with filtering options, so that I can easily find products that match my preferences.

#### Acceptance Criteria

1. WHEN a customer visits the home page, THE Customer_Portal SHALL display hero banner, collections, categories, popular products, hot selling products, offers section, and brand section
2. WHEN a customer selects a collection, THE Customer_Portal SHALL display all products within that collection with server-side rendering for SEO
3. WHEN a customer applies filters for material, color, or brand, THE Customer_Portal SHALL display only products matching all selected filter criteria
4. WHEN a customer selects a sorting option, THE Customer_Portal SHALL reorder products according to the selected criteria (newest, featured)
5. THE Customer_Portal SHALL display product images from Media_Storage with lazy loading and WebP format optimization

### Requirement 3: Product Detail and Cart Management

**User Story:** As a customer, I want to view detailed product information and add items to my cart without seeing prices, so that I can request a quotation for my selected items.

#### Acceptance Criteria

1. WHEN a customer views a product detail page, THE Customer_Portal SHALL display product images, dimensions, colors, description, and related products without displaying price
2. WHEN a customer clicks "Add to Cart", THE Customer_Portal SHALL add the product to the Cart and display a confirmation message within 1 second
3. WHEN a customer views their cart, THE Customer_Portal SHALL display all added products with options to adjust quantities or remove items
4. WHEN a customer removes a product from cart, THE Customer_Portal SHALL update the cart display within 1 second
5. THE Customer_Portal SHALL persist cart data in browser storage until checkout or manual clearing

### Requirement 4: Checkout and Quotation Request

**User Story:** As a customer, I want to submit my cart for a quotation with my contact details, so that I can receive pricing information and proceed with my purchase via WhatsApp.

#### Acceptance Criteria

1. WHEN a customer initiates checkout, THE Customer_Portal SHALL display a form requesting delivery address and phone number confirmation
2. WHEN a customer submits the checkout form, THE Backend_API SHALL create an order record in the Database with status "Order Received"
3. WHEN an order is created, THE Backend_API SHALL trigger WhatsApp_Service to send a quotation message to the customer
4. WHEN WhatsApp_Service sends a quotation, THE message SHALL include product names, images from Media_Storage, individual prices, total quotation amount, and a custom greeting message
5. WHEN an order is created, THE Backend_API SHALL notify Admin_Panel users of the new order within 5 seconds

### Requirement 5: Order Tracking and Notifications

**User Story:** As a customer, I want to track my order status and receive WhatsApp notifications for each progress update, so that I stay informed about my delivery timeline.

#### Acceptance Criteria

1. WHEN a customer accesses the order tracking page, THE Customer_Portal SHALL display the current Order_Stage with visual indicators for all four stages
2. WHEN staff or admin updates an order to a new Order_Stage, THE Backend_API SHALL update the order status in the Database
3. WHEN an order status changes, THE Backend_API SHALL trigger WhatsApp_Service to send a tracking update message to the customer within 10 seconds
4. WHEN WhatsApp_Service sends a tracking update, THE message SHALL include the order number and the new Order_Stage description
5. THE Customer_Portal SHALL display order history showing all past orders with their current stages

### Requirement 6: Admin Authentication and Authorization

**User Story:** As an admin, I want to login with username and password and manage staff accounts with limited permissions, so that I can control system access appropriately.

#### Acceptance Criteria

1. WHEN an admin enters valid credentials on the Admin_Panel login page, THE Backend_API SHALL authenticate the user and create an admin session
2. WHEN a staff user enters valid credentials, THE Backend_API SHALL authenticate the user and create a staff session with limited permissions
3. WHEN an admin creates a staff account, THE Backend_API SHALL store staff credentials with name, password hash, and phone number in the Database
4. WHEN a staff user attempts to access admin-only features, THE Admin_Panel SHALL deny access and display an authorization error message
5. THE Admin_Panel SHALL allow staff users to view and update order statuses only

### Requirement 7: Product and Catalog Management

**User Story:** As an admin, I want to manage collections, categories, brands, and products with images and attributes, so that customers can browse an up-to-date furniture catalog.

#### Acceptance Criteria

1. WHEN an admin creates a collection, THE Backend_API SHALL store the collection name, description, and image URL in the Database
2. WHEN an admin creates a category, THE Backend_API SHALL associate the category with a parent collection in the Database
3. WHEN an admin creates a brand, THE Backend_API SHALL store the brand name, logo URL, and description in the Database
4. WHEN an admin creates a product, THE Backend_API SHALL store product name, description, dimensions, colors, brand reference, MRP, price, and multiple image URLs from Media_Storage
5. WHEN an admin uploads a product image, THE Admin_Panel SHALL upload the image to Media_Storage and store the returned URL in the Database

### Requirement 8: Offer and Promotion Management

**User Story:** As an admin, I want to create and manage discount offers applicable to products, collections, categories, or brands, so that I can run promotional campaigns.

#### Acceptance Criteria

1. WHEN an admin creates an offer, THE Backend_API SHALL store the offer name, discount percentage, and applicability scope in the Database
2. WHEN an admin applies an offer to specific products, THE Backend_API SHALL create associations between the offer and selected products
3. WHEN an admin applies an offer to a collection, THE Backend_API SHALL associate the offer with all products in that collection
4. WHEN an admin applies an offer to a category, THE Backend_API SHALL associate the offer with all products in that category
5. WHEN an admin applies an offer to a brand, THE Backend_API SHALL associate the offer with all products of that brand

### Requirement 9: Order Management and Assignment

**User Story:** As an admin, I want to view all orders, assign them to staff, and track their progress through four stages, so that I can ensure timely order fulfillment.

#### Acceptance Criteria

1. WHEN an admin views the orders page, THE Admin_Panel SHALL display all orders with customer details, products, and current Order_Stage
2. WHEN an admin assigns an order to a staff member, THE Backend_API SHALL update the order assignment in the Database
3. WHEN staff or admin updates an order stage, THE Admin_Panel SHALL display a checklist interface for the four stages (Order Received, Processing, Shipped, Delivered)
4. WHEN an order stage is updated, THE Backend_API SHALL automatically trigger WhatsApp_Service to notify the customer
5. THE Admin_Panel SHALL allow filtering orders by status, date range, and assigned staff member

### Requirement 10: User Management

**User Story:** As an admin, I want to view registered customers and manage their accounts, so that I can handle customer support and security issues.

#### Acceptance Criteria

1. WHEN an admin views the users page, THE Admin_Panel SHALL display all registered customers with name, phone number, and registration date
2. WHEN an admin blocks a user, THE Backend_API SHALL update the user status in the Database to blocked
3. WHEN a blocked user attempts to login, THE Auth_Service SHALL deny authentication and display an account blocked message
4. WHEN an admin deletes a user, THE Backend_API SHALL remove the user record from the Database
5. THE Admin_Panel SHALL display user order history when viewing individual user details

### Requirement 11: SEO Optimization and Performance

**User Story:** As a business owner, I want the website to be optimized for search engines with fast loading times, so that potential customers can discover our products through organic search.

#### Acceptance Criteria

1. WHEN a search engine crawler accesses any product page, THE Customer_Portal SHALL serve server-side rendered HTML with complete product metadata
2. WHEN a page loads, THE Customer_Portal SHALL generate dynamic meta tags including title, description, and Open Graph tags specific to the page content
3. WHEN the Customer_Portal builds, THE system SHALL generate a sitemap.xml file containing all product, collection, category, and blog URLs
4. WHEN a product page loads, THE Customer_Portal SHALL include JSON-LD structured data for product schema markup
5. THE Customer_Portal SHALL serve images in WebP format with responsive sizing and lazy loading for images below the fold

### Requirement 12: Blog and Content Management

**User Story:** As a content manager, I want to publish blog articles with SEO optimization, so that I can drive organic traffic and educate customers about furniture selection.

#### Acceptance Criteria

1. WHEN an admin creates a blog post, THE Backend_API SHALL store the title, content, featured image URL, and publication date in the Database
2. WHEN a customer views the blog listing page, THE Customer_Portal SHALL display all published blog posts with pagination
3. WHEN a customer views a blog detail page, THE Customer_Portal SHALL render the full article with server-side rendering for SEO
4. WHEN a blog page loads, THE Customer_Portal SHALL include JSON-LD structured data for article schema markup
5. THE Customer_Portal SHALL generate SEO-friendly URLs for blog posts in the format /blog/article-title-slug

### Requirement 13: Contact and Communication

**User Story:** As a customer, I want to contact the company through a contact form and view company information, so that I can get support or learn more about the business.

#### Acceptance Criteria

1. WHEN a customer submits the contact form, THE Backend_API SHALL send an email to the admin email address with the customer message
2. WHEN a customer views the about page, THE Customer_Portal SHALL display company story, mission, and contact information
3. WHEN a contact form submission succeeds, THE Customer_Portal SHALL display a success confirmation message within 2 seconds
4. IF contact form submission fails, THEN THE Customer_Portal SHALL display an error message and retain the form data for resubmission
5. THE Customer_Portal SHALL validate contact form fields including name, email, phone number, and message before submission

### Requirement 14: Brand Showcase

**User Story:** As a customer, I want to view brand pages with their products and information, so that I can explore furniture from my preferred manufacturers.

#### Acceptance Criteria

1. WHEN a customer selects a brand from the home page, THE Customer_Portal SHALL navigate to a dedicated brand page
2. WHEN a customer views a brand page, THE Customer_Portal SHALL display the brand logo, description, and all associated products
3. WHEN a brand page loads, THE Customer_Portal SHALL render content with server-side rendering for SEO optimization
4. THE Customer_Portal SHALL display brand pages with SEO-friendly URLs in the format /brands/brand-name-slug
5. WHEN a customer views a brand page, THE Customer_Portal SHALL display active offers applicable to that brand

### Requirement 15: Responsive Design and Accessibility

**User Story:** As a customer using various devices, I want the website to work seamlessly on mobile, tablet, and desktop, so that I can browse furniture comfortably on any device.

#### Acceptance Criteria

1. WHEN a customer accesses the Customer_Portal on any device, THE interface SHALL adapt to the screen size with responsive layouts
2. WHEN a customer navigates using keyboard only, THE Customer_Portal SHALL provide visible focus indicators on all interactive elements
3. WHEN a customer uses a screen reader, THE Customer_Portal SHALL provide appropriate ARIA labels and semantic HTML structure
4. THE Customer_Portal SHALL maintain touch-friendly tap targets of at least 44x44 pixels on mobile devices
5. WHEN images fail to load, THE Customer_Portal SHALL display descriptive alt text for all product and content images
