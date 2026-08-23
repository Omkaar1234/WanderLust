//Requiring
const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const Listing = require('./models/listing.js');
const ejsMate = require('ejs-mate');

//Middlewares
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"public")));
app.set("views",path.join(__dirname,"views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({extended : true}));
app.engine("ejs" , ejsMate);

//Connection with MongoDb
main()
.then(()=>{
    console.log("DB Connection Established");
})
.catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

//Defining all Routes
app.get("/" , (req,res)=>{
    res.redirect("/listings");
});

//List all the hotel, villas (Index Page)
app.get("/listings" , async (req,res)=>{
    const result = await Listing.find({});
    res.render("./listings/index.ejs" , {result});
});

//New Listing Route
app.get("/listings/new" , (req,res)=>{
    res.render("./listings/new.ejs");
});

//Add new Listing in DB
app.post("/listings/new" , async(req,res, next)=>{
    let newList = req.body.listing;

    try{
        await Listing.insertOne(newList);
        console.log("Added successfully");
        res.redirect("/listings");
    }catch(err){
        console.log(err);
        next(err);
    }
});

//Individual hotel or villa Route 
app.get("/listings/:id" , (req,res)=>{
    let {id} = req.params;
    Listing.findById(id)
    .then(result =>{
        res.render("./listings/individual.ejs" , {result});
    })
    .catch(err =>{
        console.log(err);
        res.send("Error");
    });
});

//Edit Route for Lisitng
app.get("/listings/:id/edit" , (req,res)=>{
    let {id} = req.params;
    Listing.findById(id)
    .then( (result)=>{
        res.render("./listings/edit.ejs" , {result});
    })
    .catch((err)=>{
        console.log(err);
    });
});

//Saving the Edited Changes in DB
app.put("/listings/:id/edit" , async (req,res,next)=>{
    let {id} = req.params;
    let editList = req.body.listing;
    console.log(editList);
    try{
        await Listing.findByIdAndUpdate(id, editList, { runValidators : true});
        res.redirect("/listings");
    }catch(err){
        console.log(err.message);
        next(err);
    }
});

//Delete Exisiting Listing
app.delete("/listings/:id/delete" , (req,res)=>{
    let {id} = req.params;
    Listing.findByIdAndDelete(id)
    .then((result)=>{
        res.redirect("/listings");
    })
    .catch((err)=>{
        console.log(err);
    });
});

app.use((err,req,res,next)=>{
    res.send("Something went wrong");
});

app.listen(port , ()=>{
    console.log(`Server running on port ${port}`);
});