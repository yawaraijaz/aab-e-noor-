import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function checkAndClean() {
  const collections = ['customers', 'bills', 'transactions', 'vendorPurchases'];
  for (const c of collections) {
    const snap = await getDocs(collection(db, c));
    console.log(`Collection ${c}: ${snap.size} documents`);
    for (const d of snap.docs) {
      console.log(` - ${d.id}:`, d.data().name || d.data().customerName || d.id);
      await deleteDoc(doc(db, c, d.id));
      console.log(`   DELETED ${d.id}`);
    }
  }
  console.log('Finished clearing test data from Firestore!');
  process.exit(0);
}

checkAndClean().catch(err => {
  console.error(err);
  process.exit(1);
});
