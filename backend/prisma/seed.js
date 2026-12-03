import bcrypt from "bcrypt";
import { prisma } from "../src/config/prisma.js";

const password = process.env.SEED_PASSWORD;

// same rules as the signup form
if (!password || password.length < 8 || password.length > 16) {
  console.log("SEED_PASSWORD should be 8 to 16 characters");
  process.exit(1);
}
if (!/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
  console.log("SEED_PASSWORD needs one capital letter and one special character");
  process.exit(1);
}

async function addUser(name, email, address, role, hash) {
  const user = await prisma.user.upsert({
    where: { email: email },
    update: { name: name, address: address, role: role, passwordHash: hash },
    create: { name: name, email: email, address: address, role: role, passwordHash: hash },
  });
  console.log("user ready:", user.email);
  return user;
}

async function addStore(name, email, address, owner) {
  const store = await prisma.store.upsert({
    where: { email: email },
    update: { name: name, address: address, ownerId: owner.id },
    create: { name: name, email: email, address: address, ownerId: owner.id },
  });
  console.log("store ready:", store.name);
  return store;
}

async function addRating(user, store, value) {
  await prisma.rating.upsert({
    where: { userId_storeId: { userId: user.id, storeId: store.id } },
    update: { rating: value },
    create: { userId: user.id, storeId: store.id, rating: value },
  });
}

async function main() {
  const hash = await bcrypt.hash(password, 10);

  // names need to be 20+ characters because of the name validation
  await addUser("Mohit Anand Srivastava", "admin@storerating.com", "Block C, Arera Colony, Bhopal", "ADMIN", hash);

  const rajendra = await addUser("Rajendra Kumar Agrawal", "rajendra.agrawal@gmail.com", "45 MG Road, Indore, MP 452001", "OWNER", hash);
  const sunita = await addUser("Sunita Devi Maheshwari", "sunita.maheshwari@yahoo.com", "12 Civil Lines, Jaipur", "OWNER", hash);

  const rohit = await addUser("Rohit Mahendra Sharma", "rohit.sharma92@gmail.com", "H-23, Kolar Road, Bhopal 462042", "USER", hash);
  const neha = await addUser("Neha Suresh Kumar Gupta", "neha.gupta@gmail.com", "Flat 302, Shree Apartments, Vijay Nagar, Indore", "USER", hash);
  const amitabh = await addUser("Amitabh Prakash Joshi", "amitabhjoshi@gmail.com", "22 Model Town, Delhi 110009", "USER", hash);
  const kavya = await addUser("Kavya Ramesh Iyer Nair", "kavya.iyer@gmail.com", "Plot 14, Baner Road, Pune", "USER", hash);
  const sandeep = await addUser("Sandeep Singh Chauhan", "sandeep.chauhan@yahoo.com", "Near Railway Station, Gwalior", "USER", hash);
  const farhan = await addUser("Farhan Ahmed Siddiqui", "farhan.siddiqui@gmail.com", "78 Old City Road, Bhopal 462001", "USER", hash);
  const tanvi = await addUser("Tanvi Santosh Kulkarni", "tanvi.k@gmail.com", "B-9, Sector 5, Noida", "USER", hash);
  await addUser("Harsh Vardhan Singh Rathore", "harsh.rathore@gmail.com", "Village Road, Sehore, MP", "USER", hash);

  const store1 = await addStore("Agrawal Kirana and General Store", "agrawalkirana@gmail.com", "Shop 4, Palasia Market, Indore", rajendra);
  const store2 = await addStore("Fresh Mart Super Bazaar", "freshmart.bhopal@yahoo.com", "Shop 12, 10 Number Market, Bhopal", rajendra);
  const store3 = await addStore("Annapurna Provision Stores", "annapurna.stores@gmail.com", "Chaura Rasta, Jaipur", sunita);

  await addRating(rohit, store1, 5);
  await addRating(neha, store1, 4);
  await addRating(amitabh, store1, 3);
  await addRating(kavya, store1, 5);
  await addRating(farhan, store1, 4);

  await addRating(rohit, store2, 4);
  await addRating(sandeep, store2, 2);
  await addRating(tanvi, store2, 5);

  // store3 have no ratings on purpose, to test "No ratings yet"
  // harsh not rated anything
  console.log("done");
}

main()
  .catch((err) => {
    console.log("seed failed");
    console.log(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });