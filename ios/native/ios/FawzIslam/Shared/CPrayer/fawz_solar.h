#ifndef FAWZ_SOLAR_H
#define FAWZ_SOLAR_H
#include <math.h>
 
#define FAWZ_RAD (3.14159265358979323846 / 180.)
typedef struct { double declination, equation; } FawzSun;
static inline FawzSun fawz_sun(double julian) {
    double t=(julian-2451545.)/36525., l=fmod(280.46646+36000.76983*t+.0003032*t*t,360)*FAWZ_RAD;
    double m=(357.52911+35999.05029*t-.0001537*t*t)*FAWZ_RAD;
    double e=.016708634-.000042037*t, omega=(125.04-1934.136*t)*FAWZ_RAD;
    double center=(1.914602-.004817*t-.000014*t*t)*sin(m)+(.019993-.000101*t)*sin(2*m)+.000289*sin(3*m);
    double lon=l+(center-.00569-.00478*sin(omega))*FAWZ_RAD;
    double ob=(23+(26+(21.448-t*(46.815+t*(.00059-t*.001813)))/60)/60+.00256*cos(omega))*FAWZ_RAD;
    double y=pow(tan(ob/2),2);
    FawzSun out={asin(sin(ob)*sin(lon)),4/FAWZ_RAD*(y*sin(2*l)-2*e*sin(m)+4*e*y*sin(m)*cos(2*l)-.5*y*y*sin(4*l)-1.25*e*e*sin(2*m))};
    return out;
}
static inline double fawz_solar_event(double julian, double lat, double lon, double zone, double noon, double altitude, int dir) {
    double minutes=noon+dir*360;
    for(int i=0;i<4;i++){
        FawzSun sun=fawz_sun(julian+(minutes/60-zone)/24);
        double c=(sin(altitude*FAWZ_RAD)-sin(lat)*sin(sun.declination))/(cos(lat)*cos(sun.declination));
        if(c < -1 || c > 1) return NAN;
        minutes=720-4*lon-sun.equation+zone*60+dir*acos(c)/FAWZ_RAD*4;
    }
    return minutes;
}
 
static inline void fawz_predict(int year,int month,int day,double latitude,double longitude,
                                const double *p,double zone,int ramadan,int *result) {
    if(month<=2){year--;month+=12;}
    double a=floor(year/100.), julian=floor(365.25*(year+4716))+floor(30.6001*(month+1))+day+2-a+floor(a/4)-1524.5;
    double noon=720,lat=latitude*FAWZ_RAD;
    for(int i=0;i<3;i++) noon=720-4*longitude-fawz_sun(julian+(noon/60-zone)/24).equation+zone*60;
    FawzSun afternoon=fawz_sun(julian+((noon+200)/60-zone)/24);
    double asr=atan(1/(p[5]+tan(fabs(lat-afternoon.declination))))/FAWZ_RAD;
    double raw[6]={fawz_solar_event(julian,lat,longitude,zone,noon,-p[0],-1),
        fawz_solar_event(julian,lat,longitude,zone,noon,-p[2],-1),noon,
        fawz_solar_event(julian,lat,longitude,zone,noon,asr,1),
        fawz_solar_event(julian,lat,longitude,zone,noon,-p[7],1),
        fawz_solar_event(julian,lat,longitude,zone,noon,-p[10],1)};
    if(!isfinite(raw[0]))raw[0]=raw[1]-(1440-raw[4]+raw[1])*p[0]/60;
    if(!isfinite(raw[5]))raw[5]=raw[4]+(1440-raw[4]+raw[1])*p[10]/60;
    if(p[9]==1)raw[5]=raw[4]+p[8]+(ramadan && p[12] ? p[12] : p[10]);
    const int offsets[6]={1,3,4,6,8,11};
    for(int i=0;i<6;i++)result[i]=isfinite(raw[i])?(((int)floor(raw[i]+p[offsets[i]]+.5)%1440)+1440)%1440:-1;
}
#endif
