package com.example.nagarik.admin;

import android.app.Dialog;
import android.graphics.drawable.ColorDrawable;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.example.nagarik.R;
import com.example.nagarik.model.Issue;

import java.util.List;

public class AdminIssueAdapter extends RecyclerView.Adapter<AdminIssueAdapter.IssueViewHolder> {

    private List<Issue> issueList;
    private OnAssignClickListener listener;

    public interface OnAssignClickListener {
        void onAssign(Issue issue, String department);
    }

    public AdminIssueAdapter(List<Issue> issueList, OnAssignClickListener listener) {
        this.issueList = issueList;
        this.listener = listener;
    }

    @NonNull
    @Override
    public IssueViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_admin_issue, parent, false);
        return new IssueViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull IssueViewHolder holder, int position) {
        Issue issue = issueList.get(position);
        holder.bind(issue, listener);
    }

    @Override
    public int getItemCount() {
        return issueList.size();
    }

    static class IssueViewHolder extends RecyclerView.ViewHolder {
        TextView tvType, tvStatus, tvLocation, tvDescription;
        Button btnSanitation, btnElectrical;
        View assignLabel;
        ImageView ivIssueImage;

        public IssueViewHolder(@NonNull View itemView) {
            super(itemView);
            tvType = itemView.findViewById(R.id.tv_issue_type);
            tvStatus = itemView.findViewById(R.id.tv_issue_status);
            tvLocation = itemView.findViewById(R.id.tv_location);
            tvDescription = itemView.findViewById(R.id.tv_description);
            btnSanitation = itemView.findViewById(R.id.btn_assign_sanitation);
            btnElectrical = itemView.findViewById(R.id.btn_assign_electrical);
            assignLabel = itemView.findViewById(R.id.tv_assign_label);
            ivIssueImage = itemView.findViewById(R.id.iv_issue_image);
        }

        public void bind(Issue issue, OnAssignClickListener listener) {
            tvType.setText(issue.type);
            tvDescription.setText(issue.description);
            tvLocation.setText("Loc: " + issue.location);

            if (issue.imageUri != null && !issue.imageUri.isEmpty()) {
                Glide.with(itemView.getContext())
                        .load(issue.imageUri)
                        .centerCrop()
                        .placeholder(R.drawable.ic_image_placeholder)
                        .into(ivIssueImage);

                ivIssueImage.setOnClickListener(v -> showFullImage(issue.imageUri));
            } else {
                ivIssueImage.setImageResource(R.drawable.ic_image_placeholder);
                ivIssueImage.setOnClickListener(null);
            }

            if ("Pending".equals(issue.status)) {
                tvStatus.setText("Pending");
                tvStatus.setTextColor(0xFFE53935);
                btnSanitation.setVisibility(View.VISIBLE);
                btnElectrical.setVisibility(View.VISIBLE);
                assignLabel.setVisibility(View.VISIBLE);
            } else {
                tvStatus.setText("Assigned to " + issue.assignedTo);
                tvStatus.setTextColor(0xFF43A047);
                btnSanitation.setVisibility(View.GONE);
                btnElectrical.setVisibility(View.GONE);
                assignLabel.setVisibility(View.GONE);
            }

            btnSanitation.setOnClickListener(v -> listener.onAssign(issue, "Sanitation"));
            btnElectrical.setOnClickListener(v -> listener.onAssign(issue, "Electrical"));
        }

        private void showFullImage(String url) {
            Dialog dialog = new Dialog(itemView.getContext());
            dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
            dialog.setContentView(R.layout.dialog_full_image);

            if (dialog.getWindow() != null) {
                // Make background transparent to show card corners
                dialog.getWindow().setBackgroundDrawable(new ColorDrawable(android.graphics.Color.TRANSPARENT));
                // Set width to match parent with some margin (handled by layout params usually, but good to ensure)
                dialog.getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
            }

            ImageView fullImage = dialog.findViewById(R.id.iv_full_image);
            Button closeBtn = dialog.findViewById(R.id.btn_close_image); // Changed to Button

            Glide.with(itemView.getContext())
                    .load(url)
                    .fitCenter() // Ensure whole image is visible
                    .placeholder(R.drawable.ic_image_placeholder)
                    .into(fullImage);

            closeBtn.setOnClickListener(v -> dialog.dismiss());
            dialog.show();
        }
    }
}