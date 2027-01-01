"use strict";
(() => {
 const $=id=>document.getElementById(id), feedback=(s)=>{$("auth-feedback").textContent=s};
 const config={apiKey:"AIzaSyAt8KtzQp3-w_dLVlRBEKX-SBkI41eONWw",authDomain:"resride-7f0e5.firebaseapp.com",projectId:"resride-7f0e5",storageBucket:"resride-7f0e5.firebasestorage.app",messagingSenderId:"658598770196",appId:"1:658598770196:web:e22cb30723955dd2d69901",measurementId:"G-L6086SJ7JF"};
 let session, user=null, busy=false;
 function init(){return session ||= Promise.all([import("https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js"),import("https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js")]).then(([app,sdk])=>{const auth=sdk.getAuth(app.initializeApp(config));sdk.onAuthStateChanged(auth,u=>{user=u;$("auth-state").textContent=u?"Signed in as "+(u.displayName||u.email||"RESRIDE user"):"Guest demo · sign-in optional";$("account-button").textContent=u?"Account":"Sign in";$("auth-form-area").hidden=!!u;$("auth-logout").hidden=!u;});return {auth,sdk};}).catch(e=>{session=null;throw e})}
 const buttons=["auth-register","auth-reset","auth-google","auth-logout"];
 function message(e){const code=e?.code||"";return code.includes("unauthorized-domain")?"This domain needs authorization in the original Firebase project. You can continue as a guest.":code.includes("popup-closed")?"Sign-in window closed. Please try again.":code.includes("invalid-credential")||code.includes("wrong-password")?"Email or password is incorrect.":code.includes("too-many-requests")?"Too many attempts. Try later.":code.includes("email-already-in-use")?"An account already exists for this email. Sign in or reset your password.":"Authentication could not be completed. Check your connection or Firebase configuration."}
 async function run(action){if(busy)return;busy=true;buttons.forEach(id=>$(id).disabled=true);feedback("Connecting securely…");try{const a=await init();await action(a)}catch(e){feedback(message(e))}finally{busy=false;buttons.forEach(id=>$(id).disabled=false);$("auth-password").value=""}}
 $("auth-form").addEventListener("submit",e=>{e.preventDefault();run(async({auth,sdk})=>{await sdk.signInWithEmailAndPassword(auth,$("auth-email").value.trim(),$("auth-password").value);feedback("Signed in.")})});
 $("auth-register").addEventListener("click",()=>{if(!$("auth-form").reportValidity())return;run(async({auth,sdk})=>{await sdk.createUserWithEmailAndPassword(auth,$("auth-email").value.trim(),$("auth-password").value);feedback("Account created.")})});
 $("auth-reset").addEventListener("click",()=>{if(!$("auth-email").reportValidity())return;run(async({auth,sdk})=>{await sdk.sendPasswordResetEmail(auth,$("auth-email").value.trim());feedback("If eligible, a password-reset email will be sent.")})});
 $("auth-google").addEventListener("click",()=>run(async({auth,sdk})=>{await sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider());feedback("Signed in with Google.")}));
 $("auth-logout").addEventListener("click",()=>run(async({auth,sdk})=>{await sdk.signOut(auth);feedback("Signed out.")}));
 window.ResrideAuth={getToken:async()=>{const {auth}=await init();await auth.authStateReady();return auth.currentUser?auth.currentUser.getIdToken():null}};
 init().catch(()=>feedback("Firebase unavailable. Guest demo remains available."));
})();
