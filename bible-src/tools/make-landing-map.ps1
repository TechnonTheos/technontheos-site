# Renders the faint, unlabeled relief map behind the landing page on desktop.
# Jerusalem is the exact centre of the image; it reaches from the Nile valley
# (27 N) to Cyprus and Antioch (36 N), and from Crete to Mesopotamia.
# Usage: tools\make-landing-map.ps1 -TileDir <cached z6 terrain tiles> -Out landing-map.jpg
param([string]$TileDir, [string]$Out, [double]$Scale = 2)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.IO;
public class LandMap {
  public static void Render(string dir, string outPath, double scale){
    int z=6, tx0=34, tx1=41, ty0=24, ty1=26, NX=tx1-tx0+1, NY=ty1-ty0+1, W=NX*256, H=NY*256;
    float[] E=new float[W*H];
    for(int tx=0;tx<NX;tx++) for(int ty=0;ty<NY;ty++){
      using(var bmp=new Bitmap(Path.Combine(dir, z+"_"+(tx0+tx)+"_"+(ty0+ty)+".png"))){
        var d=bmp.LockBits(new Rectangle(0,0,256,256), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] buf=new byte[d.Stride*256]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0, buf, 0, buf.Length); int st=d.Stride; bmp.UnlockBits(d);
        for(int py=0;py<256;py++) for(int px=0;px<256;px++){ int o=py*st+px*4; E[(ty*256+py)*W+tx*256+px]=buf[o+2]*256f+buf[o+1]+buf[o]/256f-32768f; }
      }
    }
    // water = low ground joined to the open sea (or deep, like the Dead Sea), so the Qattara depression stays land
    bool[] sea=new bool[W*H]; var q=new System.Collections.Generic.Stack<int>();
    for(int i=0;i<W*H;i++){ int x=i%W, y=i/W; bool edge=x==0||y==0||x==W-1||y==H-1; if(E[i]<=0.5f && (edge||E[i]< -150f)){ sea[i]=true; q.Push(i); } }
    while(q.Count>0){ int i=q.Pop(), x=i%W, y=i/W;
      foreach(int j in new int[]{ x>0?i-1:-1, x<W-1?i+1:-1, y>0?i-W:-1, y<H-1?i+W:-1 }) if(j>=0 && !sea[j] && E[j]<=0.5f){ sea[j]=true; q.Push(j); } }
    // Jerusalem in global z6 pixels, then a box centred on it that stays inside the tiles
    double lat=31.7778*Math.PI/180, lon=35.2315;
    double gx=(lon+180)/360*64*256, gy=(1-Math.Log(Math.Tan(lat)+1/Math.Cos(lat))/Math.PI)/2*64*256;
    double cx=gx-tx0*256, cy=gy-ty0*256;
    double hw=Math.Min(cx, W-1-cx), hh=Math.Min(cy, H-1-cy);
    int ow=(int)(2*hw*scale), oh=(int)(2*hh*scale);
    double mpp=40075016.0*Math.Cos(lat)/(64*256)/scale; // metres per output pixel
    Func<double,double,double> h=(x,y)=>{
      x=Math.Max(0,Math.Min(W-1.001,x)); y=Math.Max(0,Math.Min(H-1.001,y));
      int ix=(int)x, iy=(int)y; double fx=x-ix, fy=y-iy;
      double a=E[iy*W+ix], b=E[iy*W+ix+1], c=E[(iy+1)*W+ix], e=E[(iy+1)*W+ix+1];
      return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+e*fx)*fy;
    };
    var outBmp=new Bitmap(ow, oh, PixelFormat.Format24bppRgb);
    var od=outBmp.LockBits(new Rectangle(0,0,ow,oh), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
    byte[] ob=new byte[od.Stride*oh];
    double lx=-0.55, ly=-0.6, lz=0.58; double ln=Math.Sqrt(lx*lx+ly*ly+lz*lz); lx/=ln; ly/=ln; lz/=ln;
    for(int y=0;y<oh;y++) for(int x=0;x<ow;x++){
      double sx=cx-hw+x/scale, sy=cy-hh+y/scale, s=1/scale;
      double e0=h(sx,sy);
      double r,g,bl;
      if(sea[(int)Math.Round(Math.Min(H-1,sy))*W+(int)Math.Round(Math.Min(W-1,sx))]){ r=196; g=212; bl=214; }
      else {
        double dx=(h(sx+s,sy)-h(sx-s,sy))/(2*mpp)*6, dy=(h(sx,sy+s)-h(sx,sy-s))/(2*mpp)*6;
        double nl=Math.Sqrt(dx*dx+dy*dy+1); double sh=(-dx*lx-dy*ly+lz)/nl;
        double t=Math.Min(1,Math.Max(0,e0/2200));
        r=226-70*t; g=208-80*t; bl=168-80*t;
        double k=0.45+0.75*Math.Max(0,sh); r*=k; g*=k; bl*=k;
      }
      int o=y*od.Stride+x*3; ob[o]=(byte)Math.Min(255,bl); ob[o+1]=(byte)Math.Min(255,g); ob[o+2]=(byte)Math.Min(255,r);
    }
    System.Runtime.InteropServices.Marshal.Copy(ob, 0, od.Scan0, ob.Length); outBmp.UnlockBits(od);
    var enc=Array.Find(ImageCodecInfo.GetImageEncoders(), c=>c.MimeType=="image/jpeg");
    var ep=new EncoderParameters(1); ep.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 72L);
    outBmp.Save(outPath, enc, ep);
    Console.WriteLine(ow+"x"+oh+" Jerusalem at centre");
  }
}
"@
[LandMap]::Render($TileDir, $Out, $Scale)
