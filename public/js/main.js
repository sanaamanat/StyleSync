document.addEventListener("DOMContentLoaded",()=>{
 const toggle=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");if(toggle&&nav)toggle.addEventListener("click",()=>nav.classList.toggle("open"));
 const input=document.getElementById("imageFile"),preview=document.getElementById("imagePreview"),empty=document.getElementById("previewEmpty"),remove=document.getElementById("removeImage"),flag=document.getElementById("removeImageFlag"),zone=document.getElementById("uploadDropzone"),url=document.getElementById("imageUrl");let objectUrl=null;
 if(input&&preview){const show=async file=>{if(!file)return;file=await shrink(file);if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)){alert("Please choose a JPG, PNG, WEBP or GIF image.");input.value="";return;}if(file.size>4*1024*1024){alert("Please choose an image smaller than 4 MB.");input.value="";return;}if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(file);preview.src=objectUrl;preview.hidden=false;if(empty)empty.hidden=true;if(remove)remove.hidden=false;if(flag)flag.value="false";if(url)url.value="";};
 input.addEventListener("change",()=>show(input.files[0]));if(zone){["dragenter","dragover"].forEach(t=>zone.addEventListener(t,e=>{e.preventDefault();zone.classList.add("drag-active");}));["dragleave","drop"].forEach(t=>zone.addEventListener(t,e=>{e.preventDefault();zone.classList.remove("drag-active");}));zone.addEventListener("drop",e=>{const file=e.dataTransfer.files[0];if(file){const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;show(file);}});}
 if(remove)remove.addEventListener("click",()=>{input.value="";preview.removeAttribute("src");preview.hidden=true;if(empty)empty.hidden=false;remove.hidden=true;if(flag)flag.value="true";if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;});
 if(url)url.addEventListener("change",()=>{const value=url.value.trim();if(value){preview.src=value;preview.hidden=false;if(empty)empty.hidden=true;if(remove)remove.hidden=false;if(flag)flag.value="false";}});
 }
 document.querySelectorAll(".alert").forEach(el=>setTimeout(()=>{el.style.opacity="0";setTimeout(()=>el.remove(),450);},4500));
});


document.addEventListener("DOMContentLoaded", () => {
  // Visual outfit designer: filter wardrobe cards and update the live photo preview.
  const clothingGrid = document.getElementById("visualClothingGrid");
  if (clothingGrid) {
    const cards = Array.from(clothingGrid.querySelectorAll(".visual-clothing-card"));
    const count = document.getElementById("selectedCount");
    const previewGrid = document.getElementById("selectedPreviewGrid");
    const summary = document.getElementById("previewSummary");
    const search = document.getElementById("outfitSearch");
    const noResults = document.getElementById("noSearchResults");
    let activeCategory = "All";
    const refreshOutfitPreview = () => {
      const selected = cards.filter(card => card.querySelector(".clothing-choice").checked);
      if (count) count.textContent = selected.length;
      if (summary) summary.textContent = selected.length ? selected.length + (selected.length === 1 ? " piece selected" : " pieces selected") : "No pieces selected yet";
      if (!previewGrid) return;
      previewGrid.innerHTML = "";
      if (!selected.length) { previewGrid.innerHTML = '<div class="preview-empty-tile"><span>＋</span><small>Select clothes to start</small></div>'; return; }
      selected.forEach(card => {
        const photo = card.querySelector(".clothing-photo");
        const name = card.querySelector(".clothing-card-info strong")?.textContent || "Clothing";
        const tile = document.createElement("div"); tile.className = "selected-preview-tile";
        if (photo && photo.getAttribute("src")) { const img = document.createElement("img"); img.src = photo.getAttribute("src"); img.alt = name; tile.appendChild(img); }
        else { const placeholder = document.createElement("span"); placeholder.className = "selected-preview-placeholder"; placeholder.textContent = "✳"; tile.appendChild(placeholder); }
        const caption = document.createElement("small"); caption.textContent = name; tile.appendChild(caption); previewGrid.appendChild(tile);
      });
    };
    const applyFilters = () => {
      const term = (search?.value || "").trim().toLowerCase(); let visible = 0;
      cards.forEach(card => { const matchCategory = activeCategory === "All" || card.dataset.category === activeCategory; const matchSearch = !term || card.dataset.name.includes(term) || card.dataset.category.toLowerCase().includes(term); card.hidden = !(matchCategory && matchSearch); if (!card.hidden) visible++; });
      if (noResults) noResults.hidden = visible !== 0;
    };
    cards.forEach(card => { const checkbox = card.querySelector(".clothing-choice"); checkbox.addEventListener("change", () => { card.classList.toggle("is-selected", checkbox.checked); refreshOutfitPreview(); }); });
    document.querySelectorAll(".filter-chip").forEach(button => button.addEventListener("click", () => { activeCategory = button.dataset.filter; document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active", chip === button)); applyFilters(); }));
    if (search) search.addEventListener("input", applyFilters);
    refreshOutfitPreview();
  }

});

// Resize big photos in the browser so uploads stay small and pages load fast.
async function shrink(file) {
  const input = document.getElementById("imageFile");
  if (!/jpeg|png|webp/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = bmp.width * k; c.height = bmp.height * k;
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/webp", 0.82));
    const small = new File([blob], "photo." + blob.type.split("/")[1], { type: blob.type });
    const dt = new DataTransfer(); dt.items.add(small); input.files = dt.files; return small;
  } catch (e) { return file; }
}

document.addEventListener("DOMContentLoaded", () => {
  const theme = document.getElementById("themeToggle");
  const label = () => theme.textContent = document.body.classList.contains("dark") ? "Light mode" : "Dark mode";
  if (theme) { label(); theme.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark"); label();
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  }); }
  const search = document.getElementById("closetSearch"), filter = document.getElementById("closetFilter");
  const apply = () => document.querySelectorAll(".item-card").forEach(card => {
    const f = filter.value, d = card.dataset;
    card.hidden = !(d.search.includes(search.value.trim().toLowerCase()) && (!f || (f === "fav" ? d.fav === "1" : d.category === f)));
  });
  if (search) { search.addEventListener("input", apply); filter.addEventListener("change", apply); }
  document.getElementById("surpriseMe")?.addEventListener("click", () => {
    const boxes = [...document.querySelectorAll(".clothing-choice")];
    boxes.filter(b => b.checked).forEach(b => b.click());
    const pick = cat => { const l = boxes.filter(b => b.closest("[data-category]").dataset.category === cat); if (l.length) l[Math.floor(Math.random() * l.length)].click(); };
    const dress = boxes.some(b => b.closest("[data-category]").dataset.category === "Dresses") && Math.random() < 0.4;
    (dress ? ["Dresses"] : ["Tops", "Bottoms"]).concat("Shoes", "Accessories").forEach(pick);
  });
});

// Highlight the current page in the header.
document.querySelectorAll("#mainNav a:not(.nav-cta)").forEach(a => { if (a.pathname === location.pathname) a.setAttribute("aria-current", "page"); });
