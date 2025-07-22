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
    const blogsCollection = client.db("human_blood_foundation").collection("blogs");


    // for users 
    app.get("/total-donors", async (req, res) => {
      const result = await HBF_collection.find().toArray();
      res.send(result);
    })

    app.get("/donors", async (req, res) => {
      const { bloodGroup, districtID, upazila } = req.query;

      const query = {
        bloodGroup: String(bloodGroup),
        districtID: String(districtID),
        upazila: String(upazila),
        status: "active"
      };

      const donors = await HBF_collection.find(query).toArray();
      res.send(donors);
      console.log(donors)
    });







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

    // Update User Status (active ↔ blocked)
    app.patch("/update-status/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const { status } = req.body;

        const result = await HBF_collection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { status } }
        );

        res.send(result);
      } catch (error) {
        console.error("Error updating status:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Update User Role (donor → volunteer/admin)
    app.patch("/update-role/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const { role } = req.body;

        const result = await HBF_collection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { role } }
        );

        res.send(result);
      } catch (error) {
        console.error("Error updating role:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });














    // for donor 

    // PATCH /donation-requests/:id/donate
    app.patch("/donation-requests/donate/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const { donorName, donorEmail } = req.body;

        const filter = { _id: new ObjectId(id) };
        const updateDoc = {
          $set: {
            status: "inprogress",
            donorName,
            donorEmail,
          },
        };

        const result = await HBF_donor_req_collection.updateOne(filter, updateDoc);

        res.send(result); // result.modifiedCount will be 1 if update successful
      } catch (error) {
        console.error("Error confirming donation:", error);
        res.status(500).send({ error: "Internal Server Error" });
      }
    });

    // GET /donation-requests?status=pending
    app.get("/donation-requests", async (req, res) => {
      try {
        const { status } = req.query;

        // Optional: only fetch 'pending' if provided in query
        const query = status ? { status } : {};

        const donationRequests = await HBF_donor_req_collection.find(query).toArray();

        res.send(donationRequests);
      } catch (error) {
        console.error("Failed to fetch donation requests:", error);
        res.status(500).send({ error: "Internal Server Error" });
      }
    });

    app.get("/total-blood-req", async (req, res) => {
      const result = await HBF_donor_req_collection.find().toArray();
      res.send(result);
    })
    app.get("/donation-requests/:id", async (req, res) => {
      const id = req.params.id;
      const result = await HBF_donor_req_collection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    })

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

    app.delete("/donation-requests-delete/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await HBF_donor_req_collection.deleteOne(query);
      res.send(result);
    })

    app.patch("/donation-requests-status/:id", async (req, res) => {
      const id = req.params.id;
      const { status } = req.body;

      const result = await HBF_donor_req_collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status } }
      );

      res.send(result);
    });



    // for blogs 

    // Get all published blogs (optional search by title query)
    app.get("/api/blogs", async (req, res) => {
      try {
        // Get status from query param, default to "published"
        const status = req.query.status || "published";

        const blogs = await blogsCollection.find({ status: status }).toArray();

        res.send(blogs);
      } catch (error) {
        res.status(500).json({ error: "Server error" });
      }
    });

    app.get("/api/blogs/:id", async (req, res) => {
      const id = req.params.id;
      const result = await blogsCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
      console.log(result)
    })



    // Create Blog (POST /blogs)
    app.post("/blogs", async (req, res) => {
      try {
        const blog = req.body;
        blog.status = "draft"; // ensure default status is draft
        blog.createdAt = new Date();

        const result = await blogsCollection.insertOne(blog);
        res.status(201).send(result);
      } catch (err) {
        res.status(500).send({ error: "Failed to create blog" });
      }
    });

    // Get All Blogs (GET /blogs?status=draft/published)
    app.get("/blogs", async (req, res) => {
      const { status } = req.query;
      const query = status ? { status } : {};
      const blogs = await blogsCollection.find(query).sort({ createdAt: -1 }).toArray();
      res.send(blogs);
    });

    // Publish/Unpublish Blog (PATCH /blogs/:id/status)
    app.patch("/blogs/:id/status", async (req, res) => {
      const { id } = req.params;
      const { status } = req.body;

      const result = await blogsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status } }
      );

      res.send(result);
    });

    // Delete Blog (DELETE /blogs/:id)
    app.delete("/blogs/:id", async (req, res) => {
      const { id } = req.params;

      const result = await blogsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Optional: Update Blog (PUT /blogs/:id)
    app.put("/blogs/:id", async (req, res) => {
      const { id } = req.params;
      const updatedData = req.body;

      const result = await blogsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedData }
      );

      res.send(result);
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
