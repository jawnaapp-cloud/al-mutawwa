package app.jawna.fawz.widget;

import android.content.Context;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.util.TypedValue;
import android.widget.RemoteViews;

 
final class WidgetText {
    private WidgetText() {}
    static StaticLayout measure(String s,TextPaint p,int width,boolean ar) {
        return StaticLayout.Builder.obtain(s,0,s.length(),p,width).setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setTextDirection(ar?TextDirectionHeuristics.RTL:TextDirectionHeuristics.LTR).setIncludePad(false)
                .setLineSpacing(0,1.15f).build();
    }
     
    static boolean fit(Context c,RemoteViews v,int body,int root,String full,float targetSp,int widthDp,int heightDp,int maxLines,boolean ar) {
        float d=c.getResources().getDisplayMetrics().density,sd=c.getResources().getDisplayMetrics().scaledDensity;
        int width=Math.max(24,Math.round(widthDp*d)),height=Math.max(14,Math.round(heightDp*d));
        TextPaint p=new TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);p.setTypeface(android.graphics.Typeface.create("sans-serif-medium",android.graphics.Typeface.NORMAL));
        float sp=Math.max(14,targetSp);StaticLayout layout;
        while(true) {
            p.setTextSize(sp*sd);layout=measure(full,p,width,ar);
            if((layout.getHeight()<=height&&layout.getLineCount()<=maxLines)||sp<=14) break;
            sp=Math.max(14,sp-0.5f);
        }
        v.setTextViewTextSize(body,TypedValue.COMPLEX_UNIT_SP,sp);
        int lines=Math.max(1,Math.min(maxLines,(int)(height/(p.getFontSpacing()*1.15f))));
        v.setInt(body,"setMaxLines",lines);
        boolean clipped=layout.getHeight()>height||layout.getLineCount()>lines||full.trim().endsWith("…");
        String shown=full;
        if(clipped) {
            int end=layout.getLineEnd(Math.min(lines,layout.getLineCount())-1);
            end=Math.max(0,end-2);
            if(end>0&&Character.isHighSurrogate(full.charAt(end-1))) end--;
            shown=full.substring(0,end).trim()+"…";
            while(shown.length()>1) {
                StaticLayout cut=measure(shown,p,width,ar);
                if(cut.getHeight()<=height&&cut.getLineCount()<=lines) break;
                int n=shown.offsetByCodePoints(0,shown.codePointCount(0,shown.length())-2);
                shown=shown.substring(0,n).trim()+"…";
            }
        }
        v.setTextViewText(body,shown);v.setContentDescription(body,full);
        v.setContentDescription(root,full+(clipped?(T.tr(ar, ". افتح النص الكامل", ". Open full text")):""));
        return clipped;
    }
}
