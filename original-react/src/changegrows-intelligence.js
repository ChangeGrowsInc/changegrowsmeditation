// ChangeGrows intelligence bridge. Only coarse category enums; never private content.
// Uses the ChangeGrows Accounts browser session, not email matching or local product tokens.
const CORE="https://accounts.changegrowsinc.com";
const ALLOWED_COMPANIES=new Set(["buzzi","boho","wondr","marketplace","clarity","wellness"]);
const ALLOWED_CATEGORIES=new Set(["pdf","image","video","audio","office","business","3d","archive","data","general"]);
const ALLOWED_KINDS=new Set(["tool_opened","tool_completed","feature_favorited","category_viewed","recommendation_clicked","recommendation_dismissed","ad_clicked","ad_hidden"]);
const ALLOWED_PURPOSES=new Set(["product_analytics","experience_personalization","ad_personalization"]);
export async function recordChangeGrowsSignal({company,category,kind="category_viewed",purpose="experience_personalization"}={}){
 if(!ALLOWED_COMPANIES.has(company)||!ALLOWED_CATEGORIES.has(category)||!ALLOWED_KINDS.has(kind)||!ALLOWED_PURPOSES.has(purpose))return false;
 if(typeof document==="undefined"||!document.hasStorageAccess)return false;
 try{if(!await document.hasStorageAccess())return false;}catch{return false}
 try{
  const r=await fetch(CORE+"/api/intelligence/event",{method:"POST",mode:"cors",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({company,category,kind,purpose}),cache:"no-store"});
  return r.ok&&(await r.json()).recorded===true;
 }catch{return false}
}
export async function getChangeGrowsRecommendations(company){
 if(!ALLOWED_COMPANIES.has(company))return [];
 try{
  const r=await fetch(CORE+"/api/intelligence/recommendations?company="+encodeURIComponent(company),{credentials:"include",mode:"cors",cache:"no-store"});
  if(!r.ok)return [];
  const data=await r.json();return Array.isArray(data.recommendations)?data.recommendations:[];
 }catch{return []}
}
