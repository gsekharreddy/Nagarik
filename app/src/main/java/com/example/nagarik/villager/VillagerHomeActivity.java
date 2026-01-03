package com.example.nagarik.villager;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.MenuItem;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.ActionBarDrawerToggle;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.core.view.GravityCompat;
import androidx.drawerlayout.widget.DrawerLayout;

import com.example.nagarik.R;
import com.example.nagarik.RoleSelectionActivity;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;
import com.google.android.material.navigation.NavigationView;

import java.io.InputStream;

public class VillagerHomeActivity extends AppCompatActivity implements NavigationView.OnNavigationItemSelectedListener {

    private ChipGroup issueChipGroup;
    private EditText problemDescriptionEt;
    private Button submitButton;
    private ImageView complaintImage;
    private DrawerLayout drawerLayout;

    private Uri selectedImageUri = null;

    public static final String SHARED_PREFS_NAME = "JalSahayakMockDB";
    public static final String KEY_NEW_ISSUE_REPORTED = "newIssueReported";
    public static final String KEY_ISSUE_TYPE = "issueType";
    public static final String KEY_ISSUE_DESCRIPTION = "issueDescription";
    public static final String KEY_IMAGE_URI = "imageUri";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.villager_activity_home);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);

        drawerLayout = findViewById(R.id.drawer_layout);
        NavigationView navigationView = findViewById(R.id.nav_view);
        navigationView.setNavigationItemSelectedListener(this);

        ActionBarDrawerToggle toggle = new ActionBarDrawerToggle(this, drawerLayout, toolbar,
                R.string.navigation_drawer_open, R.string.navigation_drawer_close);
        drawerLayout.addDrawerListener(toggle);
        toggle.syncState();

        issueChipGroup = findViewById(R.id.issue_chip_group);
        problemDescriptionEt = findViewById(R.id.et_problem_description);
        submitButton = findViewById(R.id.btn_submit_report);
        complaintImage = findViewById(R.id.complaint_image);
        Button selectImageButton = findViewById(R.id.btn_select_image);

        selectImageButton.setOnClickListener(v -> openGalleryForImage());
        submitButton.setOnClickListener(v -> submitComplaint());
    }

    private void openGalleryForImage() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/*");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        intent.addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        imageChooser.launch(intent);
    }

    ActivityResultLauncher<Intent> imageChooser = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                    selectedImageUri = result.getData().getData();
                    if (selectedImageUri != null) {
                        try {
                            getContentResolver().takePersistableUriPermission(
                                    selectedImageUri,
                                    Intent.FLAG_GRANT_READ_URI_PERMISSION
                            );

                            InputStream imageStream = getContentResolver().openInputStream(selectedImageUri);
                            Bitmap selectedImage = BitmapFactory.decodeStream(imageStream);
                            complaintImage.setImageBitmap(selectedImage);
                        } catch (Exception e) {
                            Toast.makeText(this, "Could not load image: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                            selectedImageUri = null;
                        }
                    }
                }
            }
    );

    private void submitComplaint() {
        int checkedChipId = issueChipGroup.getCheckedChipId();
        Chip checkedChip = findViewById(checkedChipId);
        String issueType = checkedChip != null ? checkedChip.getText().toString() : "";
        String description = problemDescriptionEt.getText().toString().trim();

        if (checkedChipId == View.NO_ID || description.isEmpty() || selectedImageUri == null) {
            Toast.makeText(this, "Please select an issue, add a photo, and type a description.", Toast.LENGTH_LONG).show();
            return;
        }

        SharedPreferences sharedPref = getSharedPreferences(SHARED_PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = sharedPref.edit();

        editor.putBoolean(KEY_NEW_ISSUE_REPORTED, true);
        editor.putString(KEY_ISSUE_TYPE, issueType);
        editor.putString(KEY_ISSUE_DESCRIPTION, description);
        editor.putString(KEY_IMAGE_URI, selectedImageUri.toString());
        editor.apply();

        showConfirmationDialog();

        issueChipGroup.clearCheck();
        problemDescriptionEt.setText("");
        complaintImage.setImageResource(R.drawable.ic_image_placeholder);
        selectedImageUri = null;
    }

    private void showConfirmationDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        View dialogView = LayoutInflater.from(this).inflate(R.layout.dialog_submission_success, null);
        builder.setView(dialogView);

        AlertDialog dialog = builder.create();

        Button okButton = dialogView.findViewById(R.id.btn_ok);
        okButton.setOnClickListener(v -> {
            dialog.dismiss();
        });

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        dialog.show();
    }

    @Override
    public boolean onNavigationItemSelected(@NonNull MenuItem item) {
        int itemId = item.getItemId();
        if (itemId == R.id.nav_home) {
            drawerLayout.closeDrawer(GravityCompat.START);
        } else if (itemId == R.id.nav_logout) {
            Toast.makeText(this, "Logged Out!", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(VillagerHomeActivity.this, RoleSelectionActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            finish();
        }
        drawerLayout.closeDrawer(GravityCompat.START);
        return true;
    }

    @Override
    public void onBackPressed() {
        if (drawerLayout.isDrawerOpen(GravityCompat.START)) {
            drawerLayout.closeDrawer(GravityCompat.START);
        } else {
            super.onBackPressed();
        }
    }
}
