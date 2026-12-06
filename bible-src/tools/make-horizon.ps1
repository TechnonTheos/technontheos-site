# Computes the real skyline seen from a point (for the 3D temple): for each of 360 compass directions, the highest
# elevation angle of the terrain out to 25 km, and its distance. Reads the cached AWS Terrarium tiles (SRTM).
# Usage: tools\make-horizon.ps1 -Lat 31.7780 -Lon 35.2354 -Eye 3 -TileDir <tiles> -Out <file.js> -Name HORIZON [-GridN 145 -GridStep 30]
# With -GridN it also writes TERRAIN, a grid of ground heights around the point.
param([double]$Lat, [double]$Lon, [double]$Eye = 3, [string]$TileDir, [string]$Out, [string]$Name = 'HORIZON', [int]$GridN = 0, [double]$GridStep = 30)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Collections.Generic; using System.Drawing; using System.Drawing.Imaging; using System.IO;
public class Terr {
  string dir; Dictionary<string,float[]> cache=new Dictionary<string,float[]>();
  public Terr(string d){ dir=d; }
  float[] Tile(int z,int x,int y){
    string k=z+"_"+x+"_"+y; float[] e;
    if(cache.TryGetValue(k,out e)) return e;
    string f=Path.Combine(dir,k+".png"); e=null;
    if(File.Exists(f)){ using(var bmp=new Bitmap(f)){ var d=bmp.LockBits(new Rectangle(0,0,256,256),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
      byte[] b=new byte[d.Stride*256]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0,b,0,b.Length); int st=d.Stride; bmp.UnlockBits(d);
      e=new float[256*256]; for(int py=0;py<256;py++) for(int px=0;px<256;px++){ int o=py*st+px*4; e[py*256+px]=b[o+2]*256f+b[o+1]+b[o]/256f-32768f; } } }
    cache[k]=e; return e;
  }
  // elevation (m), using the finest cached zoom
  public double H(double lat,double lon){
    foreach(int z in new int[]{13,12,11,10,9,8,6}){
      double n=Math.Pow(2,z), fx=(lon+180)/360*n, r=lat*Math.PI/180, fy=(1-Math.Log(Math.Tan(r)+1/Math.Cos(r))/Math.PI)/2*n;
      int tx=(int)Math.Floor(fx), ty=(int)Math.Floor(fy); var e=Tile(z,tx,ty); if(e==null) continue;
      double px=(fx-tx)*256-0.5, py=(fy-ty)*256-0.5; int ix=Math.Max(0,Math.Min(254,(int)Math.Floor(px))), iy=Math.Max(0,Math.Min(254,(int)Math.Floor(py)));
      double ax=Math.Max(0,Math.Min(1,px-ix)), ay=Math.Max(0,Math.Min(1,py-iy));
      return (e[iy*256+ix]*(1-ax)+e[iy*256+ix+1]*ax)*(1-ay)+(e[(iy+1)*256+ix]*(1-ax)+e[(iy+1)*256+ix+1]*ax)*ay;
    }
    return double.NaN;
  }
}
"@
$t = New-Object Terr($TileDir)
$h0 = $t.H($Lat, $Lon) + $Eye
$ang = @(); $dst = @(); $elv = @()
for($a = 0; $a -lt 360; $a++){
  $az = $a * [Math]::PI / 180; $best = -90.0; $bd = 0.0; $be = 0.0
  for($d = 60.0; $d -le 25000; $d *= 1.035){
    $dlat = $d * [Math]::Cos($az) / 111320; $dlon = $d * [Math]::Sin($az) / (111320 * [Math]::Cos($Lat * [Math]::PI / 180))
    $h = $t.H($Lat + $dlat, $Lon + $dlon); if([double]::IsNaN($h)){ continue }
    $drop = $d * $d / (2 * 6371000) * 0.87          # earth curvature with refraction
    $e = [Math]::Atan2($h - $drop - $h0, $d) * 180 / [Math]::PI
    if($e -gt $best){ $best = $e; $bd = $d; $be = $h }
  }
  $ang += [Math]::Round($best, 3); $dst += [Math]::Round($bd); $elv += [Math]::Round($be)
}
$js = "/* Skyline from $Lat, $Lon (ground $([Math]::Round($h0 - $Eye)) m): for each compass degree from north, clockwise:`n   elevation angle of the highest terrain (degrees), its distance (m) and its height (m). From SRTM via AWS Terrarium tiles. */`n" +
      "const $Name = {ground:$([Math]::Round($h0 - $Eye)), ang:[$($ang -join ',')], dist:[$($dst -join ',')], elev:[$($elv -join ',')]};`n"
# optional: a square grid of ground heights centred on the point (rows north to south, columns west to east),
# in decimetres above the centre's ground, for the 3D terrain around the site
if($GridN -gt 0){
  $g0 = $h0 - $Eye; $half = ($GridN - 1) / 2; $vals = New-Object System.Collections.Generic.List[string]
  for($r = 0; $r -lt $GridN; $r++){ for($c = 0; $c -lt $GridN; $c++){
    $dn = ($half - $r) * $GridStep; $de = ($c - $half) * $GridStep
    $h = $t.H($Lat + $dn / 111320, $Lon + $de / (111320 * [Math]::Cos($Lat * [Math]::PI / 180)))
    if([double]::IsNaN($h)){ $h = $g0 }
    $vals.Add([string][Math]::Round(($h - $g0) * 10)) } }
  $js += "/* Ground heights: $GridN x $GridN points every $GridStep m, rows north to south, decimetres above $([Math]::Round($g0)) m. */`n" +
         "const TERRAIN = {n:$GridN, step:$GridStep, h:[$($vals -join ',')]};`n"
}
[IO.File]::WriteAllText($Out, $js, (New-Object Text.UTF8Encoding $false))
"ground $([Math]::Round($h0 - $Eye)) m; east (90 deg): $($ang[90]) deg at $($dst[90]) m; max $([Math]::Round(($ang | Measure-Object -Maximum).Maximum,2)) deg"
