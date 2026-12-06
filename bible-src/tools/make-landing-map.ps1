# Renders the unlabeled relief map behind the landing page on desktop: a strip from
# Jerusalem south to Mount Sinai (Jebel Musa), with the old road between them drawn on it.
# As the page scrolls, the page pans the map along that road (landing-map.json holds it).
# The road follows the Byzantine pilgrim road (Piacenza pilgrim, c. 570; Nessana papyri):
# Jerusalem, Bethlehem, Hebron, Beersheba, Elusa, Nessana, Kadesh-barnea ('Ain el-Qudeirat),
# across the Tih plateau by Nakhl, down to Wadi esh-Sheikh and Mount Sinai. The line is approximate.
# Usage: tools\make-landing-map.ps1 -TileDir <cached z8 terrain tiles> -OutDir <bible-src>
param([string]$TileDir, [string]$OutDir, [double]$Scale = 3)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Drawing2D; using System.Drawing.Imaging; using System.IO; using System.Text;
public class LandMap {
  const int Z=8, TX0=151, TX1=153, TY0=101, TY1=107;
  static double PX(double lon){ return ((lon+180)/360*(1<<Z)-TX0)*256; }
  static double PY(double lat){ double r=lat*Math.PI/180; return ((1-Math.Log(Math.Tan(r)+1/Math.Cos(r))/Math.PI)/2*(1<<Z)-TY0)*256; }
  public static void Render(string dir, string outDir, double scale){
    int NX=TX1-TX0+1, NY=TY1-TY0+1, W=NX*256, H=NY*256;
    float[] E=new float[W*H];
    for(int tx=0;tx<NX;tx++) for(int ty=0;ty<NY;ty++){
      using(var bmp=new Bitmap(Path.Combine(dir, Z+"_"+(TX0+tx)+"_"+(TY0+ty)+".png"))){
        var d=bmp.LockBits(new Rectangle(0,0,256,256), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] buf=new byte[d.Stride*256]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0, buf, 0, buf.Length); int st=d.Stride; bmp.UnlockBits(d);
        for(int py=0;py<256;py++) for(int px=0;px<256;px++){ int o=py*st+px*4; E[(ty*256+py)*W+tx*256+px]=buf[o+2]*256f+buf[o+1]+buf[o]/256f-32768f; }
      }
    }
    // water = low ground joined to the open sea; the Dead Sea is the ground below its surface (-400 m), so the Jordan valley stays land
    bool[] sea=new bool[W*H]; var q=new System.Collections.Generic.Stack<int>();
    for(int i=0;i<W*H;i++){ int x=i%W, y=i/W; bool edge=x==0||y==0||x==W-1||y==H-1; if(E[i]<=0.5f && edge){ sea[i]=true; q.Push(i); } }
    while(q.Count>0){ int i=q.Pop(), x=i%W, y=i/W;
      foreach(int j in new int[]{ x>0?i-1:-1, x<W-1?i+1:-1, y>0?i-W:-1, y<H-1?i+W:-1 }) if(j>=0 && !sea[j] && E[j]<=0.5f){ sea[j]=true; q.Push(j); } }
    for(int i=0;i<W*H;i++) if(E[i]< -400f) sea[i]=true;
    int ow=(int)(W*scale), oh=(int)(H*scale);
    double mpp=40075016.0*Math.Cos(30.2*Math.PI/180)/((1<<Z)*256)/scale;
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
      double sx=x/scale, sy=y/scale, s=1/scale, e0=h(sx,sy), r,g,bl;
      if(sea[(int)Math.Min(H-1,Math.Round(sy))*W+(int)Math.Min(W-1,Math.Round(sx))]){ r=196; g=212; bl=214; }
      else {
        double dx=(h(sx+s,sy)-h(sx-s,sy))/(2*mpp)*2.2, dy=(h(sx,sy+s)-h(sx,sy-s))/(2*mpp)*2.2;
        double nl=Math.Sqrt(dx*dx+dy*dy+1), sh=(-dx*lx-dy*ly+lz)/nl, t=Math.Min(1,Math.Max(0,e0/2200));
        r=226-70*t; g=208-80*t; bl=168-80*t;
        double k=0.45+0.75*Math.Max(0,sh); r*=k; g*=k; bl*=k;
      }
      int o=y*od.Stride+x*3; ob[o]=(byte)Math.Min(255,bl); ob[o+1]=(byte)Math.Min(255,g); ob[o+2]=(byte)Math.Min(255,r);
    }
    System.Runtime.InteropServices.Marshal.Copy(ob, 0, od.Scan0, ob.Length); outBmp.UnlockBits(od);
    // the old road, as a smooth line through the stations
    double[,] st2={ {31.7780,35.2315},{31.7050,35.2000},{31.5320,35.0950},{31.2450,34.7900},{31.0970,34.6520},{30.8790,34.4280},
                    {30.6430,34.4230},{30.2500,34.0600},{29.9150,33.7450},{29.4500,33.8300},{29.1000,33.9200},{28.7400,33.9000},{28.5390,33.9750} };
    var pts=new PointF[st2.GetLength(0)];
    for(int i=0;i<pts.Length;i++) pts[i]=new PointF((float)(PX(st2[i,1])*scale),(float)(PY(st2[i,0])*scale));
    var gp=new GraphicsPath(); gp.AddCurve(pts, 0.5f); gp.Flatten(new Matrix(), 0.5f);
    // drawn as an ancient track: a band of worn ground and a faint, wavering trodden line, with no paving or centre line
    var fp=gp.PathPoints; var wob=new PointF[fp.Length]; double acc=0;
    for(int i=0;i<fp.Length;i++){
      if(i>0) acc+=Math.Sqrt(Math.Pow(fp[i].X-fp[i-1].X,2)+Math.Pow(fp[i].Y-fp[i-1].Y,2));
      double w=Math.Sin(acc*0.09)*1.6+Math.Sin(acc*0.031+1.7)*2.4;
      int j=Math.Min(fp.Length-1,i+1), k=Math.Max(0,i-1); double nx=fp[k].Y-fp[j].Y, ny=fp[j].X-fp[k].X, nl=Math.Sqrt(nx*nx+ny*ny); if(nl<1e-6){ nx=0; ny=0; nl=1; }
      wob[i]=new PointF((float)(fp[i].X+nx/nl*w),(float)(fp[i].Y+ny/nl*w));
    }
    using(var gr=Graphics.FromImage(outBmp)){
      gr.SmoothingMode=SmoothingMode.AntiAlias;
      using(var p0=new Pen(Color.FromArgb(70,120,90,50), 14f)){ p0.LineJoin=LineJoin.Round; p0.StartCap=LineCap.Round; p0.EndCap=LineCap.Round; gr.DrawLines(p0, wob); }
      using(var p1=new Pen(Color.FromArgb(150,104,74,38), 3.2f)){ p1.LineJoin=LineJoin.Round; p1.DashPattern=new float[]{5f,1.2f,2.5f,1.6f}; gr.DrawLines(p1, wob); }
    }    var enc=Array.Find(ImageCodecInfo.GetImageEncoders(), c=>c.MimeType=="image/jpeg");
    var ep=new EncoderParameters(1); ep.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 60L);
    outBmp.Save(Path.Combine(outDir,"landing-map.jpg"), enc, ep);
    // the same road for the page to pan along (image pixels, thinned to every ~8 px)
    var sb=new StringBuilder("{\"w\":"+ow+",\"h\":"+oh+",\"road\":["); PointF last=new PointF(-99,-99); bool first=true; var pp=gp.PathPoints;
    for(int i=0;i<pp.Length;i++){ var p=pp[i]; if(i<pp.Length-1 && Math.Abs(p.X-last.X)+Math.Abs(p.Y-last.Y)<8) continue;
      sb.Append((first?"":",")+"["+Math.Round(p.X)+","+Math.Round(p.Y)+"]"); first=false; last=p; }
    sb.Append("]}"); File.WriteAllText(Path.Combine(outDir,"landing-map.json"), sb.ToString());
    Console.WriteLine(ow+"x"+oh+", road from Jerusalem "+pts[0]+" to Sinai "+pts[pts.Length-1]);
  }
}
"@
[LandMap]::Render($TileDir, $OutDir, $Scale)
