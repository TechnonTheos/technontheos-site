# Downloads AWS Open Data Terrain Tiles (SRTM) for the planned patches and encodes them as compact
# elevation data (MED-predicted residuals, LEB128, raw deflate, base64) -> terrain-dem.js
param([string]$Patches, [string]$TileDir, [string]$Out)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.IO; using System.IO.Compression;
public class Dem {
  int Z, X0, Y0, W, H; float[] E;
  public Dem(string dir, int z, int x0, int x1, int y0, int y1){
    Z=z; X0=x0; Y0=y0; int nx=x1-x0+1, ny=y1-y0+1; W=nx*256; H=ny*256; E=new float[W*H];
    for(int tx=0;tx<nx;tx++) for(int ty=0;ty<ny;ty++){
      using(var bmp=new Bitmap(Path.Combine(dir, z+"_"+(x0+tx)+"_"+(y0+ty)+".png"))){
        var d=bmp.LockBits(new Rectangle(0,0,256,256), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] b=new byte[d.Stride*256]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0,b,0,b.Length); int st=d.Stride; bmp.UnlockBits(d);
        for(int py=0;py<256;py++) for(int px=0;px<256;px++){ int o=py*st+px*4; E[(ty*256+py)*W+tx*256+px]=b[o+2]*256f+b[o+1]+b[o]/256f-32768f; }
      }
    }
  }
  float Sample(double lat,double lon){
    double n=Math.Pow(2,Z), fx=(lon+180)/360*n, r=lat*Math.PI/180, fy=(1-Math.Log(Math.Tan(r)+1/Math.Cos(r))/Math.PI)/2*n;
    double px=(fx-X0)*256-0.5, py=(fy-Y0)*256-0.5; int ix=(int)Math.Floor(px), iy=(int)Math.Floor(py); double ax=px-ix, ay=py-iy;
    if(ix<0){ix=0;ax=0;} if(iy<0){iy=0;ay=0;} if(ix>W-2){ix=W-2;ax=1;} if(iy>H-2){iy=H-2;ay=1;}
    float a=E[iy*W+ix], b=E[iy*W+ix+1], c=E[(iy+1)*W+ix], d=E[(iy+1)*W+ix+1];
    return (float)((a*(1-ax)+b*ax)*(1-ay)+(c*(1-ax)+d*ax)*ay);
  }
  public string Encode(double s,double n,double w,double e,double dlat,double dlon, out int GW, out int GH){
    GW=(int)Math.Round((e-w)/dlon); GH=(int)Math.Round((n-s)/dlat);
    int[] h=new int[GW*GH];
    for(int y=0;y<GH;y++){ double lat=n-(y+0.5)*dlat; for(int x=0;x<GW;x++) h[y*GW+x]=(int)Math.Round(Sample(lat,w+(x+0.5)*dlon)); }
    var ms=new MemoryStream();
    for(int y=0;y<GH;y++) for(int x=0;x<GW;x++){
      int i=y*GW+x, pred;
      if(x==0&&y==0) pred=0; else if(y==0) pred=h[i-1]; else if(x==0) pred=h[i-GW];
      else { int a=h[i-1], b=h[i-GW], c=h[i-GW-1]; int mx=Math.Max(a,b), mn=Math.Min(a,b); pred = c>=mx ? mn : c<=mn ? mx : a+b-c; }
      int r=h[i]-pred; uint z=(uint)(r>=0 ? 2*r : -2*r-1);
      while(z>=128){ ms.WriteByte((byte)((z&127)|128)); z>>=7; } ms.WriteByte((byte)z);
    }
    var raw=ms.ToArray(); var o=new MemoryStream();
    using(var ds=new DeflateStream(o, CompressionLevel.Optimal, true)) ds.Write(raw,0,raw.Length);
    return Convert.ToBase64String(o.ToArray());
  }
}
"@
$plist = Get-Content $Patches -Raw | ConvertFrom-Json
$wc = New-Object Net.WebClient; $dl=0
foreach($p in $plist){ for($x=$p.t[0];$x -le $p.t[1];$x++){ for($y=$p.t[2];$y -le $p.t[3];$y++){
  $f="$TileDir\$($p.z)_$($x)_$($y).png"
  if(-not (Test-Path $f)){ $wc.DownloadFile("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$($p.z)/$x/$y.png",$f); $dl++ }
}}}
"downloaded $dl new tiles; tile folder now " + [math]::Round(((Get-ChildItem $TileDir | Measure-Object Length -Sum).Sum/1MB),1) + " MB"
$sb = New-Object Text.StringBuilder
[void]$sb.Append("/* Elevation data (SRTM via AWS Open Data Terrain Tiles, public domain), metres.`n   [name, south, north, west, east, cols, rows, base64(raw-deflate(LEB128 zigzag MED residuals))] - coarse to fine */`nconst DEM = [`n")
$total=0
foreach($p in $plist){
  $d = New-Object Dem($TileDir,[int]$p.z,[int]$p.t[0],[int]$p.t[1],[int]$p.t[2],[int]$p.t[3])
  $gw=0; $gh=0
  $b64 = $d.Encode([double]$p.s,[double]$p.n,[double]$p.w,[double]$p.e,[double]$p.dlat,[double]$p.dlon,[ref]$gw,[ref]$gh)
  $total += $b64.Length
  [void]$sb.Append(" [""$($p.name)"",$($p.s),$($p.n),$($p.w),$($p.e),$gw,$gh,""$b64"",""$($p.shape)""],`n")
  "{0,-14} z{1} {2}x{3}  {4:N0} KB" -f $p.name,$p.z,$gw,$gh,($b64.Length/1KB)
}
[void]$sb.Append("];`n")
[IO.File]::WriteAllText($Out,$sb.ToString(),(New-Object Text.UTF8Encoding $false))
"TOTAL base64: {0:N0} KB" -f ($total/1KB)
