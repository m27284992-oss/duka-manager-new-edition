import Peer, { DataConnection } from 'peerjs';
import { database } from '../database';
import { Sale } from '../database/models';
import { Q } from '@nozbe/watermelondb';

class P2PSyncService {
  private peer: Peer | null = null;
  private connections: Map<string, DataConnection> = new Map();
  private isServer: boolean = false;

  initialize(shopId: string, isOwner: boolean) {
    this.isServer = isOwner;
    // Use shopId as part of the peer ID to allow discovery
    const peerId = isOwner ? `owner-${shopId}` : `employee-${shopId}-${Math.random().toString(36).substr(2, 5)}`;
    
    this.peer = new Peer(peerId);

    this.peer.on('open', (id) => {
      console.log('My peer ID is: ' + id);
      if (!isOwner) {
        this.connectToOwner(shopId);
      }
    });

    this.peer.on('connection', (conn) => {
      console.log('Incoming connection from: ' + conn.peer);
      this.setupConnection(conn);
    });

    this.peer.on('error', (err) => {
      console.error('Peer error:', err);
    });
  }

  private connectToOwner(shopId: string) {
    if (!this.peer) return;
    const ownerId = `owner-${shopId}`;
    const conn = this.peer.connect(ownerId);
    this.setupConnection(conn);
  }

  private setupConnection(conn: DataConnection) {
    conn.on('open', () => {
      console.log('Connection established with:', conn.peer);
      this.connections.set(conn.peer, conn);
      
      // If employee, push pending data immediately upon connection
      if (!this.isServer) {
        this.pushPendingSales(conn);
      }
    });

    conn.on('data', (data: any) => {
      console.log('Received data:', data);
      this.handleIncomingData(data, conn);
    });

    conn.on('close', () => {
      this.connections.delete(conn.peer);
    });
  }

  private async handleIncomingData(data: any, conn: DataConnection) {
    if (this.isServer && data.type === 'SYNC_SALES') {
      // Owner receiving sales from employee
      const { sales } = data;
      try {
        await database.write(async () => {
          for (const saleData of sales) {
            await database.get<Sale>('sales').create((sale) => {
              sale.productId = saleData.productId;
              sale.productName = saleData.productName;
              sale.quantity = saleData.quantity;
              sale.totalPrice = saleData.totalPrice;
              sale.paymentMethod = saleData.paymentMethod;
              sale.soldBy = saleData.soldBy;
              sale.date = saleData.date;
              sale.shopId = saleData.shopId;
              sale.syncStatus = 'pending'; // Still needs cloud sync
            });
          }
        });
        conn.send({ type: 'ACK_SALES', ids: sales.map((s: any) => s.id) });
      } catch (err) {
        console.error('Failed to save incoming sales:', err);
      }
    } else if (!this.isServer && data.type === 'ACK_SALES') {
      // Employee receiving acknowledgment
      // Mark local sales as synced-to-p2p (or just pending for cloud)
      console.log('Sales acknowledged by owner');
    }
  }

  private async pushPendingSales(conn: DataConnection) {
    const pendingSales = await database.get<Sale>('sales')
      .query(Q.where('sync_status', 'pending'))
      .fetch();

    if (pendingSales.length > 0) {
      conn.send({
        type: 'SYNC_SALES',
        sales: pendingSales.map(s => ({
          id: s.id,
          productId: s.productId,
          productName: s.productName,
          quantity: s.quantity,
          totalPrice: s.totalPrice,
          paymentMethod: s.paymentMethod,
          soldBy: s.soldBy,
          date: s.date,
          shopId: s.shopId,
        }))
      });
    }
  }
}

export const p2pSyncService = new P2PSyncService();
