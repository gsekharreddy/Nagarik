package com.example.nagarik.operator;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.nagarik.databinding.ActivityLoginBinding;

public class OperatorLoginActivity extends AppCompatActivity {

    private ActivityLoginBinding binding;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Uses the shared activity_login.xml layout
        binding = ActivityLoginBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        binding.btnLogin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                performLogin();
            }
        });
    }

    private void performLogin() {
        String email = binding.etEmail.getText().toString().trim();
        String password = binding.etPassword.getText().toString().trim();

        if (email.isEmpty() || password.isEmpty()) {
            Toast.makeText(this, "Please enter both email and password.", Toast.LENGTH_SHORT).show();
            return;
        }

        // **Authentication Check (Replace with real API call)**
        if (email.equals("operator@gov.in") && password.equals("Op")) {
            Toast.makeText(this, "Operator Login Successful!", Toast.LENGTH_SHORT).show();
            navigateToDashboard("Operator");
        } else {
            Toast.makeText(this, "Invalid Operator Credentials.", Toast.LENGTH_SHORT).show();
        }
    }

    private void navigateToDashboard(String role) {
        Intent intent = new Intent(OperatorLoginActivity.this, OperatorHomeActivity.class);
        intent.putExtra("USER_ROLE", role);
        startActivity(intent);
        finish();
    }
}