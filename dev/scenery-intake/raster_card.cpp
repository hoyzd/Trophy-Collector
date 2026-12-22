// Offline, deterministic orthographic texture rasterizer for static scenery
// cards. No executable or external decoder runs in Trophy Collector.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <limits>
#include <vector>
int main(){
 uint32_t w,h,n,tw,th;std::cin.read((char*)&w,4);std::cin.read((char*)&h,4);std::cin.read((char*)&n,4);
 std::cin.read((char*)&tw,4);std::cin.read((char*)&th,4);
 if(!w||!h||w>2048||h>2048||n>2000000||tw>4096||th>4096)return 1;
 std::vector<uint8_t> tex(2*tw*th*4),out(w*h*4);
 std::vector<float> z(w*h,-std::numeric_limits<float>::infinity());
 std::cin.read((char*)tex.data(),tex.size());
 for(uint32_t i=0;i<n;i++){
  float a[17];std::cin.read((char*)a,sizeof(a));if(!std::cin)return 2;
  const float x0=a[0],y0=a[1],x1=a[5],y1=a[6],x2=a[10],y2=a[11];
  const float dz=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);
  if(std::abs(dz)<1e-7)continue;
  int loX=std::max(0,int(std::floor(std::min({x0,x1,x2}))));
  int hiX=std::min(int(w)-1,int(std::ceil(std::max({x0,x1,x2}))));
  int loY=std::max(0,int(std::floor(std::min({y0,y1,y2}))));
  int hiY=std::min(int(h)-1,int(std::ceil(std::max({y0,y1,y2}))));
  for(int y=loY;y<=hiY;y++)for(int x=loX;x<=hiX;x++){
   float xx=x+.5f,yy=y+.5f;
   float q=((y1-y2)*(xx-x2)+(x2-x1)*(yy-y2))/dz;
   float r=((y2-y0)*(xx-x2)+(x0-x2)*(yy-y2))/dz,s=1-q-r;
   if(q<0||r<0||s<0)continue;
   float depth=q*a[2]+r*a[7]+s*a[12];uint32_t pixel=y*w+x;
   if(depth<=z[pixel])continue;
   float u=q*a[3]+r*a[8]+s*a[13],v=q*a[4]+r*a[9]+s*a[14];
   u-=std::floor(u);v-=std::floor(v);
   uint32_t ix=std::min(tw-1,uint32_t(u*tw)),iy=std::min(th-1,uint32_t(v*th));
   uint32_t material=uint32_t(a[16]);if(material>1)return 3;
   const uint8_t* c=&tex[((material*th+iy)*tw+ix)*4];
   if(c[3]<128)continue;
   z[pixel]=depth;
   for(int k=0;k<3;k++)out[pixel*4+k]=std::min(255.f,c[k]*a[15]);
   out[pixel*4+3]=255;
  }
 }
 std::cout.write((char*)out.data(),out.size());return 0;
}
