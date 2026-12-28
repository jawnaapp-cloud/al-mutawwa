package app.jawna.fawz.dream;
import android.app.Activity;
import android.os.Bundle;
 
public class DreamSettingsActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        android.widget.LinearLayout root = new android.widget.LinearLayout(this);
        root.setOrientation(android.widget.LinearLayout.VERTICAL);
        root.setPadding(32, 48, 32, 48);
        android.widget.Switch dim = new android.widget.Switch(this);
        dim.setText(app.jawna.fawz.widget.T.tr(new app.jawna.fawz.widget.DreamData(this).arabic, "إضاءة منخفضة", "Low brightness"));
        dim.setChecked(getSharedPreferences("fawz_dream", MODE_PRIVATE).getBoolean("dim", true));
        dim.setOnCheckedChangeListener((button, checked) -> getSharedPreferences("fawz_dream", MODE_PRIVATE).edit().putBoolean("dim", checked).apply());
        root.addView(dim);
         
        android.widget.TextView label = new android.widget.TextView(this);
        label.setText(app.jawna.fawz.widget.T.tr(new app.jawna.fawz.widget.DreamData(this).arabic, "الأرقام: 123 / ١٢٣", "Digits: 123 / ١٢٣"));
        root.addView(label);
        android.widget.RadioGroup digits = new android.widget.RadioGroup(this);
        digits.setOrientation(android.widget.LinearLayout.HORIZONTAL);
        android.widget.RadioButton latin = new android.widget.RadioButton(this), arabic = new android.widget.RadioButton(this);
        latin.setId(android.view.View.generateViewId()); arabic.setId(android.view.View.generateViewId());
        latin.setText("123"); arabic.setText("١٢٣"); digits.addView(latin); digits.addView(arabic);
        digits.check("arabic".equals(getSharedPreferences("fawz_dream", MODE_PRIVATE).getString("digits", "latin")) ? arabic.getId() : latin.getId());
        digits.setOnCheckedChangeListener((group, id) -> getSharedPreferences("fawz_dream", MODE_PRIVATE).edit().putString("digits", id == arabic.getId() ? "arabic" : "latin").apply());
        root.addView(digits);
         
        android.widget.Switch force = new android.widget.Switch(this);
        force.setText(app.jawna.fawz.widget.T.tr(new app.jawna.fawz.widget.DreamData(this).arabic, "استخدم شاشة الشحن البديلة حتى عند توفر شاشة التوقف", "Force charging screen even when system screen saver is available"));
        force.setChecked(getSharedPreferences("fawz_dream", MODE_PRIVATE).getBoolean("forceFallback", false));
        force.setOnCheckedChangeListener((button, checked) -> getSharedPreferences("fawz_dream", MODE_PRIVATE).edit().putBoolean("forceFallback", checked).apply());
        root.addView(force); setContentView(root);
    }
}
