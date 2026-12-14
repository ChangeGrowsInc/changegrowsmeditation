import React from "react";
import {useAuth} from "./context.jsx";
import "./account.css";

const accounts="https://accounts.changegrowsinc.com";
const wellness="https://wellness.changegrowsinc.com";
const back=wellness+"/account";
const login=accounts+"/login?return_to="+encodeURIComponent(back);
const logout=accounts+"/logout?return_to="+encodeURIComponent(wellness+"/");

export default function WellnessAccount(){
 const {user}=useAuth();
 return <main className="cg-wellness-account">
  <div className="cg-wellness-account-card">
   <span className="cg-wellness-account-eyebrow">Your ChangeGrows account</span>
   <h1>{user?"Welcome back":"Your account"}</h1>
   {user?<><div className="cg-wellness-account-identity"><span className="cg-wellness-account-avatar" aria-hidden="true">{(user.email||"C").charAt(0).toUpperCase()}</span><div><strong>{user.email||"Your ChangeGrows account"}</strong><p>Connected to ChangeGrows Wellness</p></div></div><div className="cg-wellness-account-actions"><a href="/membership">Membership</a><a className="cg-wellness-account-logout" href={logout}>Sign out</a></div></>:<><p>Sign in with your ChangeGrows account to keep your Wellness experience connected.</p><a className="cg-wellness-account-primary" href={login}>Continue with Google or email</a></>}
  </div>
 </main>
}