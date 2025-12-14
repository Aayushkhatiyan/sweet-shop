import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { users } from './shared/schema.js';

const sqlite = new Database("dev.db");
const db = drizzle(sqlite);

try {
  console.log('Testing database connection...');
  
  // Test select
  const allUsers = await db.select().from(users);
  console.log('Current users:', allUsers.length);
  
  // Test insert
  const testUser = {
    username: 'testuser',
    email: 'test@example.com', 
    password: 'hashedpassword'
  };
  
  console.log('Inserting test user...');
  const [insertedUser] = await db.insert(users).values(testUser).returning();
  console.log('Inserted user:', insertedUser);
  
  // Test select again
  const usersAfter = await db.select().from(users);
  console.log('Users after insert:', usersAfter.length);
  
} catch (error) {
  console.error('Database test error:', error);
} finally {
  sqlite.close();
}
