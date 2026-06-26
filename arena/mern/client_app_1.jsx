import React from 'react';

export function RenderBlog({ htmlContent }) {
  return (
    // VULNERABILITY: Renders unsanitized HTML data directly into React DOM.
    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
  );
}