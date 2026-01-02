import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface User {
  id: number;
  email: string;
  name: string | null;
  credits: number;
  subscription_tier: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: number): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: number } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    return decoded;
  } catch {
    return null;
  }
}

export function getUserById(id: number): User | null {
  const user = db.prepare('SELECT id, email, name, credits, subscription_tier FROM users WHERE id = ?').get(id) as User | undefined;
  return user || null;
}

export function getUserByEmail(email: string): (User & { password_hash: string }) | null {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as (User & { password_hash: string }) | undefined;
  return user || null;
}

export function createUser(email: string, password: string, name?: string): User {
  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)').run(email, passwordHash, name || null);
  return getUserById(result.lastInsertRowid as number)!;
}

export function updateUserCredits(userId: number, credits: number): void {
  db.prepare('UPDATE users SET credits = ? WHERE id = ?').run(credits, userId);
}

