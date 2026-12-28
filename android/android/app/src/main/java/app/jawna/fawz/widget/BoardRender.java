package app.jawna.fawz.widget;

import android.content.Context;
import android.graphics.*;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import app.jawna.fawz.R;
import org.json.JSONObject;

 
final class BoardRender {
    static final int GOLD=0xffd3b574, WHITE=0xfff5f3ed, GREEN=0xffb1f399;
    private BoardRender() {}
    static void text(Canvas c, Paint p, String s, float x, float y, float size, int color, float max) {
        p.setColor(color); p.setStyle(Paint.Style.FILL); p.setTextSize(size);
        p.setTypeface(Typeface.create("sans-serif",Typeface.BOLD)); p.setTextAlign(Paint.Align.CENTER);
        float width=p.measureText(s); if(width>max) p.setTextSize(size*max/width);
        c.drawText(s,x,y,p);
    }
    static void timer(RemoteViews v,int id,long target,long now,boolean on,float size) {
        v.setViewVisibility(id,on?View.VISIBLE:View.INVISIBLE);
        v.setChronometer(id,SystemClock.elapsedRealtime()+Math.max(0,target-now),null,on && target>now);
        v.setChronometerCountDown(id,true); v.setTextColor(id,GREEN);
        v.setTextViewTextSize(id,android.util.TypedValue.COMPLEX_UNIT_SP,size);
    }
    static RemoteViews build(Context c,Look l,Bundle o,JSONObject cfg,long now) {
        int[] dp=Render.sizeDp(o,320,240);
         
        float scale=Math.min(2f,(float)Math.sqrt(600000d/(dp[0]*(double)dp[1])));
        int width=Math.max(1,Math.round(dp[0]*scale)),height=Math.max(1,Math.round(dp[1]*scale));
        Bitmap b=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);
        Canvas cv=new Canvas(b); cv.scale(width/1000f,height/750f);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        BitmapFactory.Options bo=new BitmapFactory.Options();bo.inSampleSize=2;
        Bitmap art=BitmapFactory.decodeResource(c.getResources(),dp[1]>dp[0]*0.85f?R.drawable.fawz_board_sq:R.drawable.fawz_board_wide,bo);
        cv.drawColor(0xff151b28);
        if(art!=null){cv.drawBitmap(art,null,new RectF(0,0,1000,750),p);art.recycle();}
        boolean compact=dp[1]<190, ar=l.arabic;
        RemoteViews v=new RemoteViews(c.getPackageName(),l.arabicDigits?R.layout.w_board_ar_ltr:R.layout.w_board_latin_ltr);
        Prayer.Moment m=Prayer.moment(l.settings,now);
        text(cv,p,Prayer.weekday(l,now),730,114,56,GOLD,380);
        if(Render.show("city")) {
            p.setColor(0xff303745);cv.drawRoundRect(new RectF(90,64,360,115),26,26,p);
            text(cv,p,l.settings.placeName,215,100,28,WHITE,205);
            p.setColor(GOLD);cv.drawCircle(327,83,9,p);Path pin=new Path();pin.moveTo(319,87);pin.lineTo(327,103);pin.lineTo(335,87);pin.close();cv.drawPath(pin,p);p.setColor(0xff303745);cv.drawCircle(327,82,3,p);
        }
         
        if(Render.show("hijri")) text(cv,p,Prayer.hijriLine(l,now)+" | "+Prayer.gregorian(l,now),650,171,25,WHITE,560);
        boolean iq=false;long adhan=0,iqAt=-1;int selected=-1;
        if(m!=null) {
            selected=m.iqIndex>=0?m.iqIndex:m.nextIndex;
            adhan=m.iqIndex>=0?m.iqAdhan:m.adhanAt; iqAt=m.iqIndex>=0?m.iqAt:m.nextIqAt;
             
            if(selected==1) { selected=2;adhan=(long)m.today[2];iqAt=Prayer.iqamaAt(l.settings,2,adhan); }
            iq=iqAt>now && Render.show("iqama");
            text(cv,p,Prayer.pname(selected,adhan,ar),500,285,70,WHITE,380);
            if(!compact) {
                text(cv,p,(T.tr(ar, "الشروق ", "Sunrise "))+Prayer.time(c,l,(long)m.today[1]),225,244,24,GOLD,275);
                text(cv,p,(T.tr(ar, "السابق ", "Previous "))+Prayer.time(c,l,m.prevAt),780,244,24,GOLD,265);
            }
            float ax=iq?740:500;
             
            p.setColor(GOLD);cv.drawArc(new RectF(ax+145,380,ax+167,404),180,180,true,p);cv.drawRect(ax+145,391,ax+167,405,p);cv.drawCircle(ax+156,409,3,p);
            if(iq){p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(2);cv.drawCircle(408,396,12,p);cv.drawLine(408,396,408,388,p);cv.drawLine(408,396,414,400,p);p.setStyle(Paint.Style.FILL);}
            text(cv,p,(T.tr(ar, "الأذان: ", "Adhan: "))+Prayer.time(c,l,adhan),ax,355,38,GOLD,400);
            text(cv,p,T.tr(ar, "متبقي على الأذان", "Adhan in"),ax,414,29,GOLD,390);
            if(iq) {
                text(cv,p,(T.tr(ar, "الإقامة: ", "Iqama: "))+Prayer.time(c,l,iqAt),260,355,38,GOLD,400);
                text(cv,p,T.tr(ar, "متبقي على الإقامة", "Iqama in"),260,414,29,GOLD,390);
                p.setColor(GOLD);p.setStrokeWidth(1.5f);cv.drawLine(500,325,500,500,p);
                p.setStyle(Paint.Style.STROKE);cv.drawOval(new RectF(490,390,510,430),p);p.setStyle(Paint.Style.FILL);
            }
            int[] indices={0,2,3,4,5}; float[] ys={566,540,530,540,566};
            Path path=new Path();
            for(int k=0;k<5;k++){float x=ar?840-k*170:160+k*170;if(k==0)path.moveTo(x,ys[k]);else path.lineTo(x,ys[k]);}
            p.setColor(0xff7f806f);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(3);p.setPathEffect(new DashPathEffect(new float[]{7,10},0));cv.drawPath(path,p);p.setPathEffect(null);p.setStyle(Paint.Style.FILL);
            for(int k=0;k<5;k++) {
                int i=indices[k];float x=ar?840-k*170:160+k*170;
                boolean next=i==selected && adhan==(long)m.today[i];boolean passed=m.today[i]<=now;
                if(next){p.setColor(0x445ff786);cv.drawCircle(x,ys[k],23,p);p.setColor(0x665ff786);cv.drawCircle(x,ys[k],17,p);}
                p.setColor(next?GREEN:passed?0xff77766e:GOLD);cv.drawCircle(x,ys[k],9,p);
                int ink=passed?0xff87888c:GOLD;
                text(cv,p,k>=3?"☾":"☀",x,ys[k]+42,27,ink,100);
                text(cv,p,Prayer.name(i,ar),x,ys[k]+85,32,ink,150);
                text(cv,p,Prayer.shortTime(c,l,(long)m.today[i]),x,ys[k]+125,34,passed?0xff87888c:WHITE,150);
            }
        } else text(cv,p,T.tr(ar, "لا تتوفر مواقيت لهذا المكان", "No prayer times for this location"),500,340,36,WHITE,800);
        v.setImageViewBitmap(R.id.w_board_bg,b);
        v.setContentDescription(R.id.w_board_bg,Prayer.weekday(l,now)+", "+Prayer.hijriLine(l,now)+(m==null?"":", "+Prayer.pname(selected,adhan,ar)+", "+Prayer.time(c,l,adhan)));
        v.setViewVisibility(R.id.w_board_iq_col,iq?View.VISIBLE:View.GONE);
        float ts=Math.max(12,Math.min(26,dp[0]/(iq?14f:10f)));
        timer(v,R.id.w_board_adhan,adhan,now,m!=null&&Render.show("countdown"),ts);
        timer(v,R.id.w_board_iq,iqAt,now,iq&&Render.show("countdown"),ts);
        String pattern=Prayer.uses24h(c,l.settings)?"HH:mm":"h:mm a";
        v.setCharSequence(R.id.w_board_clock,"setFormat12Hour",pattern);v.setCharSequence(R.id.w_board_clock,"setFormat24Hour",pattern);
        v.setTextColor(R.id.w_board_clock,GOLD);
        v.setTextViewTextSize(R.id.w_board_clock,android.util.TypedValue.COMPLEX_UNIT_SP,Math.min(28,dp[0]/12f));
        v.setOnClickPendingIntent(android.R.id.background,Render.open(c,"/islam/prayer/"));
        return v;
    }
}
