package com.example.nagarik.operator;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.example.nagarik.R;
import com.example.nagarik.villager.VillagerHomeActivity;

import java.io.InputStream;

public class OperatorHomeActivity extends AppCompatActivity {

    private CardView newIssueCard;
    private TextView tvIssueType, tvIssueStatus;
    private ImageView newIssueImage;

    // Use the same keys as the Villager activity
    public static final String SHARED_PREFS_NAME = VillagerHomeActivity.SHARED_PREFS_NAME;
    public static final String KEY_NEW_ISSUE_REPORTED = VillagerHomeActivity.KEY_NEW_ISSUE_REPORTED;
    public static final String KEY_ISSUE_TYPE = VillagerHomeActivity.KEY_ISSUE_TYPE;
    public static final String KEY_ISSUE_DESCRIPTION = VillagerHomeActivity.KEY_ISSUE_DESCRIPTION;
    public static final String KEY_IMAGE_URI = VillagerHomeActivity.KEY_IMAGE_URI;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.operator_activity_home);

        newIssueCard = findViewById(R.id.new_issue_card);
        tvIssueType = findViewById(R.id.tv_issue_type);
        tvIssueStatus = findViewById(R.id.tv_issue_status);

        // Find the ImageView within the CardView.
        // Check if the card view is present before finding the image inside it.
        if (newIssueCard != null) {
            newIssueImage = newIssueCard.findViewById(R.id.new_issue_image);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        checkForNewIssue();
    }

    private void checkForNewIssue() {
        SharedPreferences sharedPref = getSharedPreferences(SHARED_PREFS_NAME, Context.MODE_PRIVATE);
        boolean isNewIssue = sharedPref.getBoolean(KEY_NEW_ISSUE_REPORTED, false);

        if (isNewIssue) {
            String issueType = sharedPref.getString(KEY_ISSUE_TYPE, "Water Problem");
            String issueDescription = sharedPref.getString(KEY_ISSUE_DESCRIPTION, "A new issue has been reported.");
            String imageUriString = sharedPref.getString(KEY_IMAGE_URI, null);
            Uri imageUri = imageUriString != null ? Uri.parse(imageUriString) : null;

            showNewIssueDialog(issueType, issueDescription, imageUri);
        }
    }

    private void showNewIssueDialog(String issueType, String issueDescription, Uri imageUri) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        View dialogView = LayoutInflater.from(this).inflate(R.layout.dialog_new_issue_notification, null);
        builder.setView(dialogView);
        builder.setCancelable(false);

        TextView typeText = dialogView.findViewById(R.id.dialog_issue_type);
        TextView descText = dialogView.findViewById(R.id.dialog_issue_description);
        ImageView issueImage = dialogView.findViewById(R.id.dialog_issue_image);
        Button btnDismiss = dialogView.findViewById(R.id.btn_dialog_dismiss);
        Button btnViewDetails = dialogView.findViewById(R.id.btn_dialog_view);

        typeText.setText(issueType);
        descText.setText(issueDescription.substring(0, Math.min(issueDescription.length(), 100)) + "...");

        // --- CORE FIX: Robust URI handling ---
        boolean uriAccessSuccessful = false;
        if (imageUri != null) {
            try {
                // 1. Attempt to re-take the persistent permission (the crash location).
                getContentResolver().takePersistableUriPermission(
                        imageUri,
                        Intent.FLAG_GRANT_READ_URI_PERMISSION
                );

                // 2. Safely check if we can open an InputStream after taking permission.
                try (InputStream is = getContentResolver().openInputStream(imageUri)) {
                    if (is != null) {
                        issueImage.setImageURI(imageUri);
                        uriAccessSuccessful = true;
                    }
                } catch (Exception streamException) {
                    // Stream access failed, permission likely revoked.
                    Log.e("OperatorHomeActivity", "Stream access failed for URI: " + imageUri, streamException);
                }
            } catch (SecurityException e) {
                // 3. This catches the FATAL EXCEPTION you were getting.
                Log.e("OperatorHomeActivity", "FATAL SecurityException prevented on persistable grant: " + imageUri, e);
            }
        }

        if (!uriAccessSuccessful) {
            // If any part of URI loading or permission failed, use the safe placeholder.
            issueImage.setImageResource(R.drawable.ic_image_placeholder);
        }
        // --- END CORE FIX ---

        AlertDialog dialog = builder.create();

        View.OnClickListener dismissListener = v -> {
            updateAssignedIssuesList(issueType, imageUri);
            clearNewIssueFlag();
            dialog.dismiss();
        };

        btnDismiss.setOnClickListener(dismissListener);
        btnViewDetails.setOnClickListener(dismissListener);

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        dialog.show();
    }

    private void updateAssignedIssuesList(String issueType, Uri imageUri) {
        if (newIssueCard != null) {
            newIssueCard.setVisibility(View.VISIBLE);
            tvIssueType.setText(issueType);
            tvIssueStatus.setText("Status: NEW REPORT");
        }

        // --- CORE FIX: Apply same robust check to the list item image ---
        boolean uriAccessSuccessful = false;
        if (imageUri != null && newIssueImage != null) {
            try {
                // Check if we can open the stream, which implies we have permission.
                try (InputStream is = getContentResolver().openInputStream(imageUri)) {
                    if (is != null) {
                        newIssueImage.setImageURI(imageUri);
                        uriAccessSuccessful = true;
                    }
                } catch (Exception streamException) {
                    // Ignore stream exception, use placeholder
                }
            } catch (Exception e) {
                // Ignore general exception, use placeholder
            }
        }

        if (!uriAccessSuccessful && newIssueImage != null) {
            newIssueImage.setImageResource(R.drawable.ic_image_placeholder);
        }
        // --- END CORE FIX ---
    }

    private void clearNewIssueFlag() {
        SharedPreferences sharedPref = getSharedPreferences(SHARED_PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = sharedPref.edit();
        editor.putBoolean(KEY_NEW_ISSUE_REPORTED, false);
        editor.apply();
    }
}