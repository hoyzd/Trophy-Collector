// Session-only arcade stamina. Values are fictional gameplay tuning.
export function breathMeter(){
  let charge=1,held=false,active=false,locked=false;
  const release=()=>{held=false;active=false;};
  function press(eligible){
    if(!eligible||locked||charge<=0)return false;
    held=true;active=true;return true;
  }
  function step(dt,eligible){
    if(!eligible)release();
    if(!Number.isFinite(dt)||dt<=0)return;
    if(held&&eligible&&!locked){
      charge=Math.max(0,charge-dt*.25);
      if(charge<=1e-9){charge=0;locked=true;release();}
    }else{
      charge=Math.min(1,charge+dt*.2);
      if(charge>=1-1e-9){charge=1;locked=false;}
    }
  }
  function read(){
    return {charge,active,locked};
  }
  return {press,release,step,read};
}
