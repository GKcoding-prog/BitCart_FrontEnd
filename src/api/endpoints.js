// Central place for endpoint path constants
// Adjusted for Django REST Framework routes discovered at the provided base URL.
// Some endpoints may not exist on your backend; callers should handle 404s gracefully.

export const ENDPOINTS = {
	health: '/health', // optional
	stats: '/stats',   // placeholder for aggregated stats if implemented

	// Catalog
	categories: '/categories/',
	categoryDetail: (id) => `/categories/${id}/`,
	products: '/products/',
	productDetail: (id) => `/products/${id}/`,
	productApprove: (id) => `/products/${id}/approve/`,
	productFlag: (id) => `/products/${id}/flag/`,

	// Orders & customers
	recentOrders: '/orders/recent/',
	orders: '/orders/',
	orderDetail: (id) => `/orders/${id}/`,
	customers: '/customers/', // may not exist; handled by callers

	// Cart & payments
	cart: '/cart/',
	cartAddItem: '/cart/add_item/',
	cartUpdateItem: (itemId) => `/cart/${itemId}/update_item/`,
	cartRemoveItem: (itemId) => `/cart/${itemId}/remove_item/`,
	ordersCreateFromCart: '/orders/create_from_cart/',
	payments: '/payments/',
	paymentCreate: '/payments/', // same path POST

	// Auth & users
	token: '/token/',
	tokenRefresh: '/token/refresh/',
	register: '/register/',
	login: '/login/', // optional if /token/ used
	user: (id) => `/users/${id}/`,
	passwordChange: '/users/change_password/', // adjust to your backend if different

	// Vendor / device / admin
	vendorProfile: '/vendor-profile/',
	vendorProfileDetail: (id) => `/vendor-profile/${id}/`,
	vendorVerify: (id) => `/vendor-profile/${id}/verify/`,
	deviceRegister: '/device/register/',
	deviceDetail: (id) => `/device/${id}/`,
	adminVendors: '/admin/vendors/',
	adminVendorVerify: (id) => `/admin/vendors/${id}/verify/`,
	adminProducts: '/admin/products/',
	adminDevices: '/admin/devices/',

	// Misc
	publicationLocation: '/publication-location/',
	schema: '/schema/',
};

