import bcrypt from 'bcryptjs';

/**
 * Hash a password for use as ADMIN_PASSWORD env var.
 * Usage: npx ts-node --project tsconfig.scripts.json scripts/hashPassword.ts <password>
 */

const password = process.argv[2];
if (!password) {
  console.error('Usage: npx ts-node scripts/hashPassword.ts <your-password>');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
console.log('\n🔐 Hashed password (paste into ADMIN_PASSWORD env var):\n');
console.log(hash);
console.log('\n');
