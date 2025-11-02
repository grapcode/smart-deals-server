const express = require('express');
const cors = require('cors');

require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json());

// const uri =
//   'mongodb+srv://smartDBuser:XVKUWfi784J1Vx3u@graphcodeit.1bzo799.mongodb.net/?appName=graphcodeit';

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@graphcodeit.1bzo799.mongodb.net/?appName=graphcodeit`;

// client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get('/', (req, res) => {
  res.send('Smart server is running..5.');
});

//❌ from mongodb system 01
async function run() {
  try {
    await client.connect(); // ✅ MongoDB কানেকশন হচ্ছে

    const db = client.db('smart_db');
    const productsCollection = db.collection('products');

    const bidsCollection = db.collection('bids');

    const usersCollection = db.collection('users');

    //🍁 post --> Users API
    app.post('/users', async (req, res) => {
      const newUser = req.body;
      // akoi email jeno abar na duke
      const email = req.body.email;
      const query = { email: email };
      const existingUser = await usersCollection.findOne(query);
      if (existingUser) {
        res.send({ message: 'user already exits. do not need to in again' });
      } else {
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      }
    });

    //🍁 get find --> all products API
    app.get('/products', async (req, res) => {
      // const projectFields = { title: 1, price_min: 1, price_max: 1, image: 1 };
      // const cursor = productsCollection
      //   .find()
      //   .sort({ price_main: -1 })
      //   .skip(2)
      //   .limit(5)
      //   .project(projectFields);
      console.log(req.query);
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }
      const cursor = productsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    //🍁 get latest products route
    app.get('/latest-products', async (req, res) => {
      const cursor = productsCollection
        .find()
        .sort({ created_at: -1 })
        .limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    //🍁 get findOne products route
    app.get('/products/:id', async (req, res) => {
      const id = req.params.id;
      // const query = { _id: new ObjectId(id) };
      const query = { _id: id };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    //🍁 POST/create route
    app.post('/products', async (req, res) => {
      const newProduct = req.body;
      const result = await productsCollection.insertOne(newProduct);
      res.send(result);
    });

    //🍁 Update/patch route
    app.patch('/products/:id', async (req, res) => {
      const id = req.params.id;
      const updatedProduct = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: updatedProduct,
      };

      const result = await productsCollection.updateOne(query, update);
      res.send(result);
    });

    //🍁 Delete route
    app.delete('/products/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query);
      res.send(result);
    });

    // 🌀bids related apis
    app.get('/bids', async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
      }
      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    // 🌀💥bids/products--after bids apis
    app.get('/products/bids/:productId', async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    // 🌀💥bids/products--after my bids apis
    app.get('/bids', async (req, res) => {
      const query = {};
      if (query.email) {
        query.buyer_email = email;
      }
      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    //🌀bids Delete apis
    app.delete('/bids/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidsCollection.deleteOne(query);
      res.send(result);
    });

    //🌀bids POST/create route
    app.post('/bids', async (req, res) => {
      const newBid = req.body;
      const result = await bidsCollection.insertOne(newBid);
      res.send(result);
    });

    // ✅ Send a ping to confirm a successful connection   //  এটা কানেকশন টেস্ট করার জন্য, ঠিক আছে
    await client.db('admin').command({ ping: 1 });
    console.log(
      'Pinged your deployment. You successfully connected to MongoDB!'
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Smart server is running on prt: ${port}`);
});

//❌  system 02
// client
//   .connect()
//   .then(() => {
//     app.listen(port, () => {
//       console.log(`Smart server is running now on prt: ${port}`);
//     });
//   })
//   .catch(console.dir);
