//Requiring
const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const Listing = require('./models/listing.js');
const ejsMate = require('ejs-mate');
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema} = require("./schema.js");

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

const valiadateListing = (req,res,next) =>{
    let {error} = listingSchema.validate(req.body);

    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }else{
        next();
    }
};

//List all the hotel, villas (Index Page)
app.get("/listings" , valiadateListing, async (req,res)=>{
    const result = await Listing.find({});
    res.render("./listings/index.ejs" , {result});
});

//New Listing Route
app.get("/listings/new" , (req,res)=>{
    res.render("./listings/new.ejs");
});

//Add new Listing in DB
app.post("/listings/new" ,valiadateListing , wrapAsync(async(req,res, next) =>{
    listingSchema.validate(req.body);
    let newList = req.body.listing;
    await Listing.insertOne(newList);
    console.log("Added successfully");
    res.redirect("/listings");
}));

//Individual hotel or villa Route 
app.get("/listings/:id" , wrapAsync(async(req,res)=>{
    let {id} = req.params;
    let result = await Listing.findById(id);
    res.render("./listings/individual.ejs", {result});
}));

//Edit Route for Lisitng
app.get("/listings/:id/edit" ,valiadateListing, wrapAsync(async(req,res)=>{
    let {id} = req.params;
    let result = await Listing.findById(id);
    res.render("./listings/edit.ejs", {result});
}));

//Saving the Edited Changes in DB
app.put("/listings/:id/edit" ,valiadateListing, wrapAsync( async (req,res,next)=>{
    let {id} = req.params;
    let editList = req.body.listing;
    await Listing.findByIdAndUpdate(id, editList, { runValidators : true});
    res.redirect("/listings");
}));

//Delete Exisiting Listing
app.delete("/listings/:id/delete" , wrapAsync(async(req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
}));

app.all("/{*splat}" , (req,res,next)=>{
    next(new ExpressError(404,"Page Not Found !!!"));
})

app.use((err,req,res,next)=>{
    let {statusCode=500, message="Something went wrong"} = err;
    res.status(statusCode).render("error.ejs", {err});
    // res.status(statusCode).send(message);
});

app.listen(port , ()=>{
    console.log(`Server running on port ${port}`);
});