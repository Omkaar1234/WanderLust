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
    console.log("Connection Established");
})
.catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

//Defining all Routes
app.get("/" , (req,res)=>{
    res.send("index.ejs");
});

//List all the hotel, villas (Index Page)
app.get("/listings" , (req,res)=>{
    Listing.find()
    .then((result)=>{
        res.render("index.ejs" , {result});
    }) 
    .catch((err)=>{
        console.log(err);
        res.send("Error");
    }); 
});

//New Listing Route
app.get("/listings/new" , (req,res)=>{
    res.render("new.ejs");
});

//Add new Listing in DB
app.post("/listings/new" , async(req,res)=>{
    let {title , description  , price , imageUrl , location , country } = req.body;
    const newList = new Listing({
        title : title,
        description : description,
        image : {
            url : imageUrl,
        },
        price : price ,
        location : location,
        country : country,
    });

    await newList.save();
    res.redirect("/listings");
});

//Individual hotel or villa Route 
app.get("/listings/:id" , (req,res)=>{
    let {id} = req.params;
    Listing.findById(id)
    .then(result =>{
        res.render("individual.ejs" , {result});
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
        res.render("edit.ejs" , {result});
    })
    .catch((err)=>{
        console.log(err);
    });
});

//Saving the Edited Changes in DB
app.put("/listings/:id/edit" , (req,res)=>{
    let {id} = req.params;
    let {title , description, imageUrl , price, location , country} = req.body;
    Listing.findByIdAndUpdate(id , {
        title : title,
        description : description,
        image : {
            url : imageUrl,
        },
        location : location ,
        price : price,
        country : country,
    }, { runValidators : true , new : true})
    .then((result)=>{
        res.redirect(`/listings/${id}`);
    })
    .catch((err)=>{
        console.log(err);
    });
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

app.listen(port , ()=>{
    console.log(`Server running on port ${port}`);
});