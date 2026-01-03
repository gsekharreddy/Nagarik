package com.example.nagarik.admin;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.example.nagarik.R;
import com.example.nagarik.villager.VillagerHomeActivity;

import java.io.InputStream;

public class AdminHomeActivity extends AppCompatActivity {

    private CardView newIssueCard;
    private TextView tvIssueType, tvIssueStatus;
    private ImageView newIssueImage;
    private TextView tvDashboardTitle;
    private Button btnManageUsers; // NEW: Button for management

    // Mock Database keys
    public static final String SHARED_PREFS_NAME = VillagerHomeActivity.SHARED_PREFS_NAME;
    public static final String KEY_NEW_ISSUE_REPORTED = VillagerHomeActivity.KEY_NEW_ISSUE_REPORTED;
    public static final String KEY_ISSUE_TYPE = VillagerHomeActivity.KEY_ISSUE_TYPE;
    public static final String KEY_ISSUE_DESCRIPTION = VillagerHomeActivity.KEY_ISSUE_DESCRIPTION;
    public static final String KEY_IMAGE_URI = VillagerHomeActivity.KEY_IMAGE_URI;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.admin_activity_home);

        // Initialize elements
        newIssueCard = findViewById(R.id.new_issue_card);
        tvIssueType = findViewById(R.id.tv_issue_type);
        tvIssueStatus = findViewById(R.id.tv_issue_status);
        tvDashboardTitle = findViewById(R.id.tv_admin_dashboard_title);
        btnManageUsers = findViewById(R.id.btn_manage_users); // Initialize the new button

        if (newIssueCard != null) {
            newIssueImage = newIssueCard.findViewById(R.id.new_issue_image);
        }

        // Set title and listener
        String role = getIntent().getStringExtra("USER_ROLE");
        if (role != null && tvDashboardTitle != null) {
            tvDashboardTitle.setText("Jal Sahayak\n" + role + " Dashboard");
        }

        // NEW: Set click listener for the manage users button
        if (btnManageUsers != null) {
            btnManageUsers.setOnClickListener(v -> showManageUsersDialog());
        }
    }

    // --- NEW: Mock Data Structure for Operators ---
    private static class Operator {
        String name;
        int assignedTasks;
        boolean isActive;
        String status;

        public Operator(String name, int assignedTasks, boolean isActive, String status) {
            this.name = name;
            this.assignedTasks = assignedTasks;
            this.isActive = isActive;
            this.status = status;
        }
    }

    private void showManageUsersDialog() {
        // 1. Mock Data Source (Replace with real data source if time allowed)
        Operator[] operators = new Operator[]{
                new Operator("Ashok Kumar (OP001)", 3, true, "BUSY"),
                new Operator("Sunita Sharma (OP002)", 0, true, "IDLE"),
                new Operator("Manoj Singh (OP003)", 1, false, "OFFLINE"),
                new Operator("Preeti Das (OP004)", 0, true, "IDLE"),
                new Operator("Rajesh Varma (OP005)", 2, true, "BUSY")
        };

        // 2. Inflate Dialog View
        View dialogView = LayoutInflater.from(this).inflate(R.layout.dialog_manage_users, null);
        LinearLayout operatorsContainer = dialogView.findViewById(R.id.operators_list_container);

        // 3. Populate List
        for (Operator op : operators) {
            // Inflate the single item layout
            View item = getLayoutInflater().inflate(R.layout.item_operator, operatorsContainer, false);

            TextView tvName = item.findViewById(R.id.tv_operator_name);
            TextView tvTasks = item.findViewById(R.id.tv_operator_tasks);
            TextView tvStatus = item.findViewById(R.id.tv_status_badge);
            ImageView ivIcon = item.findViewById(R.id.iv_operator_status_icon);

            // Set data
            tvName.setText(op.name);
            tvTasks.setText("Assigned: " + op.assignedTasks + " tasks | Status: " + (op.isActive ? "Online" : "Offline"));
            tvStatus.setText(op.status);

            // Set color based on status/task load
            if (op.assignedTasks == 0 && op.isActive) {
                // Available/Idle
                tvStatus.setBackgroundColor(Color.parseColor("#4CAF50")); // Green
                ivIcon.setImageResource(R.drawable.ic_check_icon);
                ivIcon.setColorFilter(Color.parseColor("#4CAF50"));
            } else if (op.assignedTasks > 0 && op.isActive) {
                // Busy/Active
                tvStatus.setBackgroundColor(Color.parseColor("#FF9800")); // Orange
                ivIcon.setImageResource(R.drawable.ic_check_icon); // Use a different icon or tint if available
                ivIcon.setColorFilter(Color.parseColor("#FF9800"));
            } else {
                // Offline/Inactive
                tvStatus.setBackgroundColor(Color.parseColor("#9E9E9E")); // Gray
                ivIcon.setImageResource(R.drawable.ic_check_icon);
                ivIcon.setColorFilter(Color.parseColor("#9E9E9E"));
            }

            // Add the item to the container
            operatorsContainer.addView(item);
        }

        // 4. Show Dialog
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setView(dialogView);
        builder.setPositiveButton("CLOSE", (dialog, which) -> dialog.dismiss());
        builder.setNeutralButton("ADD NEW USER", (dialog, which) -> Toast.makeText(this, "Opening Add User Screen (Mock)", Toast.LENGTH_SHORT).show());

        AlertDialog dialog = builder.create();
        dialog.show();
    }


    @Override
    protected void onResume() {
        super.onResume();
        checkForNewIssue();
    }

    // --- ISSUE NOTIFICATION LOGIC (Kept from previous steps) ---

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

        boolean uriAccessSuccessful = false;
        if (imageUri != null) {
            try {
                getContentResolver().takePersistableUriPermission(imageUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try (InputStream is = getContentResolver().openInputStream(imageUri)) {
                    if (is != null) {
                        issueImage.setImageURI(imageUri);
                        uriAccessSuccessful = true;
                    }
                } catch (Exception streamException) {
                    Log.e("AdminHomeActivity", "Stream access failed for URI in dialog: " + imageUri, streamException);
                }
            } catch (SecurityException e) {
                Log.e("AdminHomeActivity", "FATAL SecurityException prevented on persistable grant: " + imageUri, e);
            }
        }

        if (!uriAccessSuccessful) {
            issueImage.setImageResource(R.drawable.ic_image_placeholder);
        }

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
            tvIssueType.setText(issueType + " (New Report)");
            tvIssueStatus.setText("PRIORITY: HIGH");
        }

        boolean uriAccessSuccessful = false;
        if (imageUri != null && newIssueImage != null) {
            try {
                try (InputStream is = getContentResolver().openInputStream(imageUri)) {
                    if (is != null) {
                        newIssueImage.setImageURI(imageUri);
                        uriAccessSuccessful = true;
                    }
                } catch (Exception streamException) {
                    // Ignored
                }
            } catch (Exception e) {
                // Ignored
            }
        }

        if (!uriAccessSuccessful && newIssueImage != null) {
            newIssueImage.setImageResource(R.drawable.ic_image_placeholder);
        }
    }

    private void clearNewIssueFlag() {
        SharedPreferences sharedPref = getSharedPreferences(SHARED_PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = sharedPref.edit();
        editor.putBoolean(KEY_NEW_ISSUE_REPORTED, false);
        editor.apply();
    }
}