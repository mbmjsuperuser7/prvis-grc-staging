/**
 * setup-mongodb.js — Run once per Atlas cluster
 * Usage: MONGODB_URI=<uri> node setup-mongodb.js
 */
const { MongoClient } = require('mongodb')
const uri = process.env.MONGODB_URI
if (!uri) { console.error('MONGODB_URI not set'); process.exit(1) }
async function setup() {
  const client = new MongoClient(uri)
  await client.connect()
  console.log('Connected')

  // Identity DB — Americas cluster only
  const identity = client.db('prvis-identity')
  for (const col of ['users','orgs','policies','accounts','sessions','verification_tokens']) {
    try { await identity.createCollection(col); console.log(`✓ identity.${col}`) }
    catch(e) { if(e.code===48) console.log(`  exists: ${col}`); else throw e }
  }
  for (const [col,keys,opts] of [
    ['users',{email:1},{unique:true}],
    ['users',{'orgs.orgId':1},{}],
    ['orgs',{domain:1},{}],
    ['policies',{identityId:1},{}],
    ['policies',{orgId:1},{}],
    ['policies',{identityId:1,orgId:1},{}],
    ['accounts',{provider:1,providerAccountId:1},{unique:true}],
    ['sessions',{sessionToken:1},{unique:true}],
    ['sessions',{userId:1},{}],
    ['verification_tokens',{identifier:1,token:1},{unique:true}],
  ]) { await identity.collection(col).createIndex(keys,opts); console.log(`  ✓ index ${col}`) }

  // GRC DB — all regional clusters
  const grc = client.db('prvis-grc')
  for (const col of ['questionnaires','documents','signatures','vendor_tokens','risk_methodologies']) {
    try { await grc.createCollection(col); console.log(`✓ grc.${col}`) }
    catch(e) { if(e.code===48) console.log(`  exists: ${col}`); else throw e }
  }
  for (const [col,keys,opts] of [
    ['questionnaires',{orgId:1},{}],
    ['questionnaires',{orgId:1,createdAt:-1},{}],
    ['questionnaires',{engagementId:1},{}],
    ['questionnaires',{status:1},{}],
    ['documents',{orgId:1},{}],
    ['documents',{orgId:1,createdAt:-1},{}],
    ['documents',{sharedWith:1},{}],
    ['signatures',{documentId:1},{}],
    ['signatures',{signerEmail:1},{}],
    ['vendor_tokens',{token:1},{unique:true}],
    ['vendor_tokens',{questionnaireId:1},{}],
    ['risk_methodologies',{orgId:1,active:1},{}],
  ]) { await grc.collection(col).createIndex(keys,opts); console.log(`  ✓ index ${col}`) }

  console.log('\n✅ Done.')
  await client.close()
}
setup().catch(e => { console.error(e); process.exit(1) })

// Run this block additionally on the Americas (identity) cluster:
// node -e "require('./setup-mongodb-identity.js')"
