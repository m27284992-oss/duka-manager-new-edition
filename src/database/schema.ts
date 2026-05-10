import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 3,
  tables: [
    tableSchema({
      name: 'inventory',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'sku', type: 'string' },
        { name: 'category', type: 'string' },
        { name: 'quantity', type: 'number' },
        { name: 'min_stock_level', type: 'number' },
        { name: 'expiry_date', type: 'string', isOptional: true },
        { name: 'price', type: 'number' },
        { name: 'cost_price', type: 'number' },
        { name: 'unit', type: 'string' },
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'status', type: 'string', isIndexed: true }, // 'synced', 'pending'
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'sales',
      columns: [
        { name: 'product_id', type: 'string', isIndexed: true },
        { name: 'product_name', type: 'string' },
        { name: 'quantity', type: 'number' },
        { name: 'total_price', type: 'number' },
        { name: 'payment_method', type: 'string' },
        { name: 'sold_by', type: 'string', isIndexed: true },
        { name: 'date', type: 'string' },
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'status', type: 'string', isIndexed: true },
        { name: 'created_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'employees',
      columns: [
        { name: 'uid', type: 'string', isIndexed: true },
        { name: 'name', type: 'string' },
        { name: 'email', type: 'string' },
        { name: 'contact', type: 'string' },
        { name: 'role', type: 'string' }, // 'owner', 'employee'
        { name: 'permissions', type: 'string' }, // JSON stringified array
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'created_at', type: 'number' },
      ],
    }),
  ],
});
