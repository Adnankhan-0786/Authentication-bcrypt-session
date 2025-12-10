let express=require("express");
let app=express();
let port=8000;
app.use(express.urlencoded({extended:false})) /// for form data accptence
app.use(express.json());
app.set("view engine","ejs");
let session= require("express-session");
let bcrypt=require("bcryptjs");
let mongoose=require("mongoose");

app.use(session({
    secret:'secret123',
    resave:false,
    saveUninitialized:false

}))



  let User = require('./model/user.model');
                                                  // ✔ exact




// data base connection ......

mongoose.connect('mongodb://127.0.0.1:27017/user-crud')
.then(()=>console.log('connect'))




let checklogin=(req,res,next)=>{
    if(req.session.user){
        next()
    }else{
        res.redirect('login')
    }
}


app.get('/',checklogin, (req,res)=>{
  res.send(` <h1> Home page  </h1>    <p>HELLO,${req.session.user}</p> `)
});



app.get('/profile',checklogin, (req,res)=>{
  res.send(` <h1>  this is profile page </h1>    <p>HELLO,${req.session.user}</p> `)
});

app.get('/Register',(req,res)=>{
    res.render("Register",{error:null})

});


app.get('/login',(req,res)=>{   
    res.render("login",{error:null})  // error null is used to avoid undefined error on first load

});


app.post('/Register', async (req,res)=>{
    // body is use to get the responce .. object distructor is used here
    const {username,userpassword}=req.body
    const hasedPassword = await bcrypt.hash(userpassword,10)
   // res.send({username, hasedPassword})// ye to page me dikhana HO TO to ye use kre    lekin hame data base me store karna h....\
  await User.create({username,userpassword:hasedPassword }) // ab redirect bhi krna h login page pe..
  res.redirect('/login');

});


app.post('/login',async(req,res)=>{
    const {username,userpassword}=req.body
   const user=await User.findOne({username})
   if(!user) return res.render('login',{error:`user not found`})

const isMatch =await bcrypt.compare(userpassword,user.userpassword)
 if(!isMatch) return res.render('login',{error:`wrong password`})

 req.session.user=username




    res.redirect('/');

});

app.get('/logout',(req,res)=>{
    req.session.destroy(()=>{
        res.redirect('/login')
    })
})



app.listen(port ,()=>{
console.log("your port is working on 8000")
});