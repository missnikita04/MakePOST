const express=require('express');
const app=express();
const userModel=require('./model/user');
const postModel=require('./model/post');
const cookieParser = require('cookie-parser');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const crypto=require('crypto');
const path=require('path');
const upload=require('./config/multer');

app.set("view engine",'ejs');
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());  //to read cookie
app.use(express.static(path.join(__dirname,'public')));

app.get('/',(req,res)=>{
   res.render('index');

})
app.get('/login',(req,res)=>{
    res.render('login');

})

app.get('/profile/upload',(req,res)=>{
    res.render('profileupload.ejs');

})
//add middleware upload.single
app.post('/upload', isLoggedIN, upload.single("image"), async (req,res) => {
    if (!req.file) {
        return res.status(400).send("No file uploaded");
    }

    let user = await userModel.findOne({ email: req.user.email });
    user.profilepic = req.file.filename;
    await user.save();

    res.redirect('/profile');
});



//show post details in all post
app.get('/profile',isLoggedIN,async(req,res)=>{
    //after populate its a array
    let user=await userModel.findOne({email:req.user.email}).populate('posts');
    console.log('posts');
    // console.log(req.user);
    res.render('profile',{user});


})

//like
app.get('/like/:id',isLoggedIN,async(req,res)=>{
    //after populate its a array
    let post=await postModel.findOne({_id:req.params.id}).populate('user');
    //check  if likes arrray me user id nhi to push kro 
    if(post.likes.indexOf(req.user.userid)=== -1){
    post.likes.push(req.user.userid);
    }
    else{
        post.likes.splice(post.likes.indexOf(req.user.userid),1);
    }

   await post.save();
    // console.log('posts');
    // console.log(req.user);
    res.redirect('/profile');

})

//----EDIT---------//
app.get('/edit/:id',isLoggedIN,async(req,res)=>{
    //after populate its a array
    let post=await postModel.findOne({_id:req.params.id}).populate('user');
    res.render('edit.ejs',{post});   //send data of post to edit.ejs

})
//Update post

app.post('/update/:id', isLoggedIN, async (req, res) => {
    const { content } = req.body;

    // Find the post and update content
    await postModel.findByIdAndUpdate(req.params.id, { content });

    res.redirect('/profile'); // redirect after updating
});


//delet post
// Delete post
app.get('/delete/:id', isLoggedIN, async (req, res) => {
  try {
    const postId = req.params.id;

    // Find the post
    const post = await postModel.findById(postId);
    if (!post) return res.status(404).send("Post not found");

    // Only allow the user who created the post to delete it
    if (post.user.toString() !== req.user.userid) {
      return res.status(403).send("You are not authorized to delete this post");
    }

    // Remove post from user's posts array
    await userModel.findByIdAndUpdate(post.user, {
      $pull: { posts: postId }
    });

    // Delete the post
    await postModel.findByIdAndDelete(postId);

    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});





//create post
//

app.post('/post',isLoggedIN,async(req,res)=>{
    let {content}=req.body;
    let user=await userModel.findOne({email:req.user.email})
   let post=await postModel.create({
        user:user._id,
        content
    })
    //push the post id into post array
    user.posts.push(post._id);
    await user.save();
    res.redirect('/profile');
})



//craete account 
app.post('/register', async(req,res)=>{
    let {email,password,username,name,age}=req.body;
    //check alreay user exist or not

    let user=await userModel.findOne({email});
    //if user are already exist
    if(user) return res.status(500).send("user alreay registered");

     bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async(err,hash)=>{
            // console.log(hash)
           let user= await userModel.create({
                username,
                email,
                age,
                name,
                password:hash,
            })
            
            //save email and userid of createed user 
           let token= jwt.sign({email:email,userid:user._id},'shhhh');
           res.cookie('token',token);
         res.redirect('/login');


        })
       
     })



})

//login
app.post('/login',async(req,res)=>{
    let {email,password}=req.body;
    let user=await userModel.findOne({email})
    if(!user) return res.status(500).send("Something went wrong");

    //check whether the password is correct or not and result will be in true or false format
    bcrypt.compare(password,user.password,(err,result)=>{
        if(result){
             let token= jwt.sign({email:email,userid:user._id},'shhhh');
           res.cookie('token',token);

            res.status(200).redirect('/profile');

        } 
            //if true then login otherwise rediretc to login page
        if (!result) {
    return res.redirect("/login"); // stop here
  }

    })
    
})

//logOut
app.get('/logout',(req,res)=>{
    res.cookie("token","");  //set cookie as empty to logout
    res.redirect('/login');
})

//check if we are logge in then they have token or not if token then then show the decrypt details of user
function isLoggedIN(req,res,next) {
    if(req.cookies.token === "")res.redirect('/login')
    else{
       let data= jwt.verify(req.cookies.token, 'shhhh');
        req.user=data;
         next();
    }
   

  }



app.listen(3000);