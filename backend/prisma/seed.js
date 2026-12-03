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
  await addUser("Priya Radhakrishnan Menon", "admin@example.com", "12, Residency Road, Bengaluru, Karnataka 560025", "ADMIN", hash);

  const arjun = await addUser("Arjun Ramanathan Subramaniam", "arjun.owner@example.com", "24, 2nd Cross, Indiranagar, Bengaluru, Karnataka 560038", "OWNER", hash);
  const meera = await addUser("Meera Lakshmi Narayanan", "meera.owner@example.com", "6, C-Scheme, Jaipur, Rajasthan 302001", "OWNER", hash);

  const aarav = await addUser("Aarav Vikram Deshpande", "aarav@example.com", "18, Lane 4, Koregaon Park, Pune, Maharashtra 411001", "USER", hash);
  const ananya = await addUser("Ananya Rao Venkatesh", "ananya@example.com", "31, 5th Main, Jayanagar, Bengaluru, Karnataka 560041", "USER", hash);
  const devansh = await addUser("Devansh Rajesh Kulkarni", "devansh@example.com", "9, Prabhat Road, Erandwane, Pune, Maharashtra 411004", "USER", hash);
  const ishita = await addUser("Ishita Madhav Krishnamurthy", "ishita@example.com", "42, Alwarpet Street, Chennai, Tamil Nadu 600018", "USER", hash);
  const rahul = await addUser("Rahul Kiran Bhattacharya", "rahul@example.com", "15, Southern Avenue, Kolkata, West Bengal 700029", "USER", hash);
  const sneha = await addUser("Sneha Nair Krishnamurthy", "sneha@example.com", "7, Vazhuthacaud, Thiruvananthapuram, Kerala 695010", "USER", hash);
  const varun = await addUser("Varun Prakash Balasubramanian", "varun@example.com", "56, Anna Nagar East, Chennai, Tamil Nadu 600102", "USER", hash);
  const zoya = await addUser("Zoya Farheen Qureshi", "zoya@example.com", "22, Banjara Hills Road, Hyderabad, Telangana 500034", "USER", hash);

  const store1 = await addStore("Indiranagar Daily Needs Store", "indiranagar.store@example.com", "100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038", arjun);
  const store2 = await addStore("Mylapore Heritage Grocers", "mylapore.store@example.com", "Luz Church Road, Mylapore, Chennai, Tamil Nadu 600004", arjun);
  const store3 = await addStore("Jaipur Evening Provisions", "cscheme.store@example.com", "C-Scheme Market Road, Jaipur, Rajasthan 302001", meera);

  await addRating(aarav, store1, 5);
  await addRating(ananya, store1, 4);
  await addRating(devansh, store1, 3);
  await addRating(ishita, store1, 5);

  await addRating(rahul, store2, 4);
  await addRating(sneha, store2, 2);
  await addRating(varun, store2, 5);
  await addRating(zoya, store2, 3);

  // store3 have no ratings on purpose, to test "No ratings yet"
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