import React from "react";
import { Button } from '@mui/material';

export default function UserTable({ user, querySetter }) {
  if (!user) return null;

  const locale = typeof navigator !== "undefined" ? navigator.language : "en-GB";
  const formatDate = (iso) =>
    new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      timeZoneName: "short",
    }).format(new Date(iso));

  const formatGBP = (n) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

  return (
    <div>
      <h2>{user.name}</h2>
      <p>
        <strong>Email:</strong> {user.email} &nbsp;|&nbsp;
        <strong>Instagram:</strong> {user.instagram_handle} &nbsp;|&nbsp;
        <strong>TikTok:</strong> {user.tiktok_handle}
      </p>
      <p>
        <strong>Joined:</strong> {formatDate(user.joined_at)}
      </p>

      <h3>Advocacy Programs</h3>
      <table border="1" cellPadding="6" cellSpacing="0">
        <thead>
          <tr>
            <th>Program ID</th>
            <th>Brand</th>
            <th>Tasks</th>
            <th>Total Sales (GBP)</th>
          </tr>
        </thead>
        <tbody>
          {user.advocacy_programs?.map((prog) => (
            <tr key={prog.program_id}>
              <td>{prog.program_id}</td>
              <td>{prog.brand}</td>
              <td>
                <table border="0" cellPadding="4" cellSpacing="0">
                  <thead>
                    <tr>
                      <th>Task ID</th>
                      <th>Platform</th>
                      <th>Post</th>
                      <th>Likes</th>
                      <th>Comments</th>
                      <th>Shares</th>
                      <th>Reach</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prog.tasks_completed?.map((t) => (
                      <tr key={t.task_id}>
                        <td>{t.task_id}</td>
                        <td>{t.platform}</td>
                        <td>
                          <a href={t.post_url} target="_blank" rel="noreferrer">
                            link
                          </a>
                        </td>
                        <td>{t.likes}</td>
                        <td>{t.comments}</td>
                        <td>{t.shares}</td>
                        <td>{t.reach}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </td>
              <td>{formatGBP(prog.total_sales_attributed ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button 
            variant="contained" 
            onClick={() => querySetter(null)}
            style={{ backgroundColor: '#000000', color: '#ffffff' }}
          >
            Clear
          </Button>
    </div>
  );
}