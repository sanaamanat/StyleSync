const express = require("express");
const ClothingItem = require("../models/ClothingItem");
const { isLoggedIn } = require("../middleware/auth");
const { upload, saveImage, removeUploadedImage } = require("../middleware/upload");
const router = express.Router();
router.use(isLoggedIn);
router.get("/", async (req,res) => {
  try { const items=await ClothingItem.find({owner:req.session.user.id}).sort({createdAt:-1}); res.render("wardrobe/index",{title:"My wardrobe",items}); }
  catch(error){ req.flash("error","Could not load your wardrobe. Please try again."); res.redirect("/"); }
});
router.get("/new",(_req,res)=>res.render("wardrobe/form",{title:"Add clothing",item:null}));
router.post("/",upload.single("imageFile"),async(req,res)=>{
  try { const {name,category,color,season,imageUrl,notes}=req.body; const image=req.file?await saveImage(req.file,req.session.user.id):(imageUrl||"").trim();
    await ClothingItem.create({name,category,color,season,imageUrl:image,notes,owner:req.session.user.id});
    req.flash("success","Your clothing item and image have been saved."); res.redirect("/wardrobe");
  } catch(error){  req.flash("error",error.message||"Please enter a name, category and color."); res.redirect("/wardrobe/new"); }
});
router.get("/:id/edit",async(req,res)=>{ const item=await ClothingItem.findOne({_id:req.params.id,owner:req.session.user.id}); if(!item)return res.status(404).render("404",{title:"Item not found"}); res.render("wardrobe/form",{title:"Edit clothing",item}); });
router.put("/:id",upload.single("imageFile"),async(req,res)=>{
  try { const item=await ClothingItem.findOne({_id:req.params.id,owner:req.session.user.id});
    if(!item){return res.status(404).render("404",{title:"Item not found"});}
    const {name,category,color,season,imageUrl,notes}=req.body; const oldImage=item.imageUrl; let nextImage=oldImage;
    if(req.file) nextImage=await saveImage(req.file,req.session.user.id); else if(req.body.removeImage==="true") nextImage=""; else if(typeof imageUrl==="string"&&imageUrl.trim()) nextImage=imageUrl.trim();
    Object.assign(item,{name,category,color,season,imageUrl:nextImage,notes}); await item.save(); if(oldImage!==nextImage)removeUploadedImage(oldImage);
    req.flash("success","Wardrobe item updated."); res.redirect("/wardrobe");
  } catch(error){req.flash("error",error.message||"Could not update this item.");res.redirect(`/wardrobe/${req.params.id}/edit`);}
});
router.post("/:id/favourite",async(req,res)=>{const item=await ClothingItem.findOne({_id:req.params.id,owner:req.session.user.id});if(item){item.favourite=!item.favourite;await item.save();}res.redirect("/wardrobe");});
router.post("/:id/worn",async(req,res)=>{await ClothingItem.updateOne({_id:req.params.id,owner:req.session.user.id},{$inc:{wearCount:1}});res.redirect("/wardrobe");});
router.delete("/:id",async(req,res)=>{const item=await ClothingItem.findOneAndDelete({_id:req.params.id,owner:req.session.user.id});if(item)removeUploadedImage(item.imageUrl);req.flash("success","Wardrobe item deleted.");res.redirect("/wardrobe");});
router.use((error,req,res,next)=>{if(!error)return next();req.flash("error",error.code==="LIMIT_FILE_SIZE"?"Image is too large. Please choose an image under 4 MB.":error.message||"The image could not be uploaded.");res.redirect(req.method==="PUT"?`/wardrobe/${req.params.id}/edit`:"/wardrobe/new");});
module.exports=router;
