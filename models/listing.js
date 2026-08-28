const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const listingSchema = Schema({
    title :{
        type : String,
        required : true,
    },
    description : {
        type : String,
        minlength : [30, "Description too short"],
        maxlength : [500, "Description too long"],
        required : true,
    },
    image: {
        filename: {
           type: String,
           default: "listingimage"
        },
        url: {
         type: String,
         default: "https://images.unsplash.com/photo-1559767949-0faa5c7e9992?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8YWlyYm5ifGVufDB8fDB8fHww",
         set: (v) =>
            v?.trim() === "" 
            ? "https://images.unsplash.com/photo-1559767949-0faa5c7e9992?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8YWlyYm5ifGVufDB8fDB8fHww"
            : v,
        }
    },
    price : {
        type : Number,
        required : true,
    },
    location : {
        type : String,
        required : true,
    },
    country : {
        type : String,
        required : true,
    }
});

const Listing = new mongoose.model("Listing" , listingSchema);

module.exports = Listing;