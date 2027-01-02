package com.gnms.loanwisepro;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Opens Android's print dialog (with "Save as PDF") for the page shown in the app. */
@CapacitorPlugin(name = "LwPrint")
public class PrintPlugin extends Plugin {

    @PluginMethod
    public void print(PluginCall call) {
        final String name = call.getString("name", "LoanWise Pro Report");
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager manager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter adapter = getBridge().getWebView().createPrintDocumentAdapter(name);
                PrintAttributes attrs = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        // mils: about 12 mm left/right and 14 mm top/bottom, same as the page CSS
                        .setMinMargins(new PrintAttributes.Margins(472, 551, 472, 551))
                        .build();
                manager.print(name, adapter, attrs);
                call.resolve();
            } catch (Exception e) {
                call.reject("Could not start printing", e);
            }
        });
    }
}
