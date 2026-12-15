package ru.dobromath.study;

import android.os.SystemClock;
import android.graphics.Rect;
import android.view.MotionEvent;
import android.view.InputDevice;
import android.view.accessibility.AccessibilityNodeInfo;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class RemoteLessonTest {
    private AccessibilityNodeInfo find(AccessibilityNodeInfo node, String label) {
        if (node == null) return null;
        for (CharSequence text : new CharSequence[]{node.getText(), node.getContentDescription()}) {
            if (label.length() == 1 && !node.isClickable()) continue;
            if (text != null && (text.toString().equals(label) ||
                    (label.length() > 5 && text.toString().contains(label)))) return node;
        }
        for (int i=0; i<node.getChildCount(); i++) {
            AccessibilityNodeInfo match = find(node.getChild(i),label);
            if (match != null) return match;
        }
        return null;
    }

    private boolean scroll(AccessibilityNodeInfo node) {
        if(node == null) return false;
        if(node.isScrollable() && node.performAction(AccessibilityNodeInfo.ACTION_SCROLL_FORWARD)) return true;
        for(int i=0;i<node.getChildCount();i++) if(scroll(node.getChild(i))) return true;
        return false;
    }

    private String labels(AccessibilityNodeInfo node) {
        if(node==null || !"ru.dobromath.study".contentEquals(node.getPackageName()))return "";
        StringBuilder text=new StringBuilder();
        if(node.getText()!=null && !node.isEditable())text.append(node.getText()).append(" ");
        for(int i=0;i<node.getChildCount();i++)text.append(labels(node.getChild(i)));
        return text.toString();
    }

    private AccessibilityNodeInfo expect(String label) {
        long end = SystemClock.elapsedRealtime()+15000;
        long nextScroll = SystemClock.elapsedRealtime()+1500;
        String snapshot="";
        while(SystemClock.elapsedRealtime() < end) {
            AccessibilityNodeInfo root = InstrumentationRegistry.getInstrumentation()
                    .getUiAutomation().getRootInActiveWindow();
            if (root != null && "ru.dobromath.study".contentEquals(root.getPackageName())) {
                AccessibilityNodeInfo match = find(root,label);
                if (match != null) return match;
                if(SystemClock.elapsedRealtime() > nextScroll) {
                    snapshot = labels(root);
                    scroll(root);
                    nextScroll = SystemClock.elapsedRealtime()+1200;
                }
            }
            SystemClock.sleep(300);
        }
        throw new AssertionError("Нет элемента Dobromath: "+label+" / "+snapshot.substring(0, Math.min(380,snapshot.length())));
    }

    private void tap(String label) {
        AccessibilityNodeInfo button=expect(label);
        while(button != null && !button.isClickable()) button=button.getParent();
        assertNotNull(label,button);
        Rect bounds = new Rect();
        button.getBoundsInScreen(bounds);
        assertFalse(label, bounds.isEmpty());
        long press = SystemClock.uptimeMillis();
        for (int action : new int[]{MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
            MotionEvent event = MotionEvent.obtain(press,SystemClock.uptimeMillis(),action,bounds.centerX(),bounds.centerY(),0);
            event.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            InstrumentationRegistry.getInstrumentation().sendPointerSync(event);
            event.recycle();
            SystemClock.sleep(75);
        }
        SystemClock.sleep(350);
    }

    @Test
    public void liveGuest() throws java.util.concurrent.TimeoutException {
        try (ActivityScenario<MainActivity> app = ActivityScenario.launch(MainActivity.class)) {
            expect("Разность квадратов");
            SystemClock.sleep(1200);
            AccessibilityNodeInfo home = InstrumentationRegistry.getInstrumentation().getUiAutomation().getRootInActiveWindow();
            if (find(home, "Выключить режим проектора") == null) tap("Режим проектора");
            tap("Выключить режим проектора");
            expect("Режим проектора");
            tap("Профиль");
            expect("Регистрация в Telegram");
            tap("Подготовка");
            expect("Библиотека");
            InstrumentationRegistry.getInstrumentation().getUiAutomation().waitForIdle(300, 5000);
            tap("Генератор задач");
            expect("Тип задачи");
            expect("33 вариант");
            tap("Учиться");
            expect("Разность квадратов");
            SystemClock.sleep(500);
            AccessibilityNodeInfo root=InstrumentationRegistry.getInstrumentation().getUiAutomation().getRootInActiveWindow();
            if (find(root,"Разность квадратов, урок 2 из 5, пройдено")==null) {
                tap("Разность квадратов");
                expect("Проверить");
                SystemClock.sleep(500);
                tap("4");
                tap("Проверить");
                expect("Реши новый пример");
                tap("−");
                tap("6");
                tap("Проверить");
                expect("Урок пройден");
                tap("К маршруту");
            }
            expect("Разность квадратов, урок 2 из 5, пройдено");
        }
    }
}
