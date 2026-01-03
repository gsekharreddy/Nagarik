package com.example.nagarik.villager;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.location.Location;
import android.net.Uri;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.ActionBarDrawerToggle;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.core.view.GravityCompat;

import com.example.nagarik.R;
import com.example.nagarik.RoleSelectionActivity;
import com.example.nagarik.databinding.VillagerActivityHomeBinding;
import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.android.material.chip.Chip;
import com.google.android.material.navigation.NavigationView;

import java.io.InputStream;

public class VillagerHomeActivity extends AppCompatActivity implements NavigationView.OnNavigationItemSelectedListener {

    private VillagerActivityHomeBinding binding;
    private FusedLocationProviderClient fusedLocationClient;

    private Uri selectedImageUri = null;
    private Bitmap currentImageBitmap = null; // Store bitmap for preview
    private String detectedLocation = "Unknown Location";

    public static final String SHARED_PREFS_NAME = "JalSahayakMockDB";
    public static final String KEY_NEW_ISSUE_REPORTED = "newIssueReported";
    public static final String KEY_ISSUE_TYPE = "issueType";
    public static final String KEY_ISSUE_DESCRIPTION = "issueDescription";
    public static final String KEY_IMAGE_URI = "imageUri";
    public static final String KEY_LOCATION = "issueLocation";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        binding = VillagerActivityHomeBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        // Initialize Location Services
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this);

        setSupportActionBar(binding.toolbar);

        binding.navView.setNavigationItemSelectedListener(this);

        ActionBarDrawerToggle toggle = new ActionBarDrawerToggle(this, binding.drawerLayout, binding.toolbar,
                R.string.navigation_drawer_open, R.string.navigation_drawer_close);
        binding.drawerLayout.addDrawerListener(toggle);
        toggle.syncState();

        binding.btnSelectImage.setOnClickListener(v -> openGalleryForImage());
        binding.btnSubmitReport.setOnClickListener(v -> submitComplaint());

        // 💀 Added: Reload Location Logic
        binding.btnReloadLocation.setOnClickListener(v -> {
            binding.tvLocation.setText("Refreshing location...");
            checkLocationPermissionAndFetch();
        });

        // 💀 Added: Image Preview Logic
        binding.complaintImage.setOnClickListener(v -> showImagePreviewDialog());

        // Start location fetch immediately
        checkLocationPermissionAndFetch();
    }

    private void checkLocationPermissionAndFetch() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
            fetchLocation();
        } else {
            // Request permissions
            requestPermissionLauncher.launch(Manifest.permission.ACCESS_FINE_LOCATION);
        }
    }

    private final ActivityResultLauncher<String> requestPermissionLauncher =
            registerForActivityResult(new ActivityResultContracts.RequestPermission(), isGranted -> {
                if (isGranted) {
                    fetchLocation();
                } else {
                    Toast.makeText(this, "Location permission is required to tag the issue.", Toast.LENGTH_SHORT).show();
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
                                // Success!
                                double lat = location.getLatitude();
                                double lon = location.getLongitude();
                                detectedLocation = lat + ", " + lon;
                                binding.tvLocation.setText("Location: " + String.format("%.4f", lat) + ", " + String.format("%.4f", lon));
                            } else {
                                binding.tvLocation.setText("Location not found (Enable GPS)");
                                detectedLocation = "GPS Unavailable";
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
                            currentImageBitmap = BitmapFactory.decodeStream(imageStream); // Save bitmap for preview
                            binding.complaintImage.setImageBitmap(currentImageBitmap);
                            binding.tvPreviewHint.setVisibility(View.VISIBLE); // Show hint
                        } catch (Exception e) {
                            Toast.makeText(this, "Could not load image: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                            selectedImageUri = null;
                        }
                    }
                }
            }
    );

    // 💀 Added: Show Full Image Dialog
    private void showImagePreviewDialog() {
        if (currentImageBitmap == null) {
            if(selectedImageUri == null) {
                // If no image selected, do nothing or prompt
                Toast.makeText(this, "No image selected to preview.", Toast.LENGTH_SHORT).show();
                return;
            }
        }

        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        // Create a simple layout programmatically for the dialog
        ImageView fullImageView = new ImageView(this);
        fullImageView.setImageBitmap(currentImageBitmap);
        fullImageView.setAdjustViewBounds(true);
        fullImageView.setScaleType(ImageView.ScaleType.FIT_CENTER);
        fullImageView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT));

        builder.setView(fullImageView);
        builder.setPositiveButton("Close", (dialog, which) -> dialog.dismiss());

        AlertDialog dialog = builder.create();
        dialog.show();
    }

    private void submitComplaint() {
        int checkedChipId = binding.issueChipGroup.getCheckedChipId();
        Chip checkedChip = findViewById(checkedChipId);
        String issueType = checkedChip != null ? checkedChip.getText().toString() : "";
        String description = binding.etProblemDescription.getText().toString().trim();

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
        editor.putString(KEY_LOCATION, detectedLocation);
        editor.apply();

        showConfirmationDialog();

        // Reset fields
        binding.issueChipGroup.clearCheck();
        binding.etProblemDescription.setText("");
        binding.complaintImage.setImageResource(R.drawable.ic_image_placeholder);
        binding.tvPreviewHint.setVisibility(View.GONE);
        selectedImageUri = null;
        currentImageBitmap = null;

        // Re-fetch location for next report
        checkLocationPermissionAndFetch();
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
            binding.drawerLayout.closeDrawer(GravityCompat.START);
        } else if (itemId == R.id.nav_logout) {
            Toast.makeText(this, "Logged Out!", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(VillagerHomeActivity.this, RoleSelectionActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            finish();
        }
        binding.drawerLayout.closeDrawer(GravityCompat.START);
        return true;
    }

    @Override
    public void onBackPressed() {
        if (binding.drawerLayout.isDrawerOpen(GravityCompat.START)) {
            binding.drawerLayout.closeDrawer(GravityCompat.START);
        } else {
            super.onBackPressed();
        }
    }
}