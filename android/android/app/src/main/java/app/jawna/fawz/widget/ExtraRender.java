package app.jawna.fawz.widget;

import android.content.Context;
import android.icu.util.IslamicCalendar;
import android.icu.util.ULocale;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import app.jawna.fawz.R;
import java.util.Calendar;
import java.util.HashSet;
import org.json.JSONArray;
import org.json.JSONObject;

 
final class ExtraRender {
    private ExtraRender() {}
    static final String[] KINDS = {"prayercalendar", "monthcalendar", "routine", "wudu", "personal", "names", "ramadan", "fast", "readinggoal", "hifz", "clock"};
    static boolean supports(String kind) { for (String k : KINDS) if (k.equals(kind)) return true; return false; }
    static int id(Context c, String name) { return c.getResources().getIdentifier(name, "id", c.getPackageName()); }
    static void text(Context c, RemoteViews v, String name, String value, int color) {
        int id = id(c,name); v.setTextViewText(id,value); v.setTextColor(id,color);
    }
    static String tr(Look l,String ar,String en) { return T.t(l, ar, en); }  
    static String manual(Look l) { return tr(l,"سجل يدوي","Self-reported"); }
    static JSONObject local(Context c,String kind) { return LocalData.object(WData.json(c,WData.K_LOCAL),kind); }
    static RemoteViews base(Context c,Look l,String kind,Bundle options,String title,String path,int w,int h) {
        int layout = c.getResources().getIdentifier("w_"+kind+(l.rtl?"_rtl":"_ltr"),"layout",c.getPackageName());
        RemoteViews v = new RemoteViews(c.getPackageName(),layout);
        WSizes.apply(v,layout,Render.K);
        Render.background(c,v,l,Render.sizeDp(options,w,h),!"monthcalendar".equals(kind));
        text(c,v,"w_x_title",title,l.accent);
        v.setOnClickPendingIntent(R.id.w_root,Render.open(c,path));
        return v;
    }
    static String edit(String kind) { return "/islam/widgets/?kind="+kind; }
    static String full(String kind) { return edit(kind)+"&full=1"; }
    static boolean dhikrIdentity(Context c,int ci,int zi) {
        if(ci<0||ci>9999||zi<0||zi>9999) return false;
        JSONObject all=Content.get(c).optJSONObject("adhkar");
        for(String set:new String[]{"m","e","sleep","prayer"}) {
            JSONArray items=all==null?null:all.optJSONArray(set);
            for(int i=0;items!=null&&i<items.length();i++) {
                JSONObject item=items.optJSONObject(i);
                if(item!=null&&item.optInt("ci",-1)==ci&&item.optInt("zi",-1)==zi) return true;
            }
        }
        return false;
    }
    static String fullDhikr(Context c,String kind,JSONObject item) {
        int ci=item==null?-1:item.optInt("ci",-1),zi=item==null?-1:item.optInt("zi",-1);
        return full(kind)+(dhikrIdentity(c,ci,zi)?"&ci="+ci+"&zi="+zi:"");
    }

    static RemoteViews build(Context c,Look l,String kind,Bundle o,JSONObject cfg,long now) {
        switch(kind) {
            case "prayercalendar": return prayercalendar(c,l,o,now);
            case "monthcalendar": return monthcalendar(c,l,o,now);
            case "routine": return routine(c,l,o,now);
            case "wudu": return wudu(c,l,o,now);
            case "personal": return personal(c,l,o);
            case "names": return names(c,l,o);
            case "ramadan": return ramadan(c,l,o,now);
            case "fast": return fast(c,l,o,now);
            case "readinggoal": return readinggoal(c,l,o,now);
            case "hifz": return hifz(c,l,o,now);
            case "clock": return clock(c,l,o,cfg,now);
            default: throw new IllegalArgumentException("Unsupported extra widget");
        }
    }

    static RemoteViews prayercalendar(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"prayercalendar",o,tr(l,"الصلاة والتقويم","Prayer and calendar"),"/islam/prayer/",320,300);
        text(c,v,"w_x_date",Prayer.hijriLine(l,now),l.primary);
        text(c,v,"w_x_alt",Prayer.weekday(l,now)+" · "+Prayer.gregorian(l,now),l.secondary);
        double[] times=Prayer.dayOf(l.settings,now,0);
        Prayer.Moment m=Prayer.moment(l.settings,now);
        for(int i=0;i<6;i++) {
            int ink=m!=null && m.nextIndex==i && m.adhanAt==(long)m.today[i]?l.accent:l.primary;
            text(c,v,"w_r"+i+"_name",Prayer.name(i,l.arabic),ink);
            text(c,v,"w_r"+i+"_time",times==null?"—":Prayer.shortTime(c,l,(long)times[i]),ink);
            if(i==1 && cfgFive()) v.setViewVisibility(id(c,"w_r1"),View.GONE);
        }
        text(c,v,"w_x_footer",times==null?tr(l,"المواقيت غير متاحة لهذا المكان","Times unavailable for this place"):(Render.show("city")?l.settings.placeName:""),l.secondary);
        if(!Render.show("hijri")) v.setViewVisibility(R.id.w_x_date,View.GONE);
        return v;
    }
    static boolean cfgFive() { return Render.CFG.optInt("x_list",6)==5; }

    static RemoteViews monthcalendar(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"monthcalendar",o,tr(l,"تقويم الشهر","Month calendar"),"/islam/calendar/",320,300);
        boolean hijri=!"gregorian".equals(local(c,"monthcalendar").optString("system","hijri"));
        int today,first,count; String heading;
        if(hijri) {
            IslamicCalendar h=new IslamicCalendar(WData.icuTz(),ULocale.ENGLISH);
            h.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA); h.setTimeInMillis(Prayer.hijriDate(now,l.settings.hijriAdjust));
            today=h.get(IslamicCalendar.DAY_OF_MONTH); count=h.getActualMaximum(IslamicCalendar.DAY_OF_MONTH);
            String[] date=Prayer.hijri(l,now); heading=date[1]+" "+date[2];
            h.set(IslamicCalendar.DAY_OF_MONTH,1); first=Math.floorMod(h.get(IslamicCalendar.DAY_OF_WEEK) - 1 - l.settings.hijriAdjust, 7) + 1-1;
        } else {
            Calendar k=Calendar.getInstance(); k.setTimeInMillis(now); today=k.get(Calendar.DAY_OF_MONTH);
            count=k.getActualMaximum(Calendar.DAY_OF_MONTH); k.set(Calendar.DAY_OF_MONTH,1); first=k.get(Calendar.DAY_OF_WEEK)-1;
            heading=Prayer.fmt("MMMM y",Prayer.locale(l),now);
        }
        text(c,v,"w_x_date",heading,l.primary);
        String[] headers=l.arabic?new String[]{"ح","ن","ث","ر","خ","ج","س"}:new String[]{"S","M","T","W","T","F","S"};
        for(int i=0;i<7;i++) text(c,v,"w_mh"+i,headers[i],l.secondary);
        for(int i=0;i<42;i++) {
            int d=i-first+1; boolean valid=d>=1&&d<=count,on=valid&&d==today;
            text(c,v,"w_mc"+i,valid?(on?"["+Prayer.num(d,l)+"]":Prayer.num(d,l)):"",on?l.accent:l.primary);
        }
        text(c,v,"w_x_footer",tr(l,"اليوم بين قوسين · ","Today in brackets · ")+(hijri?tr(l,"أم القرى","Umm al-Qura"):tr(l,"ميلادي","Gregorian")),l.secondary);
        return v;
    }

    static RemoteViews routine(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"routine",o,tr(l,"سجلي اليومي","My daily record"),edit("routine"),320,300);
        JSONObject s=local(c,"routine"),checks=LocalData.object(s,"checks"); String day=s.optString("day","");
        boolean dated=LocalData.day(day),today=WData.dayKey(now).equals(day);
        text(c,v,"w_x_date",WData.dayKey(now),l.secondary);
        String[] la={"الفجر","الظهر","العصر","المغرب","العشاء","القرآن","الذكر"},le={"Fajr","Dhuhr","Asr","Maghrib","Isha","Quran","Dhikr"},labels=new String[7]; for(int i=0;i<7;i++) labels[i]=tr(l,la[i],le[i]);  
        for(int i=0;i<7;i++) {
            boolean on=today&&checks.optBoolean(LocalData.CHECKS[i],false);
            text(c,v,"w_check"+i,on?"✓":"○",on?l.accent:l.secondary);
            text(c,v,"w_check_label"+i,labels[i],l.primary);
        }
        text(c,v,"w_x_footer",manual(l)+" · "+(today?tr(l,"اليوم","Today"):tr(l,"لا توجد سجلات لليوم","No records for today")),l.secondary);
        return v;
    }

    static RemoteViews wudu(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"wudu",o,tr(l,"سجل الوضوء","Wudu record"),edit("wudu"),160,200);
        JSONObject s=local(c,"wudu"); String state=s.optString("state","unknown"); long at=s.optLong("at",0);
        boolean dated=at>0;
        String value=!dated||"unknown".equals(state)?tr(l,"غير مسجل","Not recorded"):"yes".equals(state)?tr(l,"سجلت: نعم","Recorded: yes"):tr(l,"سجلت: لا","Recorded: no");
        text(c,v,"w_x_value",value,l.primary);
        int[] dp=Render.sizeDp(o,160,200);
        WidgetText.fit(c,v,R.id.w_x_value,R.id.w_root,value,28*Render.K,dp[0]-28,68,2,l.arabic);
        text(c,v,"w_x_body",dated?Prayer.fmt("yyyy-MM-dd",Prayer.locale(l),at)+" · "+Prayer.time(c,l,at):tr(l,"افتح التطبيق لتسجيل الحالة","Open the app to record a state"),l.secondary);
        text(c,v,"w_x_footer",manual(l)+(dated&&!WData.dayKey(now).equals(WData.dayKey(at))?tr(l," · ليس اليوم"," · Not today"):""),l.secondary);
        return v;
    }

    static RemoteViews personal(Context c,Look l,Bundle o) {
        JSONObject s=local(c,"personal");String type=s.optString("type","verse");
        boolean verse="verse".equals(type),free="text".equals(type);
        JSONObject item=verse?ExtraContent.verse(c,s.optString("verse")):ExtraContent.dua(c,s.optString("dua"));
        String path=full("personal"),ref="",body=tr(l,"اختر آية أو دعاء من التطبيق","Choose a verse or dua in the app");
        String title=free?tr(l,"تذكيري الشخصي","Personal reminder"):tr(l,"اختياري","My selection");
        if(free) {body=LocalData.display(c,"personal",s.optString("text",""));ref=s.optString("title","");if(body.isEmpty())body=tr(l,"اكتب تذكيرك في التطبيق","Write your reminder in the app");}
        else if(item!=null) {
            body=item.optString("text");
            if(verse) {ref=item.optString("reference");path="/islam/quran/#"+ref;}
            else {body=LocalData.display(c,"personal",body);ref=item.optString("title");path=full("personal");}
        }
        RemoteViews v=base(c,l,"personal",o,title,path,320,240);
        text(c,v,"w_x_body",body,l.primary);text(c,v,"w_x_alt",ref,l.secondary);
        int[] dp=Render.sizeDp(o,320,240);
        boolean cut=WidgetText.fit(c,v,R.id.w_x_body,R.id.w_root,body,20*Render.K,dp[0]-32,dp[1]-104,12,l.arabic);
        text(c,v,"w_x_footer",cut?tr(l,"افتح النص الكامل","Open full text"):free?tr(l,"نص شخصي","Personal text"):"",l.accent);
        return v;
    }

    static RemoteViews names(Context c,Look l,Bundle o) {
        RemoteViews v=base(c,l,"names",o,tr(l,"أسماء الله الحسنى","Names of Allah"),full("names"),160,200);
        int index=local(c,"names").optInt("index",0); JSONObject n=ExtraContent.name(c,index);
        text(c,v,"w_x_value",n==null?"—":n.optString("name"),l.primary);
        String meaning=n==null?tr(l,"افتح التطبيق لاختيار اسم","Open the app to choose a name"):n.optString("meaning");
        text(c,v,"w_x_body",meaning,l.secondary);
        int[] dp=Render.sizeDp(o,160,200);
        boolean cut=WidgetText.fit(c,v,R.id.w_x_body,R.id.w_root,meaning,14*Render.K,dp[0]-28,dp[1]-114,4,l.arabic);
        boolean nameCut=WidgetText.fit(c,v,R.id.w_x_value,R.id.w_root,n==null?"—":n.optString("name"),30*Render.K,dp[0]-28,66,2,l.arabic);
        cut = cut || nameCut;
        text(c,v,"w_x_footer",cut?tr(l,"افتح النص الكامل","Open full text"):n==null?"":Prayer.num(index+1,l)+" / "+Prayer.num(99,l),l.accent);
        return v;
    }

    static RemoteViews ramadan(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"ramadan",o,tr(l,"رمضان","Ramadan"),"/islam/calendar/",160,160);
        Occasions.Info info=Occasions.next("ramadan",now,l.arabic,l.settings.hijriAdjust);
        if(info==null) {
            text(c,v,"w_x_value","—",l.primary); text(c,v,"w_x_body",tr(l,"التاريخ غير متاح","Date unavailable"),l.secondary);
        } else {
            text(c,v,"w_x_value",Prayer.num(info.ramadanDay>0?info.ramadanDay:info.days,l),l.primary);
            int[] dp=Render.sizeDp(o,160,160);
            WidgetText.fit(c,v,R.id.w_x_value,R.id.w_root,Prayer.num(info.ramadanDay>0?info.ramadanDay:info.days,l),32*Render.K,dp[0]-28,46,1,l.arabic);
            text(c,v,"w_x_body",info.ramadanDay>0?tr(l,"اليوم من رمضان","Day of Ramadan"):tr(l,"يوم حتى رمضان","Days until Ramadan"),l.secondary);
        }
        text(c,v,"w_x_footer",tr(l,"أم القرى · قد يختلف بالرؤية","Umm al-Qura · moon sighting may differ"),l.accent); return v;
    }

    static RemoteViews fast(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"fast",o,tr(l,"الفجر والمغرب","Fajr and Maghrib"),"/islam/prayer/",320,160);
        double[] times=Prayer.dayOf(l.settings,now,0); long target=-1; boolean maghrib=false;
        text(c,v,"w_x_leftlabel",Prayer.name(0,l.arabic),l.secondary); text(c,v,"w_x_rightlabel",Prayer.name(4,l.arabic),l.secondary);
        text(c,v,"w_x_left",times==null?"—":Prayer.shortTime(c,l,(long)times[0]),l.primary);
        text(c,v,"w_x_right",times==null?"—":Prayer.shortTime(c,l,(long)times[4]),l.primary);
        int[] dp=Render.sizeDp(o,320,160);
        WidgetText.fit(c,v,R.id.w_x_left,R.id.w_root,times==null?"—":Prayer.shortTime(c,l,(long)times[0]),25*Render.K,(dp[0]-28)/2,42,1,l.arabic);
        WidgetText.fit(c,v,R.id.w_x_right,R.id.w_root,times==null?"—":Prayer.shortTime(c,l,(long)times[4]),25*Render.K,(dp[0]-28)/2,42,1,l.arabic);
        if(times!=null) {
            if(now<(long)times[0]) target=(long)times[0];
            else if(now<(long)times[4]) { target=(long)times[4];maghrib=true; }
            else {double[] next=Prayer.dayOf(l.settings,now,1);if(next!=null) target=(long)next[0];}
        }
        text(c,v,"w_x_body",target<0?tr(l,"المواقيت غير متاحة","Times unavailable"):maghrib?tr(l,"المغرب بعد","Maghrib in"):tr(l,"الفجر بعد","Fajr in"),l.accent);
        if(target>now&&Render.show("countdown")) {
            v.setChronometer(R.id.w_x_count,android.os.SystemClock.elapsedRealtime()+target-now,null,true);
            v.setChronometerCountDown(R.id.w_x_count,true);v.setTextColor(R.id.w_x_count,l.accent);
        } else v.setViewVisibility(R.id.w_x_count,View.GONE);
        text(c,v,"w_x_footer",tr(l,"حدود وقت فقط · ","Time boundaries only · ")+WData.dayKey(now),l.secondary); return v;
    }

    static RemoteViews readinggoal(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"readinggoal",o,tr(l,"هدف القراءة","Reading goal"),edit("readinggoal"),160,200);
        JSONObject s=local(c,"readinggoal"); String day=s.optString("day",""); boolean has=LocalData.day(day);
        boolean today=WData.dayKey(now).equals(day);
        int target=s.optInt("target",2),done=today?s.optInt("done",0):0;
        float density=c.getResources().getDisplayMetrics().density;
        v.setImageViewBitmap(R.id.w_x_ring,l.ring(Math.round(58*density),has?Math.min(1.0,(double)done/Math.max(1,target)):0,Math.max(2,4*density)));
        text(c,v,"w_x_value",Prayer.num(done,l)+" / "+Prayer.num(target,l),l.primary);
        int[] dp=Render.sizeDp(o,160,200);
        WidgetText.fit(c,v,R.id.w_x_value,R.id.w_root,Prayer.num(done,l)+" / "+Prayer.num(target,l),24*Render.K,dp[0]-24,34,1,l.arabic);
        text(c,v,"w_x_body",tr(l,"صفحات · ","pages · ")+WData.dayKey(now),l.secondary);
        text(c,v,"w_x_footer",manual(l)+(has&&!day.equals(WData.dayKey(now))?tr(l," · اليوم يبدأ من صفر"," · Today starts at zero"):""),l.accent);return v;
    }

    static RemoteViews hifz(Context c,Look l,Bundle o,long now) {
        RemoteViews v=base(c,l,"hifz",o,tr(l,"الحفظ","Memorization"),"/islam/hifz/",320,160);
        JSONObject p=WData.json(c,WData.K_PROGRESS); JSONArray a=p.optJSONArray("hifzDays");HashSet<Long> days=new HashSet<>();
        for(int i=0;a!=null&&i<a.length();i++) if(a.opt(i) instanceof Number) {
            double day=((Number)a.opt(i)).doubleValue();
            if(day>0&&day<=1000000&&day==Math.floor(day)) days.add((long)day);
        }
        text(c,v,"w_x_left",Prayer.num(Math.max(0,Math.min(6236,p.optInt("hifzAyahs",0))),l),l.primary);
        text(c,v,"w_x_leftlabel",tr(l,"آية مسجلة","Recorded verses"),l.secondary);
        text(c,v,"w_x_right",Prayer.num(days.size(),l),l.primary);
        text(c,v,"w_x_rightlabel",tr(l,"يوم مسجل","Recorded days"),l.secondary);
        text(c,v,"w_x_body",tr(l,"من سجل الحفظ في التطبيق","From the app’s memorization record"),l.secondary);
        text(c,v,"w_x_footer",WData.dayKey(now),l.accent); return v;
    }

    static RemoteViews clock(Context c,Look l,Bundle o,JSONObject cfg,long now) {
        Object[] d=Content.dhikr(c,Content.setKey(cfg.optString("adhkar","auto"),now),now,0);
        JSONObject item=d==null?null:(JSONObject)d[0];
        RemoteViews v=base(c,l,"clock",o,tr(l,"الساعة والذكر","Clock and dhikr"),fullDhikr(c,"clock",item),320,160);
        v.setTextColor(R.id.w_x_value,l.primary);
        String clock=Prayer.uses24h(c,l.settings)?"HH:mm":"h:mm a";
        if(Render.show("seconds")) clock=Prayer.uses24h(c,l.settings)?"HH:mm:ss":"h:mm:ss a";
        v.setCharSequence(R.id.w_x_value,"setFormat12Hour",clock);v.setCharSequence(R.id.w_x_value,"setFormat24Hour",clock);
        int[] clockDp=Render.sizeDp(o,320,160);
        v.setTextViewTextSize(R.id.w_x_value,android.util.TypedValue.COMPLEX_UNIT_SP,
                Math.max(14,Math.min(38*Render.K,(clockDp[0]-28)/(Render.show("seconds")?7.3f:5.8f))));
        text(c,v,"w_x_date",Prayer.weekday(l,now)+" · "+Prayer.hijriLine(l,now),l.secondary);
        String body=item==null?tr(l,"افتح الأذكار","Open adhkar"):LocalData.display(c,"clock",item.optString("t"));
        text(c,v,"w_x_body",body,l.primary);
        int[] dp=Render.sizeDp(o,320,160);
        boolean cut=WidgetText.fit(c,v,R.id.w_x_body,R.id.w_root,body,15*Render.K,dp[0]-28,dp[1]-108,5,l.arabic);
        text(c,v,"w_x_footer",cut?tr(l,"افتح النص الكامل","Open full text"):"",l.accent); return v;
    }
}
