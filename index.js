const express = require('express')
const app = express()
const cors = require('cors')
const port = process.env.PORT || 3000
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

// middlewere 
app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.m5oq2pz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const HBF_collection = client.db("human_blood_foundation").collection("users");
    const HBF_donor_req_collection = client.db("human_blood_foundation").collection("donor_req");


    // for users 
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      const result = await HBF_collection.insertOne(newUser);
      res.send(result);
    })
    app.get("/users/:email", async (req, res) => {
      const email = req.params.email;
      const result = await HBF_collection.findOne({ email: email });
      res.send(result);
    })


    // for donor 
    app.get("/donation-requests/up/:id", async (req, res) => {
      const id = req.params.id;
      // console.log(id)
      const result = await HBF_donor_req_collection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    })
    app.get("/donation-requests/:email", async (req, res) => {
      const email = req.params.email;
      const result = await HBF_donor_req_collection.find({ requesterEmail: email }).toArray();
      res.send(result);
    })
    app.post("/donation-requests", async (req, res) => {
      const newData = req.body;
      const result = await HBF_donor_req_collection.insertOne(newData);
      res.send(result);
      // console.log(result)
    })

    app.put("/donation-requests-update/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };

      // Copy req.body and delete _id if it exists
      const updatedGroup = { ...req.body };
      delete updatedGroup._id;

      const updatedDoc = {
        $set: updatedGroup,
      };

      const result = await HBF_donor_req_collection.updateOne(filter, updatedDoc, options);
      res.send(result);
    });



    app.put("/users/:email", async (req, res) => {
      const email = req.params.email; // ✅ Get email from params
      const updatedData = req.body;

      const filter = { email: email };
      const options = { upsert: true };
      const updateDoc = {
        $set: updatedData,
      };

      try {
        const result = await HBF_collection.updateOne(filter, updateDoc, options);
        res.send(result);
      } catch (error) {
        console.error("Update failed:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });






    // cart product 
    // app.get("/cart", async (req, res) => {
    //   const result = await b2b_cart_collection.find().toArray();
    //   res.send(result);
    // })
    // app.get("/cart/email/:email", async (req, res) => {
    //   const email = req.params.email;
    //   const result = await b2b_cart_collection.find({ buyerEmail: email }).toArray();
    //   res.send(result);
    // })
    // app.post("/add-product-cart", async (req, res) => {
    //   const newProduct = req.body;
    //   const result = await b2b_cart_collection.insertOne(newProduct);
    //   res.send(result);
    // })

    // app.delete("/cart/delete/:id",async(req,res)=>{
    //   const id = req.params.id;
    //   const query = { _id: new ObjectId(id) };
    //   const result = await b2b_cart_collection.deleteOne(query);
    //   res.send(result);
    // })



    // // all product 

    // app.get("/all-products", async (req, res) => {
    //   const result = await b2b_collection.find().toArray();
    //   res.send(result);
    // })

    // app.get("/all-products/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const result = await b2b_collection.findOne({ _id: new ObjectId(id) });
    //   res.send(result);
    // })


    // app.get("/all-products/email/:email", async (req, res) => {
    //   const email = req.params.email;
    //   const result = await b2b_collection.find({ user_email: email }).toArray();
    //   res.send(result);
    // });

    // app.get("/product-categorize/:categorize", async (req, res) => {
    //   const categorize = req.params.categorize;
    //   const result = await b2b_collection.find({ category: categorize }).toArray();
    //   res.send(result);
    // });

    // app.post("/add-product", async (req, res) => {
    //   const newProduct = req.body;
    //   const result = await b2b_collection.insertOne(newProduct);
    //   res.send(result);
    // })

    // app.put("/update-product/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const filter = { _id: new ObjectId(id) };
    //   const options = { upsert: true };
    //   const updatedGroup = req.body;
    //   const updatedDoc = {
    //     $set: updatedGroup
    //   };
    //   const result = await b2b_collection.updateOne(filter, updatedDoc, options);
    //   res.send(result);
    // })

    // app.delete("/my-product/delete/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const query = { _id: new ObjectId(id) };
    //   const result = await b2b_collection.deleteOne(query);
    //   res.send(result);
    // })

    // // Update only the main_quantity field of a product by id
    // app.patch("/update-main-quantity/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const { main_quantity } = req.body;
    //   console.log(main_quantity);
    //   // if (typeof main_quantity === "undefined") {
    //   // return res.status(400).send({ error: "main_quantity is required" });
    //   // }
    //   const filter = { _id: new ObjectId(id) };
    //   const updateDoc = { $set: { main_quantity } };
    //   const result = await b2b_collection.updateOne(filter, updateDoc);
    //   res.send(result);
    // });








    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);





app.get('/', (req, res) => {
  res.send('Simple CRUD server running')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
