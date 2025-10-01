const multer=require('multer');
const path=require('path');
const crypto=require('crypto');


//to understand ---lec-29
//Set up disk storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    //kaha pr jana h folder me
    cb(null, './public/images/uploads')
  },
  //filename me filename upload krte h ki kis name se hoga
  filename: function (req, file, cb) {
    //make filename unique 
    crypto.randomBytes(12,(err,name)=>{
      //calc name
      //extname--->take the extension of original file
      const fn=name.toString('hex')+path.extname(file.originalname);
      //set the file name
      //null-err
    cb(null, fn)

    })
  }
})

const upload = multer({ storage: storage });
module.exports=upload;



//export Upload varibale 