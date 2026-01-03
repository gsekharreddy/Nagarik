package com.example.nagarik.villager;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.location.Location;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.ActionBarDrawerToggle;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.core.view.GravityCompat;

import com.cloudinary.android.MediaManager;
import com.cloudinary.android.callback.ErrorInfo;
import com.cloudinary.android.callback.UploadCallback;
import com.example.nagarik.BuildConfig;
import com.example.nagarik.R;
import com.example.nagarik.RoleSelectionActivity;
import com.example.nagarik.databinding.VillagerActivityHomeBinding;
import com.example.nagarik.model.Issue;
import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.android.material.chip.Chip;
import com.google.android.material.navigation.NavigationView;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

public class VillagerHomeActivity extends AppCompatActivity implements NavigationView.OnNavigationItemSelectedListener {

    private VillagerActivityHomeBinding binding;
    private FusedLocationProviderClient fusedLocationClient;
    private DatabaseReference mDatabase;

    private Uri selectedImageUri = null;
    private Bitmap currentImageBitmap = null;
    private String detectedLocation = "Unknown Location";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        binding = VillagerActivityHomeBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

// Replace with YOUR actual URL from the console
        mDatabase = FirebaseDatabase.getInstance("https://nagarik-3b443-default-rtdb.firebaseio.com/").getReference("issues");
        initConfig();

        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this);

        setSupportActionBar(binding.toolbar);
        binding.navView.setNavigationItemSelectedListener(this);

        ActionBarDrawerToggle toggle = new ActionBarDrawerToggle(this, binding.drawerLayout, binding.toolbar,
                R.string.navigation_drawer_open, R.string.navigation_drawer_close);
        binding.drawerLayout.addDrawerListener(toggle);
        toggle.syncState();

        binding.btnSelectImage.setOnClickListener(v -> openGalleryForImage());
        binding.btnSubmitReport.setOnClickListener(v -> submitComplaint());

        binding.btnReloadLocation.setOnClickListener(v -> {
            binding.tvLocation.setText("Refreshing location...");
            checkLocationPermissionAndFetch();
        });

        binding.complaintImage.setOnClickListener(v -> showImagePreviewDialog());

        checkLocationPermissionAndFetch();
    }

    private void initConfig() {
        Map config = new HashMap();
        config.put("cloud_name", BuildConfig.CLOUDINARY_CLOUD_NAME);
        config.put("api_key", BuildConfig.CLOUDINARY_API_KEY);
        config.put("api_secret", BuildConfig.CLOUDINARY_API_SECRET);
        try {
            MediaManager.init(this, config);
        } catch (IllegalStateException e) {
            // Already initialized
        }
    }

    private void checkLocationPermissionAndFetch() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
            fetchLocation();
        } else {
            requestPermissionLauncher.launch(Manifest.permission.ACCESS_FINE_LOCATION);
        }
    }

    private final ActivityResultLauncher<String> requestPermissionLauncher =
            registerForActivityResult(new ActivityResultContracts.RequestPermission(), isGranted -> {
                if (isGranted) {
                    fetchLocation();
                } else {
                    Toast.makeText(this, "Location permission is required.", Toast.LENGTH_SHORT).show();
                    binding.tvLocation.setText("Location permission denied");
                }
            });

    private void fetchLocation() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
            fusedLocationClient.getLastLocation()
                    .addOnSuccessListener(this, new OnSuccessListener<Location>() {
                        @Override
                        public void onSuccess(Location location) {
                            if (location != null) {
                                double lat = location.getLatitude();
                                double lon = location.getLongitude();
                                detectedLocation = lat + ", " + lon;
                                binding.tvLocation.setText("Location: " + String.format("%.4f", lat) + ", " + String.format("%.4f", lon));
                            } else {
                                binding.tvLocation.setText("Location not found (Enable GPS)");
                            }
                        }
                    });
        }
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
                            currentImageBitmap = BitmapFactory.decodeStream(imageStream);
                            binding.complaintImage.setImageBitmap(currentImageBitmap);
                            binding.tvPreviewHint.setVisibility(View.VISIBLE);
                        } catch (Exception e) {
                            Toast.makeText(this, "Could not load image: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                        }
                    }
                }
            }
    );

    private void showImagePreviewDialog() {
        if (currentImageBitmap == null) return;
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        ImageView fullImageView = new ImageView(this);
        fullImageView.setImageBitmap(currentImageBitmap);
        fullImageView.setAdjustViewBounds(true);
        fullImageView.setScaleType(ImageView.ScaleType.FIT_CENTER);
        fullImageView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT));
        builder.setView(fullImageView);
        builder.setPositiveButton("Close", (dialog, which) -> dialog.dismiss());
        builder.create().show();
    }

    private void submitComplaint() {
        int checkedChipId = binding.issueChipGroup.getCheckedChipId();
        Chip checkedChip = findViewById(checkedChipId);
        String issueType = checkedChip != null ? checkedChip.getText().toString() : "";
        String description = binding.etProblemDescription.getText().toString().trim();

        if (checkedChipId == View.NO_ID || description.isEmpty()) {
            Toast.makeText(this, "Please select an issue type and description.", Toast.LENGTH_LONG).show();
            return;
        }

        binding.btnSubmitReport.setEnabled(false);
        binding.btnSubmitReport.setText("Uploading...");

        // Show Progress UI
        binding.uploadProgressBar.setVisibility(View.VISIBLE);
        binding.tvUploadStatus.setVisibility(View.VISIBLE);
        binding.uploadProgressBar.setProgress(0);
        binding.tvUploadStatus.setText("Starting upload...");

        if (selectedImageUri != null) {
            // Use unsigned upload preset 'ml_default' if configured, or remove option if using signed
            MediaManager.get().upload(selectedImageUri)
                    .option("resource_type", "image")
                    .callback(new UploadCallback() {
                        @Override
                        public void onStart(String requestId) {
                            runOnUiThread(() -> binding.tvUploadStatus.setText("Upload started..."));
                        }

                        @Override
                        public void onProgress(String requestId, long bytes, long totalBytes) {
                            int progress = (int) ((bytes * 100) / totalBytes);
                            runOnUiThread(() -> {
                                binding.uploadProgressBar.setProgress(progress);
                                binding.tvUploadStatus.setText("Uploading... " + progress + "%");
                            });
                        }

                        @Override
                        public void onSuccess(String requestId, Map resultData) {
                            String imageUrl = (String) resultData.get("secure_url");
                            Log.d("Cloudinary", "Upload success. URL: " + imageUrl);

                            // Ensure this runs on UI thread or handles background logic correctly
                            // Since saveIssueToFirebase uses UI elements in its callback, we call it directly here.
                            // However, the Firebase call is async itself.
                            runOnUiThread(() -> {
                                binding.tvUploadStatus.setText("Image uploaded! Saving report...");
                                saveIssueToFirebase(issueType, description, imageUrl);
                            });
                        }

                        @Override
                        public void onError(String requestId, ErrorInfo errorInfo) {
                            Log.e("Cloudinary", "Upload failed: " + errorInfo.getDescription());
                            runOnUiThread(() -> {
                                binding.btnSubmitReport.setEnabled(true);
                                binding.btnSubmitReport.setText("Submit Report");
                                binding.uploadProgressBar.setVisibility(View.GONE);
                                binding.tvUploadStatus.setVisibility(View.GONE);
                                Toast.makeText(VillagerHomeActivity.this, "Image Upload Failed: " + errorInfo.getDescription(), Toast.LENGTH_LONG).show();
                            });
                        }

                        @Override
                        public void onReschedule(String requestId, ErrorInfo errorInfo) {
                            // Handle reschedule
                        }
                    }).dispatch();
        } else {
            saveIssueToFirebase(issueType, description, null);
        }
    }

    private void saveIssueToFirebase(String type, String desc, String imageUrl) {
        String issueId = mDatabase.push().getKey();
        Issue newIssue = new Issue(issueId, type, desc, detectedLocation, System.currentTimeMillis());
        newIssue.imageUri = imageUrl;

        if (issueId != null) {
            // 💀 Added: Detailed logging and error handling for Firebase failure
            mDatabase.child(issueId).setValue(newIssue)
                    .addOnSuccessListener(aVoid -> {
                        runOnUiThread(() -> {
                            binding.btnSubmitReport.setEnabled(true);
                            binding.btnSubmitReport.setText("Submit Report");
                            binding.uploadProgressBar.setVisibility(View.GONE);
                            binding.tvUploadStatus.setVisibility(View.GONE);
                            showConfirmationDialog();
                            resetForm();
                        });
                    })
                    .addOnFailureListener(e -> {
                        // 💀 Capture specific Firebase error
                        Log.e("Firebase", "Failed to save issue: " + e.getMessage());
                        runOnUiThread(() -> {
                            binding.btnSubmitReport.setEnabled(true);
                            binding.btnSubmitReport.setText("Submit Report");
                            binding.uploadProgressBar.setVisibility(View.GONE);
                            binding.tvUploadStatus.setVisibility(View.GONE);
                            Toast.makeText(VillagerHomeActivity.this, "Database Error: " + e.getMessage(), Toast.LENGTH_LONG).show();
                        });
                    });
        } else {
            runOnUiThread(() -> {
                binding.btnSubmitReport.setEnabled(true);
                binding.btnSubmitReport.setText("Submit Report");
                binding.uploadProgressBar.setVisibility(View.GONE);
                binding.tvUploadStatus.setVisibility(View.GONE);
                Toast.makeText(VillagerHomeActivity.this, "System error: Could not generate report ID.", Toast.LENGTH_SHORT).show();
            });
        }
    }

    private void resetForm() {
        binding.issueChipGroup.clearCheck();
        binding.etProblemDescription.setText("");
        binding.complaintImage.setImageResource(R.drawable.ic_image_placeholder);
        binding.tvPreviewHint.setVisibility(View.GONE);
        selectedImageUri = null;
        currentImageBitmap = null;
        checkLocationPermissionAndFetch();
    }

    private void showConfirmationDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        View dialogView = LayoutInflater.from(this).inflate(R.layout.dialog_submission_success, null);
        builder.setView(dialogView);
        AlertDialog dialog = builder.create();
        dialogView.findViewById(R.id.btn_ok).setOnClickListener(v -> dialog.dismiss());
        if (dialog.getWindow() != null) dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        dialog.show();
    }

    @Override
    public boolean onNavigationItemSelected(@NonNull MenuItem item) {
        if (item.getItemId() == R.id.nav_logout) {
            startActivity(new Intent(this, RoleSelectionActivity.class));
            finish();
        }
        binding.drawerLayout.closeDrawer(GravityCompat.START);
        return true;
    }
}