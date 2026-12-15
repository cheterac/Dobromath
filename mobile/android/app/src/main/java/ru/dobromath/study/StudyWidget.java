package ru.dobromath.study;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name="StudyWidget")
public class StudyWidget extends Plugin {
    @PluginMethod public void sync(PluginCall call) {
        String value = call.getString("value", "");
        getContext().getSharedPreferences("widget", 0).edit().putString("value",value).apply();
        Today.refresh(getContext());
        call.resolve();
    }
}
