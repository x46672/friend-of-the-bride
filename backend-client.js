// Load as an ES module after configuring the public Supabase URL and publishable key.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
export function connectMarketplace(url, publishableKey) {
 const db=createClient(url,publishableKey);
 const unwrap=async promise=>{const {data,error}=await promise;if(error)throw error;return data;};
 const member=async()=>{const {user}=await unwrap(db.auth.getUser());if(!user)throw Error('Sign in required');return user.id;};
 return {
  signUp:(email,password)=>unwrap(db.auth.signUp({email,password})),
  signIn:(email,password)=>unwrap(db.auth.signInWithPassword({email,password})),
  socialSignIn:(provider,redirectTo)=>unwrap(db.auth.signInWithOAuth({provider,options:{redirectTo}})),
  signOut:()=>unwrap(db.auth.signOut()),
  session:()=>unwrap(db.auth.getSession()),
  onAuthChange:callback=>db.auth.onAuthStateChange(callback),
  profile:async()=>unwrap(db.from('profiles').select('*').eq('id',await member()).maybeSingle()),
  saveProfile:async p=>unwrap(db.from('profiles').upsert({id:await member(),first_name:p.first_name,last_name:p.last_name,location:p.location,bio:p.bio,photo_url:p.photo_url}).select().single()),
  weddings:()=>unwrap(db.from('weddings').select('*').eq('status','published').order('wedding_date')),
  myWeddings:async()=>unwrap(db.from('weddings').select('*').eq('host_id',await member())),
  createWedding:async w=>unwrap(db.from('weddings').insert({host_id:await member(),title:w.title,location:w.location,wedding_date:w.wedding_date,style:w.style,description:w.description,photo_url:w.photo_url,price_cents:w.price_cents,seats:w.seats}).select().single()),
  publishWedding:wedding=>unwrap(db.rpc('publish_wedding',{wedding})),
  requestInvitation:(wedding,introduction)=>unwrap(db.rpc('request_invitation',{wedding,introduction})),
  decideInvitation:(invitation,accept)=>unwrap(db.rpc('decide_invitation',{invitation,accept})),
  invitations:()=>unwrap(db.from('invitations').select('*').order('created_at',{ascending:false})),
  bookings:()=>unwrap(db.from('bookings').select('*')),
  verification:async()=>unwrap(db.from('identity_checks').select('status,verified_at').eq('member_id',await member()).maybeSingle())
 };
}
