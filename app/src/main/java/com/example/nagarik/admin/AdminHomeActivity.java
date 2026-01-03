package com.example.nagarik.admin;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.nagarik.R;
import com.example.nagarik.RoleSelectionActivity;
import com.example.nagarik.model.Issue;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

import java.util.ArrayList;
import java.util.List;

public class AdminHomeActivity extends AppCompatActivity {

    private RecyclerView recyclerView;
    private AdminIssueAdapter adapter;
    private List<Issue> issueList;
    private DatabaseReference mDatabase;
    private View progressBar;
    private Button btnManageUsers;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.admin_activity_home);

        // Initialize Firebase
        mDatabase = FirebaseDatabase.getInstance("https://nagarik-3b443-default-rtdb.firebaseio.com/").getReference("issues");

        // Initialize UI Elements
        progressBar = findViewById(R.id.progress_bar);
        recyclerView = findViewById(R.id.rv_issues);
        btnManageUsers = findViewById(R.id.btn_manage_users);

        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        issueList = new ArrayList<>();
        adapter = new AdminIssueAdapter(issueList, this::assignTask);
        recyclerView.setAdapter(adapter);

        // Set Listeners
        if (btnManageUsers != null) {
            btnManageUsers.setOnClickListener(v -> showManageUsersDialog());
        }

        // Fetch Data from Firebase
        fetchIssues();
    }

    private void fetchIssues() {
        mDatabase.addValueEventListener(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                issueList.clear();
                for (DataSnapshot data : snapshot.getChildren()) {
                    Issue issue = data.getValue(Issue.class);
                    if (issue != null) {
                        // Add new issues to the top
                        issueList.add(0, issue);
                    }
                }
                adapter.notifyDataSetChanged();
                if (progressBar != null) progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Toast.makeText(AdminHomeActivity.this, "Error loading issues: " + error.getMessage(), Toast.LENGTH_SHORT).show();
                if (progressBar != null) progressBar.setVisibility(View.GONE);
            }
        });
    }

    // 💀 Assign Logic: Updates the issue status in Firebase
    private void assignTask(Issue issue, String department) {
        DatabaseReference issueRef = mDatabase.child(issue.issueId);
        issueRef.child("status").setValue("Assigned");
        issueRef.child("assignedTo").setValue(department)
                .addOnSuccessListener(aVoid -> Toast.makeText(this, "Forwarded to " + department, Toast.LENGTH_SHORT).show())
                .addOnFailureListener(e -> Toast.makeText(this, "Failed to assign", Toast.LENGTH_SHORT).show());
    }

    // --- Mock User Management (Preserved from your code) ---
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
        Operator[] operators = new Operator[]{
                new Operator("Ashok Kumar (OP001)", 3, true, "BUSY"),
                new Operator("Sunita Sharma (OP002)", 0, true, "IDLE"),
                new Operator("Manoj Singh (OP003)", 1, false, "OFFLINE"),
                new Operator("Preeti Das (OP004)", 0, true, "IDLE")
        };

        View dialogView = LayoutInflater.from(this).inflate(R.layout.dialog_manage_users, null);
        LinearLayout operatorsContainer = dialogView.findViewById(R.id.operators_list_container);

        for (Operator op : operators) {
            View item = getLayoutInflater().inflate(R.layout.item_operator, operatorsContainer, false);
            TextView tvName = item.findViewById(R.id.tv_operator_name);
            TextView tvTasks = item.findViewById(R.id.tv_operator_tasks);
            TextView tvStatus = item.findViewById(R.id.tv_status_badge);
            ImageView ivIcon = item.findViewById(R.id.iv_operator_status_icon);

            tvName.setText(op.name);
            tvTasks.setText("Assigned: " + op.assignedTasks + " tasks");
            tvStatus.setText(op.status);

            if (op.assignedTasks == 0 && op.isActive) {
                tvStatus.setBackgroundColor(Color.parseColor("#4CAF50")); // Green
            } else if (op.assignedTasks > 0 && op.isActive) {
                tvStatus.setBackgroundColor(Color.parseColor("#FF9800")); // Orange
            } else {
                tvStatus.setBackgroundColor(Color.parseColor("#9E9E9E")); // Gray
            }
            operatorsContainer.addView(item);
        }

        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setView(dialogView);
        builder.setPositiveButton("CLOSE", (dialog, which) -> dialog.dismiss());
        builder.show();
    }
}