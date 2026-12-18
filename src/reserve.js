// Standalone Free Hunt habitat. No campaign indices or continent gates move.
export const deer = ["Whitetail","Mule","Elk","Moose"].map((name,i)=>({
  name,type:"deer",horn:true,hostile:false,speed:[7,6,6,5][i],
  size:[1,1.12,1.48,1.82][i],color:["#996242","#846e59","#97704a","#503929"][i]
}));
export const reserve = 6;
