param([string]$TileDir, [string]$OutDir)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.IO;
public class Terr {
  public int Z, X0, Y0, NX, NY, W, H; public float[] E;
  public void Load(string dir, int z, int x0, int x1, int y0, int y1){
    Z=z; X0=x0; Y0=y0; NX=x1-x0+1; NY=y1-y0+1; W=NX*256; H=NY*256; E=new float[W*H];
    for(int tx=0;tx<NX;tx++) for(int ty=0;ty<NY;ty++){
      using(var bmp=new Bitmap(Path.Combine(dir, z+"_"+(x0+tx)+"_"+(y0+ty)+".png"))){
        var d=bmp.LockBits(new Rectangle(0,0,256,256), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] buf=new byte[d.Stride*256]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0, buf, 0, buf.Length); int st=d.Stride; bmp.UnlockBits(d);
        for(int py=0;py<256;py++) for(int px=0;px<256;px++){ int o=py*st+px*4; E[(ty*256+py)*W+tx*256+px]=buf[o+2]*256f+buf[o+1]+buf[o]/256f-32768f; }
      }
    }
  }
  public float Sample(double lat,double lon){
    double n=Math.Pow(2,Z), fx=(lon+180)/360*n, r=lat*Math.PI/180, fy=(1-Math.Log(Math.Tan(r)+1/Math.Cos(r))/Math.PI)/2*n;
    double px=(fx-X0)*256-0.5, py=(fy-Y0)*256-0.5; int ix=(int)Math.Floor(px), iy=(int)Math.Floor(py); double ax=px-ix, ay=py-iy;
    if(ix<0){ix=0;ax=0;} if(iy<0){iy=0;ay=0;} if(ix>W-2){ix=W-2;ax=1;} if(iy>H-2){iy=H-2;ay=1;}
    float a=E[iy*W+ix], b=E[iy*W+ix+1], c=E[(iy+1)*W+ix], d=E[(iy+1)*W+ix+1];
    return (float)((a*(1-ax)+b*ax)*(1-ay)+(c*(1-ax)+d*ax)*ay);
  }
}
public static class Rend {
  static double[] HE={-450,-200,0,150,400,700,1000,1500,2200,2800};
  static int[,] HC={{190,208,152},{203,216,160},{212,221,168},{226,226,180},{234,224,186},{227,208,165},{213,190,149},{191,167,130},{222,216,205},{246,246,246}};
  static double Cl(double v){return v<0?0:v>1?1:v;}
  public static bool InPoly(double lat,double lon,double[] p){ bool c=false; int n=p.Length/2; for(int i=0,j=n-1;i<n;j=i++){ double yi=p[2*i],xi=p[2*i+1],yj=p[2*j],xj=p[2*j+1]; if(((yi>lat)!=(yj>lat)) && (lon<(xj-xi)*(lat-yi)/(yj-yi)+xi)) c=!c; } return c; }
  public static string Make(Terr t,double s,double n,double w,double e,double step,string outPath,double zf,double[] gal,double[] dead,long q){
    int Wd=(int)Math.Round((e-w)/step), Hd=(int)Math.Round((n-s)/step);
    float[] el=new float[Wd*Hd];
    for(int y=0;y<Hd;y++){ double lat=n-(y+0.5)*step; for(int x=0;x<Wd;x++) el[y*Wd+x]=t.Sample(lat,w+(x+0.5)*step); }
    var bmp=new Bitmap(Wd,Hd,PixelFormat.Format24bppRgb);
    var d=bmp.LockBits(new Rectangle(0,0,Wd,Hd),ImageLockMode.WriteOnly,PixelFormat.Format24bppRgb);
    byte[] buf=new byte[d.Stride*Hd];
    double Lx=-0.5, Ly=0.5, Lz=0.7071; int water=0;
    for(int y=0;y<Hd;y++){ double lat=n-(y+0.5)*step; double dxm=step*111320*Math.Cos(lat*Math.PI/180), dym=step*111320;
      for(int x=0;x<Wd;x++){ double lon=w+(x+0.5)*step; float ev=el[y*Wd+x];
        int xl=Math.Max(0,x-1), xr=Math.Min(Wd-1,x+1), yu=Math.Max(0,y-1), yd=Math.Min(Hd-1,y+1);
        double gx=(el[y*Wd+xr]-el[y*Wd+xl])/((xr-xl)*dxm), gy=(el[yu*Wd+x]-el[yd*Wd+x])/((yd-yu)*dym);
        double nx=-zf*gx, ny=-zf*gy, nz=1, nl=Math.Sqrt(nx*nx+ny*ny+1); double sh=(nx*Lx+ny*Ly+nz*Lz)/nl;
        bool rift = (lon>35.3 && lon<35.8 && lat>29.6 && lat<33.3) || (lon>35.0 && lon<35.8 && lat>29.6 && lat<31.5);   // the Jordan rift and the Arabah
        double R,G,B;
        bool isSea = ev<=0.5 && !rift;
        bool isLake = (gal!=null && InPoly(lat,lon,gal) && ev< -190) || (dead!=null && InPoly(lat,lon,dead) && ev< -385);
        if(isSea){ R=180;G=209;B=227; }
        else if(isLake){ R=166;G=201;B=223; water++; }
        else {
          int i=0; while(i<HE.Length-2 && ev>HE[i+1]) i++;
          double f=Cl((ev-HE[i])/(HE[i+1]-HE[i]));
          R=HC[i,0]+(HC[i+1,0]-HC[i,0])*f; G=HC[i,1]+(HC[i+1,1]-HC[i,1])*f; B=HC[i,2]+(HC[i+1,2]-HC[i,2])*f;
          double a=Math.Max(Cl((31.45-lat)/0.5), Cl((lon-36.05)/0.35));
          if(lat>31.3&&lat<31.95&&lon>35.27&&lon<35.45) a=Math.Max(a,0.65);
          if(lon<34.25&&lat<31.3) a=1;
          bool delta = lat>30.0 && lat<31.65 && lon>30.15 && lon<32.0 && ev<40;
          bool nile = lat<=30.0 && Math.Abs(lon-(31.05+(lat-28.6)*0.13))<0.12 && ev<120;
          if(delta||nile) a=0;
          if(ev>1300) a*=0.3;
          R+= (236-R)*a*0.8; G+=(217-G)*a*0.8; B+=(170-B)*a*0.8;
          if(delta||nile){ R=R*0.93; G=G*0.98; B=B*0.85; }
          double m=0.58+0.6*sh; R*=m; G*=m; B*=m;
        }
        int o=y*d.Stride+x*3; buf[o]=(byte)Math.Max(0,Math.Min(255,B)); buf[o+1]=(byte)Math.Max(0,Math.Min(255,G)); buf[o+2]=(byte)Math.Max(0,Math.Min(255,R));
      }}
    System.Runtime.InteropServices.Marshal.Copy(buf,0,d.Scan0,buf.Length); bmp.UnlockBits(d);
    var enc=Array.Find(ImageCodecInfo.GetImageEncoders(),c=>c.MimeType=="image/jpeg");
    var ps=new EncoderParameters(1); ps.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,q);
    bmp.Save(outPath,enc,ps); bmp.Dispose();
    return Wd+"x"+Hd+" lakepx="+water;
  }
}
"@
# lake outlines (slightly enlarged versions of the map polygons) as flat lat,lon arrays
$gal = @(32.92,35.62, 32.90,35.655, 32.87,35.665, 32.84,35.667, 32.81,35.663, 32.78,35.66, 32.75,35.65, 32.72,35.63, 32.70,35.59, 32.695,35.565, 32.715,35.545, 32.745,35.538, 32.775,35.530, 32.80,35.518, 32.83,35.505, 32.852,35.508, 32.87,35.525, 32.885,35.545, 32.895,35.575, 32.905,35.600)
$dead = @(31.79,35.52, 31.78,35.60, 31.60,35.61, 31.40,35.60, 31.25,35.56, 31.15,35.52, 31.02,35.47, 31.03,35.37, 31.25,35.375, 31.45,35.37, 31.60,35.40, 31.72,35.46)
$sets = @(
 @{name='wide';  z=6;  x0=36;x1=38;   y0=25;y1=26;   s=28.0;  n=35.6;   w=27.8;  e=38.4;  step=0.02;   zf=6;  q=80},
 @{name='detail';z=9;  x0=304;x1=307; y0=205;y1=209; s=30.9;  n=33.6;   w=34.2;  e=36.4;  step=0.002; zf=2.2;q=86},
 @{name='jeru';  z=12; x0=2448;x1=2449;y0=1665;y1=1666;s=31.735;n=31.825; w=35.175;e=35.295;step=0.0002;zf=2.4;q=84}
)
foreach($s in $sets){
  $t = New-Object Terr; $t.Load($TileDir,$s.z,$s.x0,$s.x1,$s.y0,$s.y1)
  $r = [Rend]::Make($t,$s.s,$s.n,$s.w,$s.e,$s.step,"$OutDir\terrain_$($s.name).jpg",$s.zf,[double[]]$gal,[double[]]$dead,[long]$s.q)
  "$($s.name): $r  " + (Get-Item "$OutDir\terrain_$($s.name).jpg").Length
}
# Quick elevation probes
$t = New-Object Terr; $t.Load($TileDir,9,304,307,205,209)
foreach($p in @(@('Jerusalem',31.778,35.235),@('Hermon-ish',33.30,35.80),@('Galilee lake',32.82,35.59),@('Dead Sea',31.5,35.5),@('Jericho',31.85,35.44),@('Med',32.3,34.6))){ "{0}: {1:N0} m" -f $p[0], $t.Sample($p[1],$p[2]) }

