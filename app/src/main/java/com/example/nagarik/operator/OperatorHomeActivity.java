package com.example.nagarik.operator;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.NonNull;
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

public class OperatorHomeActivity extends AppCompatActivity {

    private RecyclerView recyclerView;
    private OperatorTaskAdapter adapter;
    private List<Issue> issueList;
    private DatabaseReference mDatabase;
    private View progressBar;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.operator_activity_home);

        mDatabase = FirebaseDatabase.getInstance().getReference("issues");

        recyclerView = findViewById(R.id.rv_issues);
        progressBar = findViewById(R.id.progress_bar);

        if (recyclerView != null) {
            recyclerView.setLayoutManager(new LinearLayoutManager(this));
            issueList = new ArrayList<>();

            //   Updated Adapter initialization with both callbacks
            adapter = new OperatorTaskAdapter(issueList, new OperatorTaskAdapter.OnTaskActionListener() {
                @Override
                public void onResolve(Issue issue) {
                    markTaskResolved(issue);
                }

                @Override
                public void onReschedule(Issue issue) {
                    // For now, just show a toast. You can implement complex logic later.
                    Toast.makeText(OperatorHomeActivity.this, "Reschedule request sent to Admin.", Toast.LENGTH_SHORT).show();
                }
            });

            recyclerView.setAdapter(adapter);
        }

        fetchAssignedTasks();
    }

    private void fetchAssignedTasks() {
        mDatabase.addValueEventListener(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                if (issueList != null) {
                    issueList.clear();
                    for (DataSnapshot data : snapshot.getChildren()) {
                        Issue issue = data.getValue(Issue.class);
                        if (issue != null && "Assigned".equals(issue.status)) {
                            issueList.add(issue);
                        }
                    }
                    if (adapter != null) adapter.notifyDataSetChanged();
                }
                if (progressBar != null) progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Toast.makeText(OperatorHomeActivity.this, "Error: " + error.getMessage(), Toast.LENGTH_SHORT).show();
                if (progressBar != null) progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void markTaskResolved(Issue issue) {
        DatabaseReference issueRef = mDatabase.child(issue.issueId);
        issueRef.child("status").setValue("Resolved")
                .addOnSuccessListener(aVoid -> Toast.makeText(this, "Great job! Task marked resolved.", Toast.LENGTH_SHORT).show())
                .addOnFailureListener(e -> Toast.makeText(this, "Failed to update task.", Toast.LENGTH_SHORT).show());
    }

    public void onLogoutClick(View view) {
        FirebaseAuth.getInstance().signOut();
        Intent intent = new Intent(this, RoleSelectionActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }
}