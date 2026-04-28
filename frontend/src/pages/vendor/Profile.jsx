import React from "react";
import { Helmet } from "react-helmet-async";

const VendorProfile = () => (
  <div style={{ padding: "20px" }}>
    <Helmet><title>My Vendor Profile | WedPerfect</title></Helmet>
    <h1>My Vendor Profile</h1>
    <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>This page is under development.</p>
  </div>
);

export default VendorProfile;
