package com.gnms.loanwise360;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(LauncherIconPlugin.class); // must be before super.onCreate
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
