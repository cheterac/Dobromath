package ru.dobromath.study;
import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class Today extends AppWidgetProvider {
    static void refresh(Context c) {
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        new Today().onUpdate(c,m,m.getAppWidgetIds(new ComponentName(c, Today.class)));
    }
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle options) {
        onUpdate(c,m,new int[]{id});
    }
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        JSONObject data;
        try {data=new JSONObject(c.getSharedPreferences("widget",0).getString("value",""));}
        catch(Exception ignored) {data=new JSONObject();}
        for(int id:ids) {
            RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.today);
            boolean medium=m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)>=214;
            boolean ready=data.has("updated");
            v.setImageViewResource(R.id.flame,data.optBoolean("lit")?R.drawable.fire_on:R.drawable.fire_off);
            v.setContentDescription(R.id.flame,data.optString("selected")+" · "+(data.optBoolean("lit")?"пройдено":"не пройдено"));
            v.setTextViewText(R.id.days,data.optString("days","Dobromath"));
            v.setTextViewText(R.id.goal,ready?"Цель · "+data.optString("goal"):"Выбрать цель");
            v.setTextViewText(R.id.next,data.optString("title","Открой приложение"));
            v.setTextViewText(R.id.detail,data.optString("detail")+"  →  Продолжить");
            v.setViewVisibility(R.id.next,medium||data.optBoolean("finished")?View.VISIBLE:View.GONE);
            v.setViewVisibility(R.id.detail,medium&&ready?View.VISIBLE:View.GONE);
            Intent intent=new Intent(Intent.ACTION_VIEW,Uri.parse(ready?"dobromath://today":"dobromath://plan"),c,MainActivity.class);
            v.setOnClickPendingIntent(R.id.card,PendingIntent.getActivity(c,id,intent,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
            m.updateAppWidget(id,v);
        }
    }
}
