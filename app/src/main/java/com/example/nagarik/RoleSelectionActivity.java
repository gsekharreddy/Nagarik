package com.example.nagarik;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;

import androidx.appcompat.app.AppCompatActivity;

import com.example.nagarik.admin.AdminLoginActivity;
import com.example.nagarik.databinding.ActivityRoleSelectionBinding;
import com.example.nagarik.operator.OperatorLoginActivity;
import com.example.nagarik.villager.VillagerHomeActivity;

public class RoleSelectionActivity extends AppCompatActivity {

    private ActivityRoleSelectionBinding binding;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityRoleSelectionBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        // Update Title for Jalsahayak
        binding.tvTitle.setText("Select Your Role");

        // 1. Citizen/Villager (Direct access to Home)
        binding.btnCitizenVillager.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(RoleSelectionActivity.this, VillagerHomeActivity.class);
                startActivity(intent);
                finish();
            }
        });

        // 2. Operator (Navigates to Operator-specific Login)
        binding.btnOperator.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(RoleSelectionActivity.this, OperatorLoginActivity.class);
                startActivity(intent);
            }
        });

        // 3. Admin (Navigates to Admin-specific Login)
        binding.btnAdmin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(RoleSelectionActivity.this, AdminLoginActivity.class);
                startActivity(intent);
            }
        });
    }
}