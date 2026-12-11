import React from 'react'

/**
 * Shown at the top of the admin dashboard: the few things the owner does most
 * often, one tap away. A server component with plain links, no state.
 */
const button: React.CSSProperties = {
  display: 'inline-block',
  padding: '12px 20px',
  borderRadius: 999,
  fontWeight: 600,
  textDecoration: 'none',
  background: '#c42a75',
  color: '#fff',
}

const ghost: React.CSSProperties = {
  ...button,
  background: 'transparent',
  color: 'inherit',
  border: '1px solid var(--theme-elevation-300)',
}

export function WelcomePanel() {
  return (
    <div
      style={{
        marginBottom: 32,
        padding: 24,
        borderRadius: 16,
        border: '1px solid var(--theme-elevation-150)',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <h2 style={{ margin: 0 }}>Welcome to your store</h2>
      <p style={{ margin: '8px 0 18px', opacity: 0.8 }}>
        To add a product you need its name, category, price and one photo. Everything else is optional.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <a href="/admin/collections/products/create" style={button}>
          + Add a product
        </a>
        <a href="/admin/collections/categories/create" style={ghost}>
          + Add a category
        </a>
        <a href="/admin/collections/products" style={ghost}>
          All products
        </a>
        <a href="/admin/collections/orders" style={ghost}>
          Orders
        </a>
        <a href="/admin/globals/store-settings" style={ghost}>
          Store settings
        </a>
      </div>
      <p style={{ margin: '18px 0 0', fontSize: 14, opacity: 0.7 }}>
        Tip: to add a similar product quickly, open an existing one and press <strong>Duplicate</strong>, then change
        the name, price and photo.
      </p>
    </div>
  )
}
