import React from "react";
import { Helmet } from "react-helmet-async";

const BlogDetail = () => (
  <div style={{ padding: "20px" }}>
    <Helmet><title>Blog Post | WedPerfect</title></Helmet>
    <h1>Blog Post</h1>
    <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>This page is under development.</p>
  </div>
);

export default BlogDetail;
