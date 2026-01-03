package com.example.nagarik.operator;

import android.app.Dialog;
import android.content.Context;
import android.graphics.drawable.ColorDrawable;
import android.location.Address;
import android.location.Geocoder;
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

import java.io.IOException;
import java.util.List;
import java.util.Locale;

public class OperatorTaskAdapter extends RecyclerView.Adapter<OperatorTaskAdapter.TaskViewHolder> {

    private List<Issue> taskList;
    private OnTaskActionListener listener;

    public interface OnTaskActionListener {
        void onResolve(Issue issue);
        void onReschedule(Issue issue);
    }

    public OperatorTaskAdapter(List<Issue> taskList, OnTaskActionListener listener) {
        this.taskList = taskList;
        this.listener = listener;
    }

    @NonNull
    @Override
    public TaskViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_operator_task, parent, false);
        return new TaskViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull TaskViewHolder holder, int position) {
        Issue issue = taskList.get(position);
        holder.bind(issue, listener);
    }

    @Override
    public int getItemCount() {
        return taskList.size();
    }

    static class TaskViewHolder extends RecyclerView.ViewHolder {
        TextView tvType, tvStatus, tvLocation, tvDescription;
        Button btnAccept, btnReschedule;
        ImageView ivIssueImage;

        public TaskViewHolder(@NonNull View itemView) {
            super(itemView);
            tvType = itemView.findViewById(R.id.tv_issue_type);
            tvStatus = itemView.findViewById(R.id.tv_issue_status);
            tvLocation = itemView.findViewById(R.id.tv_location);
            tvDescription = itemView.findViewById(R.id.tv_description);
            btnAccept = itemView.findViewById(R.id.btn_accept_task);
            btnReschedule = itemView.findViewById(R.id.btn_reschedule_task);
            ivIssueImage = itemView.findViewById(R.id.iv_issue_image);
        }

        public void bind(Issue issue, OnTaskActionListener listener) {
            tvType.setText(issue.type);
            tvDescription.setText(issue.description);
            tvStatus.setText("Assigned");

            // 💀 Default to coordinates first
            tvLocation.setText("Loc: " + issue.location);

            // 💀 Try to geocode to address
            if (issue.location != null && issue.location.contains(",")) {
                new Thread(() -> {
                    try {
                        String[] parts = issue.location.split(",");
                        if (parts.length == 2) {
                            double lat = Double.parseDouble(parts[0].trim());
                            double lon = Double.parseDouble(parts[1].trim());

                            Geocoder geocoder = new Geocoder(itemView.getContext(), Locale.getDefault());
                            List<Address> addresses = geocoder.getFromLocation(lat, lon, 1);

                            if (addresses != null && !addresses.isEmpty()) {
                                Address address = addresses.get(0);
                                String addressText = address.getAddressLine(0);
                                // Update UI on main thread
                                itemView.post(() -> tvLocation.setText(addressText));
                            }
                        }
                    } catch (Exception e) {
                        // Keep default coordinate text on error
                    }
                }).start();
            }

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

            btnAccept.setOnClickListener(v -> listener.onResolve(issue));
            btnReschedule.setOnClickListener(v -> listener.onReschedule(issue));
        }

        private void showFullImage(String url) {
            Dialog dialog = new Dialog(itemView.getContext());
            dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
            dialog.setContentView(R.layout.dialog_full_image);

            if (dialog.getWindow() != null) {
                dialog.getWindow().setBackgroundDrawable(new ColorDrawable(android.graphics.Color.TRANSPARENT));
                dialog.getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
            }

            ImageView fullImage = dialog.findViewById(R.id.iv_full_image);
            Button closeBtn = dialog.findViewById(R.id.btn_close_image);

            Glide.with(itemView.getContext())
                    .load(url)
                    .fitCenter()
                    .placeholder(R.drawable.ic_image_placeholder)
                    .into(fullImage);

            closeBtn.setOnClickListener(v -> dialog.dismiss());
            dialog.show();
        }
    }
}