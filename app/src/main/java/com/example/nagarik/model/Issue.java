package com.example.nagarik.model;

public class Issue {
    public String issueId;
    public String type;
    public String description;
    public String location;
    public String status; // "Pending", "Assigned", "Resolved"
    public String assignedTo; // "None", "Sanitation", "Electrical"
    public long timestamp;
    public String imageUri; // Added for image support

    public Issue() { }

    public Issue(String issueId, String type, String description, String location, long timestamp) {
        this.issueId = issueId;
        this.type = type;
        this.description = description;
        this.location = location;
        this.status = "Pending";
        this.assignedTo = "None";
        this.timestamp = timestamp;
    }
}