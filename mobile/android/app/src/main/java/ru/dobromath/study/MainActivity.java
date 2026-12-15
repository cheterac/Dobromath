package ru.dobromath.study;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(StudyWidget.class);
        super.onCreate(state);
        if (android.os.Build.HARDWARE.contains("ranchu") || android.os.Build.MODEL.contains("sdk_gphone")) {
            getBridge().getWebView().setLayerType(android.view.View.LAYER_TYPE_SOFTWARE, null);
        }
    }
}
