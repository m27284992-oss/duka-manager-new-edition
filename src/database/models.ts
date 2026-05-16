import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text } from '@nozbe/watermelondb/decorators';

export class Inventory extends Model {
  static table = 'inventory';

  @text('name') name!: string;
  @text('sku') sku!: string;
  @text('category') category!: string;
  @field('quantity') quantity!: number;
  @field('min_stock_level') minStockLevel!: number;
  @text('expiry_date') expiryDate!: string | null;
  @field('price') price!: number;
  @field('cost_price') costPrice!: number;
  @text('unit') unit!: string;
  @text('shop_id') shopId!: string;
  @text('status') status!: 'synced' | 'pending';
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}

export class Sale extends Model {
  static table = 'sales';

  @text('product_id') productId!: string;
  @text('product_name') productName!: string;
  @field('quantity') quantity!: number;
  @field('total_price') totalPrice!: number;
  @text('payment_method') paymentMethod!: string;
  @text('sold_by') soldBy!: string;
  @text('date') date!: string;
  @text('shop_id') shopId!: string;
  @text('status') status!: 'synced' | 'pending';
  @readonly @date('created_at') createdAt!: Date;
}

export class Employee extends Model {
  static table = 'employees';

  @text('uid') uid!: string;
  @text('name') name!: string;
  @text('email') email!: string;
  @text('contact') contact!: string;
  @text('role') role!: 'owner' | 'manager' | 'staff';
  @text('permissions') permissions!: string; // JSON string
  @text('shop_id') shopId!: string;
  @readonly @date('created_at') createdAt!: Date;
}
